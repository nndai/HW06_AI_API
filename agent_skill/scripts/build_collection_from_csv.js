#!/usr/bin/env node
/**
 * build_collection_from_csv.js — Bước 5 (Materialize & Run) của Agent Skill "api-test-suite-generator".
 * Sinh Postman Collection v2.1 từ bảng test case CSV ĐÃ ĐƯỢC CON NGƯỜI AUDIT.
 * Không cần thư viện ngoài (Node >= 16).
 *
 * CÁCH DÙNG
 *   node build_collection_from_csv.js <cases.csv> <out.postman_collection.json>
 *        [--name "Tên bộ test"] [--base-url "{{baseUrl}}"]
 *        [--lock <cases.lock.json>]   khoá kỳ vọng (tạo lần đầu; lần sau so sánh — case EXTEND
 *                                     thêm sau bản khoá được bổ sung vào khoá, không bị chặn)
 *        [--allow-unaudited]          bỏ qua cổng audit (chỉ dùng khi thử nghiệm)
 *
 * CỘT CSV (dòng đầu là header; cột có dấu * là bắt buộc)
 *   id*              mã test case, duy nhất (TC01...)
 *   group*           nhóm (Valid / Boundary / Security / State / Setup ...)
 *   name*            tên case
 *   method*          GET | POST | PUT | PATCH | DELETE
 *   path*            đường dẫn, ví dụ /api/register (cho phép {{biến}} Postman)
 *   body_json*       body trên 1 dòng ("" nếu không có body)
 *   auth*            none | admin | user | var:<tênBiến>  (admin→{{adminToken}}, user→{{userAToken}})
 *   expected_status* mã HTTP mong đợi — bị KHOÁ trước khi chạy (xem --lock)
 *   audit*           VALID | EXTEND  (INVALID / INCOMPLETE / trống → script từ chối)
 *   content_type     mặc định application/json; đặt text/plain để test sai Content-Type
 *   save_token_as    tên biến environment lưu token từ response (vd adminToken) — chạy TRƯỚC assertion
 *   expect_json      yes (mặc định) | no — no: bỏ kiểm tra Content-Type/JSON (vd lỗi 500 HTML)
 *   checks           danh sách kiểm tra bổ sung, ngăn bằng ';' :
 *                      no_password            body không chứa trường "password"
 *                      has:<path>             tồn tại trường (vd has:id)
 *                      eq:<path>=<giá trị>    bằng chuỗi/số (vd eq:message=User registered successfully)
 *                      type:<path>=<kiểu>     number | string | boolean | array | object
 *                      msg~<regex>            error/message khớp regex (vd msg~hết hạn|expired)
 *
 * Mỗi request có assertion nền: status + response time < 2000ms; khi expect_json = yes (mặc định)
 * thêm Content-Type JSON + body parse được JSON (tổng 4; expect_json = no chỉ còn 2) + các `checks`.
 * Header X-Student-Id gắn ở collection-level pre-request từ {{studentId}}.
 */

const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const REQUIRED = ['id', 'group', 'name', 'method', 'path', 'body_json', 'auth', 'expected_status', 'audit'];
const METHODS = ['GET', 'POST', 'PUT', 'PATCH', 'DELETE'];
const AUDIT_OK = ['VALID', 'EXTEND'];

function parseArgs(argv) {
  const args = { _: [] };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === '--name') args.name = argv[++i];
    else if (a === '--base-url') args.baseUrl = argv[++i];
    else if (a === '--lock') args.lock = argv[++i];
    else if (a === '--allow-unaudited') args.allowUnaudited = true;
    else args._.push(a);
  }
  return args;
}

/** CSV parser tối giản: hỗ trợ bọc "..." và "" để escape, có xuống dòng trong ô. */
function parseCsv(text) {
  text = text.replace(/^\uFEFF/, '');
  const rows = [];
  let row = [], field = '', inQuotes = false;
  for (let i = 0; i < text.length; i++) {
    const c = text[i];
    if (inQuotes) {
      if (c === '"' && text[i + 1] === '"') { field += '"'; i++; }
      else if (c === '"') inQuotes = false;
      else field += c;
    } else if (c === '"') {
      inQuotes = true;
    } else if (c === ',') {
      row.push(field); field = '';
    } else if (c === '\n') {
      row.push(field); field = '';
      rows.push(row); row = [];
    } else if (c !== '\r') {
      field += c;
    }
  }
  if (field.length || row.length) { row.push(field); rows.push(row); }
  return rows.filter(r => r.some(v => v.trim() !== ''));
}

function authHeader(auth) {
  if (!auth || auth === 'none') return null;
  if (auth === 'admin') return 'Bearer {{adminToken}}';
  if (auth === 'user') return 'Bearer {{userAToken}}';
  const m = /^var:(\w+)$/.exec(auth);
  if (m) return `Bearer {{${m[1]}}}`;
  throw new Error(`auth không hợp lệ: "${auth}" (none | admin | user | var:<tênBiến>)`);
}

/** Dựng object url chuẩn Postman: tách scheme/host/port khi baseUrl là URL thật,
 *  còn {{biến}} thì giữ nguyên trong host để Postman/Newman thay lúc chạy. */
function buildUrl(baseUrl, pathStr) {
  const raw = String(baseUrl).replace(/\/+$/, '') + pathStr;
  const segments = pathStr.replace(/^\//, '').split('/');
  try {
    const u = new URL(baseUrl);
    const url = { raw, protocol: u.protocol.replace(':', ''), host: u.hostname.split('.'), path: segments };
    if (u.port) url.port = u.port;
    return url;
  } catch (e) {
    return { raw, host: [baseUrl], path: segments };
  }
}

/** Đổi 1 mục trong cột `checks` thành các dòng JS của Postman test script. */
function checkToScript(id, spec) {
  const get = p => `p.split('.').reduce((o, k) => (o == null ? undefined : o[k]), data)`.replace('p.split', `'${p}'.split`);
  let m;
  if (spec === 'no_password') {
    return [
      `pm.test('${id} — response không lộ password (SEC-01)', function () {`,
      '    const t = pm.response.text();',
      '    pm.expect(t).to.not.match(/"password"\\s*:/);',
      '});',
    ];
  }
  if ((m = /^has:(.+)$/.exec(spec))) {
    return [
      `pm.test('${id} — có trường ${m[1]}', function () {`,
      '    const data = pm.response.json();',
      `    pm.expect(${get(m[1])}).to.not.be.undefined;`,
      '});',
    ];
  }
  if ((m = /^eq:([^=]+)=(.*)$/.exec(spec))) {
    const lit = JSON.stringify(/^-?\d+(\.\d+)?$/.test(m[2]) ? Number(m[2]) : m[2]);
    return [
      `pm.test('${id} — ${m[1]} = ${m[2].replace(/'/g, "\\'")}', function () {`,
      '    const data = pm.response.json();',
      `    pm.expect(${get(m[1])}).to.eql(${lit});`,
      '});',
    ];
  }
  if ((m = /^type:([^=]+)=(number|string|boolean|array|object)$/.exec(spec))) {
    return [
      `pm.test('${id} — typeof ${m[1]} là ${m[2]}', function () {`,
      '    const data = pm.response.json();',
      `    pm.expect(${get(m[1])}).to.be.a('${m[2]}');`,
      '});',
    ];
  }
  if ((m = /^msg~(.+)$/.exec(spec))) {
    return [
      `pm.test('${id} — thông báo lỗi khớp /${m[1].replace(/'/g, "\\'")}/i', function () {`,
      '    const data = pm.response.json();',
      '    const msg = String(data.error || data.message || "");',
      `    pm.expect(msg).to.match(new RegExp(${JSON.stringify(m[1])}, 'i'));`,
      '});',
    ];
  }
  throw new Error(`Case ${id}: check không hợp lệ "${spec}"`);
}

function buildCollection(cases, opts) {
  const items = cases.map(tc => {
    const ct = tc.content_type || 'application/json';
    const headers = [{ key: 'Content-Type', value: ct }];
    const bearer = authHeader(tc.auth);
    if (bearer) headers.push({ key: 'Authorization', value: bearer });

    const request = {
      method: tc.method,
      header: headers,
      url: buildUrl(opts.baseUrl, tc.path),
      description: `[${tc.group}] ${tc.name}\nExpected HTTP: ${tc.expected_status}\nAudit: ${tc.audit}`,
    };

    if (tc.body_json) {
      // body JSON phải hợp lệ khi Content-Type là JSON — tránh collection hỏng ngầm.
      if (ct.includes('json')) {
        try { JSON.parse(tc.body_json); } catch (e) {
          throw new Error(`Case ${tc.id}: body_json không hợp lệ → ${e.message}`);
        }
      }
      request.body = { mode: 'raw', raw: tc.body_json, options: { raw: { language: ct.includes('json') ? 'json' : 'text' } } };
    }

    const expectJson = (tc.expect_json || 'yes').toLowerCase() !== 'no';
    const name = tc.name.replace(/'/g, "\\'");
    const test = [];

    // 1) Lưu token TRƯỚC mọi assertion → assertion lỗi không gây 401 dây chuyền.
    if (tc.save_token_as) {
      test.push(
        'try {',
        '    const _d = pm.response.json();',
        `    if (_d && _d.token) pm.environment.set('${tc.save_token_as}', _d.token);`,
        '} catch (e) { console.log("Không đọc được token:", e.message); }'
      );
    }

    // 2) Assertion nền.
    test.push(
      `const EXPECTED = ${Number(tc.expected_status)};`,
      `pm.test('${tc.id} ${name} — status = ' + EXPECTED, function () {`,
      '    pm.response.to.have.status(EXPECTED);',
      '});',
      `pm.test('${tc.id} — response time < 2000ms', function () {`,
      '    pm.expect(pm.response.responseTime).to.be.below(2000);',
      '});'
    );
    if (expectJson) {
      test.push(
        `pm.test('${tc.id} — Content-Type là JSON', function () {`,
        '    pm.expect(pm.response.headers.get("Content-Type") || "").to.include("json");',
        '});',
        `pm.test('${tc.id} — body parse được JSON', function () {`,
        '    pm.response.json();',
        '});'
      );
    }

    // 3) Kiểm tra bổ sung theo cột `checks`.
    (tc.checks || '').split(';').map(s => s.trim()).filter(Boolean)
      .forEach(spec => test.push(...checkToScript(tc.id, spec)));

    return {
      name: `${tc.id} (${tc.group}) - ${tc.method} ${tc.path} - ${tc.name}`,
      event: [{ listen: 'test', script: { type: 'text/javascript', exec: test } }],
      request,
      response: [],
    };
  });

  return {
    info: {
      name: opts.name,
      description: 'Sinh tự động từ CSV bằng agent_skill/scripts/build_collection_from_csv.js (chỉ nhận case đã audit).',
      schema: 'https://schema.getpostman.com/json/collection/v2.1.0/collection.json',
    },
    event: [
      {
        listen: 'prerequest',
        script: {
          type: 'text/javascript',
          exec: [
            '// runId duy nhất mỗi lượt chạy → dùng {{runId}} trong email/tên để chạy lại không trùng dữ liệu',
            'if (!pm.environment.get("runId")) { pm.environment.set("runId", Date.now().toString().slice(-6)); }',
            '// Header bắt buộc: X-Student-Id lấy từ environment (bằng chứng Anti-AI-Cheat)',
            'const sid = pm.environment.get("studentId") || "MISSING_STUDENT_ID";',
            'pm.request.headers.upsert({ key: "X-Student-Id", value: String(sid) });',
            'console.log("[SKILL][Pre-request] " + pm.info.requestName + " | X-Student-Id: " + sid);',
          ],
        },
      },
    ],
    item: items,
  };
}

/** Cổng audit: chỉ cho phép case đã có nhãn VALID / EXTEND. */
function auditGate(cases, allowUnaudited) {
  const bad = cases.filter(c => !AUDIT_OK.includes((c.audit || '').toUpperCase()));
  if (bad.length && !allowUnaudited) {
    const list = bad.map(c => `${c.id}[${c.audit || 'trống'}]`).join(', ');
    throw new Error(`Cổng audit chặn ${bad.length} case chưa đạt VALID/EXTEND: ${list}\n` +
      '  → con người phải audit (sửa/tách/xoá) rồi mới được sinh collection.');
  }
}

/** Khoá kỳ vọng: băm (id → expected_status). Đổi kỳ vọng sau khi khoá sẽ bị chặn. */
function lockExpectations(cases, lockPath) {
  const map = {};
  cases.forEach(c => { map[c.id] = Number(c.expected_status); });
  const hash = crypto.createHash('sha256').update(JSON.stringify(map)).digest('hex');
  if (!fs.existsSync(lockPath)) {
    fs.mkdirSync(path.dirname(path.resolve(lockPath)), { recursive: true });
    fs.writeFileSync(lockPath, JSON.stringify({ lockedAt: new Date().toISOString(), hash, expected: map }, null, 2) + '\n');
    console.log(`🔒 Đã khoá ${cases.length} kỳ vọng → ${lockPath}`);
    return;
  }
  const lock = JSON.parse(fs.readFileSync(lockPath, 'utf8'));
  // Chỉ so sánh các case ĐÃ CÓ trong bản khoá: case EXTEND thêm sau (Bước 4) là hợp lệ,
  // không được coi là "đổi kỳ vọng".
  const diffs = Object.keys(map).filter(id => id in lock.expected && lock.expected[id] !== map[id])
    .map(id => `${id}: ${lock.expected[id]} → ${map[id]}`);
  const added = Object.keys(map).filter(id => !(id in lock.expected));
  const removed = Object.keys(lock.expected).filter(id => !(id in map));
  if (diffs.length || removed.length) {
    throw new Error('Kỳ vọng đã bị đổi sau khi khoá (cấm sửa cho khớp kết quả chạy):\n  ' +
      diffs.concat(removed.map(id => `${id}: bị xoá`)).join('\n  '));
  }
  if (added.length) console.log(`➕ ${added.length} case mới sau bản khoá (EXTEND): ${added.join(', ')}`);
  // Case EXTEND thêm sau bản khoá là hợp lệ, nhưng phải được đưa vào bản khoá ngay
  // để các lần sau cũng không thể bị sửa kỳ vọng.
  if (added.length) {
    added.forEach(id => { lock.expected[id] = map[id]; });
    lock.hash = crypto.createHash('sha256').update(JSON.stringify(lock.expected)).digest('hex');
    lock.extendedAt = new Date().toISOString();
    fs.writeFileSync(lockPath, JSON.stringify(lock, null, 2) + '\n');
  }
  console.log(`🔒 Kỳ vọng khớp bản khoá (${lock.hash.slice(0, 12)}…)`);
}

function loadCases(csvPath) {
  const rows = parseCsv(fs.readFileSync(csvPath, 'utf8'));
  const header = rows.shift().map(h => h.trim());
  const missing = REQUIRED.filter(k => !header.includes(k));
  if (missing.length) throw new Error('CSV thiếu cột: ' + missing.join(', '));

  const seen = new Set();
  return rows.map(r => {
    const o = {};
    header.forEach((h, i) => { o[h] = (r[i] || '').trim(); });
    if (!o.id) throw new Error('Có dòng thiếu id');
    if (seen.has(o.id)) throw new Error(`Trùng id: ${o.id}`);
    seen.add(o.id);
    o.method = o.method.toUpperCase();
    if (!METHODS.includes(o.method)) throw new Error(`Case ${o.id}: method không hợp lệ "${o.method}"`);
    if (!o.path.startsWith('/')) throw new Error(`Case ${o.id}: path phải bắt đầu bằng "/"`);
    if (!/^\d{3}$/.test(o.expected_status)) throw new Error(`Case ${o.id}: expected_status phải là mã HTTP 3 chữ số`);
    return o;
  });
}

function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args._.length < 2) {
    console.error('Usage: node build_collection_from_csv.js <cases.csv> <out.json> [--name "..."] [--base-url "{{baseUrl}}"] [--lock cases.lock.json] [--allow-unaudited]');
    process.exit(1);
  }
  const [csvPath, outPath] = args._;
  const opts = { name: args.name || 'API Suite (agent skill)', baseUrl: args.baseUrl || '{{baseUrl}}' };

  const cases = loadCases(csvPath);
  auditGate(cases, args.allowUnaudited);
  if (args.lock) lockExpectations(cases, args.lock);

  const collection = buildCollection(cases, opts);
  fs.mkdirSync(path.dirname(path.resolve(outPath)), { recursive: true });
  fs.writeFileSync(outPath, JSON.stringify(collection, null, 2) + '\n', 'utf8');
  console.log(`✓ ${cases.length} case → ${outPath}`);
  console.log(`  collection: "${collection.info.name}" | base url: ${opts.baseUrl}`);
}

if (require.main === module) {
  try { main(); } catch (e) { console.error('✗ ' + e.message); process.exit(1); }
}

module.exports = { parseCsv, buildCollection, loadCases, auditGate, checkToScript, buildUrl };
