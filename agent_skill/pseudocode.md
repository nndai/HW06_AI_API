# Pseudocode — Trình sinh Test API bằng AI

> Mã giả mô tả **cách skill hoạt động**, không phải mã chạy. Phần chạy thật duy nhất là [`scripts/build_collection_from_csv.js`](./scripts/build_collection_from_csv.js) (Bước 5). Các bước khớp [`SKILL.md`](./SKILL.md): Bước 0 → 6.

```text
ALGORITHM GenerateAPITestSuite(spec, securityRequirements, env):

  # ---------- BƯỚC 0: chuẩn hoá đặc tả (người + công cụ) ----------
  contract    ← ParseSpec(spec)              # {endpoint, method, fields[], rules[], errors[]}
  assumptions ← []
  FOR EACH field IN contract.fields:
      IF field.constraint IS NULL:
          assumptions.APPEND(Assume(field))  # spec im lặng → phải ghi giả định ra báo cáo
  ASSERT assumptions đã được ghi ra markdown # không được ẩn giả định

  # ---------- BƯỚC 1: phân vùng + biên (công cụ, tất định) ----------
  partitions ← []
  FOR EACH field IN contract.fields:
      partitions.APPEND(EquivalentClasses(field))
      IF field.hasBoundary:
          partitions.APPEND(Boundaries(field))
  securityPartitions ← MapSecurityToFields(securityRequirements)   # SEC-xx → (field, payload)

  # ---------- BƯỚC 2: AI soạn nháp 36 case ----------
  cases ← LLM.Draft(contract, partitions, securityPartitions,
                    quota = {happy: 8, invalid: 10, boundary: 8, security: 6, state: 4},
                    rules = ["1 case = 1 giá trị", "mỗi case đúng 1 mã HTTP",
                             "không bỏ SEC-*", "mỗi case có lý do"])
  VALIDATE cases: đủ 36, id duy nhất, mỗi case có (input, expected_http, assertions)

  # ---------- BƯỚC 3: con người audit + khoá kỳ vọng ----------
  FOR EACH c IN cases:
      verdict ← HumanReview(c, contract)     # VALID | INVALID | INCOMPLETE
      IF verdict = INVALID:    cases.REMOVE(c)
      IF verdict = INCOMPLETE: cases.REPLACE(Split(c))   # tách giá trị bị gộp, chốt 1 mã HTTP
      c.audit ← verdict AFTER FIX
  lock ← Lock(cases.expected_http)           # --lock: đổi kỳ vọng về sau bị chặn

  # ---------- BƯỚC 4: con người mở rộng (≥ 5 case) ----------
  gaps ← DetectAIGaps(cases, securityRequirements)
  FOR EACH gap IN gaps:
      cases.APPEND(HumanAuthoredCase(gap, reason = "AI bỏ sót vì ...", audit = EXTEND))

  # ---------- BƯỚC 5: dựng + chạy (công cụ) ----------
  REQUIRE ALL cases.audit IN {VALID, EXTEND}         # cổng audit của script
  REQUIRE Lock.matches(cases.expected_http)          # cổng khoá kỳ vọng của script
  collection ← BuildPostmanCollection(cases)         # 1 request/case, assertion nền + checks
  InjectCollectionPreRequest(collection, header = "X-Student-Id: " + env.studentId)
  fullReport ← Newman.Run(collection, env)
  ddReport   ← Newman.RunDataDriven(collection, csv)
  ASSERT fullReport.hostname IN {"localhost", "127.0.0.1"}

  # ---------- BƯỚC 6: gom lỗi theo nguyên nhân gốc (người quyết định) ----------
  failures   ← fullReport.assertions WHERE result = FAIL
  rootCauses ← GroupByRootCause(failures)            # KHÔNG gom theo test case
  FOR EACH rc IN rootCauses:
      bug ← {id: NextBugId(), severity: Severity(rc.impact),
             steps: MinimalReproduction(rc), actual: rc.observed,
             expected: rc.expected, fix: SuggestFix(rc),
             evidence: Screenshot(rc.newmanRequestBlock)}
      GitHub.CreateIssue(bug, labels = ["bug", bug.severity])
      IF rc.foundOnlyByExtend: NOTE "AI bỏ sót" vào báo cáo

  RETURN {cases, collection, fullReport, ddReport, rootCauses}
```

## Các hàm phụ

```text
FUNCTION EquivalentClasses(field):
    RETURN { valid:   [mẫu chuẩn, Unicode, ký tự đặc biệt hợp lệ],
             invalid: [sai định dạng, sai kiểu, sai miền giá trị],
             missing: [không gửi key],
             empty:   ["", "   ", null] }

FUNCTION Boundaries(field):
    result ← []
    IF field.min != null: result.APPEND([min-1, min, min+1])
    IF field.max != null: result.APPEND([max-1, max, max+1])
    RETURN result                      # cả hai biên nếu trường có min và max

FUNCTION DetectAIGaps(cases, secReqs):
    gaps ← []
    IF NOT HasChain(cases):            gaps.APPEND("state: ghi → đọc lại → kiểm tra kiểu dữ liệu")
    IF NOT HasConcurrent(cases):       gaps.APPEND("concurrency: 2 request song song cùng khoá duy nhất")
    IF NOT HasWrongContentType(cases): gaps.APPEND("protocol: text/plain, JSON lỗi cú pháp, sai kiểu")
    IF NOT HasAuthzNegative(cases):    gaps.APPEND("security: thiếu token, token user gọi API admin, IDOR, PUT/DELETE")
    RETURN gaps
```

## Sai lầm AI hay mắc → guardrail tương ứng

| # | Sai lầm | Guardrail |
| :---: | :--- | :--- |
| 1 | Sửa kỳ vọng cho khớp kết quả chạy | `Lock` ở Bước 3, script `--lock` chặn đổi `expected_status` |
| 2 | Gộp nhiều giá trị vào 1 case | rule "1 case = 1 giá trị" + audit `INCOMPLETE` → `Split` |
| 3 | Coi `SEC-*` là ghi chú | `MapSecurityToFields` bắt buộc, quota `security: 6` |
| 4 | Chỉ test tuần tự | `DetectAIGaps` bắt buộc có case đồng thời |
| 5 | Tin công thức trong đề | assertion tự tính lại bằng số học (vd `discount = floor(total × rate / 100)`) |
| 6 | Tự duyệt case do chính mình sinh | Bước 3 chỉ do người; script từ chối case chưa `VALID`/`EXTEND` |
| 7 | Pass nhầm vì chỉ kiểm mã HTTP | `checks: msg~<regex>`, `eq:`, `type:` trong script |
