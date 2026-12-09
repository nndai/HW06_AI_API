---
name: api-test-suite-generator
description: Sinh bộ test API có thể kiểm toán từ đặc tả (SRS/API spec) — chuẩn hoá spec, phân vùng tương đương và giá trị biên, AI soạn 36 case/API, bắt buộc con người audit và khoá kỳ vọng HTTP, mở rộng case AI hay bỏ sót, dựng Postman Collection, chạy Newman và gom lỗi theo nguyên nhân gốc thành GitHub Issue. Dùng khi viết hoặc rà soát test API, dựng Postman/Newman suite, làm cổng CI cho API, hoặc cần bằng chứng audit cho test do AI sinh.
license: MIT
metadata:
  author: "Nguyễn Ngọc Đại (23120226)"
  version: "1.1.0"
  updated: "2026-12-09"
  language: vi
  stack: [Postman, Newman, GitHub Actions, Node.js]
---

# Skill — API Test Suite Generator

> **Bloom G9.5 (Create).** Skill này biến quy trình "đọc spec → nghĩ test → chạy → ghi bug" thành một pipeline tái sử dụng, trong đó **AI chỉ soạn nháp**, **công cụ tất định** làm phần lặp lại được, còn **con người** audit, khoá kỳ vọng và quyết định bug.
>
> Tài liệu liên quan: [Mã giả](./pseudocode.md) · [Script dựng collection](./scripts/build_collection_from_csv.js) · [CSV mẫu](./scripts/example_cases.csv) · [Sơ đồ Mermaid](./diagram.md)

## 1. Khi nào dùng

- Có đặc tả API (SRS + API spec) và cần bộ test có hệ thống, truy vết được về phân vùng/biên hoặc yêu cầu `SEC-*`.
- Cần kết quả lặp lại được (Postman Collection + Newman HTML) và bug có bằng chứng.
- Không dùng để "sinh hết test từ spec bằng một prompt": đề HW06 cấm cách làm này.

## 2. Đầu vào / Đầu ra

| | Nội dung |
| :--- | :--- |
| **Bắt buộc** | endpoint + method; danh sách trường, kiểu, ràng buộc; yêu cầu `SEC-*` liên quan; base URL local |
| **Tuỳ chọn** | seed data (tài khoản, mã giảm giá, danh mục); mã lỗi mong đợi; header bắt buộc (`X-Student-Id`, `Authorization`) |
| **Đầu ra 1** | `testcases/<API>_testcases.md`: giả định, EP/BVA, 36 case, bảng audit, case mở rộng, kết quả thực thi |
| **Đầu ra 2** | `postman/<API>.postman_collection.json` + CSV data-driven |
| **Đầu ra 3** | `reports/newman_<api>_full.html`, `newman_<api>_datadriven.html` |
| **Đầu ra 4** | Bug report theo nguyên nhân gốc + GitHub Issue kèm ảnh chụp Newman |

## 3. Quy trình 7 bước (Bước 0 → 6)

| Bước | Ai làm | Việc | Sản phẩm |
| :---: | :--- | :--- | :--- |
| 0 | Người + công cụ | Chuẩn hoá spec, ghi **giả định** khi spec im lặng | bảng `field / type / required / constraint / error / sec` |
| 1 | Công cụ | Phân vùng tương đương + giá trị biên tất định trên từng trường | bảng EP/BVA |
| 2 | **AI** | Soạn 36 case theo quota | bảng case nháp |
| 3 | **Người** | Audit `VALID / INVALID / INCOMPLETE`, sửa/tách/xoá, **khoá HTTP mong đợi** | bảng audit + CSV đã khoá |
| 4 | **Người** | Mở rộng ≥ 5 (ở HW06: 10–11) case vào 4 lỗ hổng AI hay bỏ sót, ghi *lý do AI bỏ sót* | case `EXTEND` |
| 5 | Công cụ | Dựng collection từ CSV, chạy Newman (full + data-driven) | JSON + HTML |
| 6 | Người | Gom fail theo nguyên nhân gốc → bug → GitHub Issue + ảnh | Bug Report + Issue |

### Bước 2 — Prompt mẫu (AI soạn nháp)

```text
Bạn là kỹ sư kiểm thử API. Endpoint: <METHOD> <PATH>. Đặc tả và giả định:
<SPEC + ASSUMPTIONS>
Bảng phân vùng/biên đã tính sẵn:
<EP_BVA_TABLE>
Hãy soạn đúng 36 test case theo quota:
- 8 hợp lệ (Unicode, '.', '+', subdomain...)
- 10 không hợp lệ (thiếu trường, rỗng, null, sai kiểu, sai định dạng) — mỗi case chỉ 1 giá trị
- 8 giá trị biên (min-1, min, min+1, max, max+1)
- 6 bảo mật theo SEC-xx đã cho (injection, XSS, authz, IDOR, plaintext...)
- 4 trạng thái/nhiều bước (tạo → đọc lại → ...)
Mỗi case: ID, nhóm, input chính xác, HTTP mong đợi (đúng 1 mã), assertion, lý do tồn tại.
Không bịa mã lỗi/thông điệp không có trong đặc tả. Không bỏ yêu cầu SEC nào.
```

> Quota trên là *khuôn mặc định*; ở HW06 phân bổ thực tế theo từng API được ghi trong `testcases/*.md`.

### Bước 3 — Tiêu chí audit

- `INVALID`: kỳ vọng sai so với spec, trùng case khác, không kiểm chứng được.
- `INCOMPLETE`: gộp nhiều giá trị, kỳ vọng hai mã ("400/404"), thiếu bước tiền đề, thiếu giả định.
- Sau audit: **mỗi case đúng 1 mã HTTP**, rồi khoá (`--lock`) trước khi chạy.

### Bước 4 — Bốn lỗ hổng AI hay bỏ sót

1. **Bảo mật sâu**: plaintext qua chuỗi login/profile, IDOR hai chiều, phân quyền trên `PUT/DELETE`.
2. **Trạng thái**: đọc lại dữ liệu sau khi ghi, kiểm tra kiểu dữ liệu khi đọc.
3. **Đồng thời**: hai request song song cùng khoá duy nhất.
4. **Protocol**: sai `Content-Type`, JSON lỗi cú pháp, sai kiểu (số/mảng/chuỗi số).

### Bước 5 — Dựng collection và chạy

```bash
# 1) CSV đã audit → collection (khoá kỳ vọng ở lần đầu, các lần sau so sánh)
node agent_skill/scripts/build_collection_from_csv.js cases.csv postman/MyApi.postman_collection.json \
     --name "My API" --lock cases.lock.json

# 2) Chạy Newman
newman run postman/MyApi.postman_collection.json -e postman/EShop_Local.postman_environment.json \
     --reporters cli,htmlextra --reporter-htmlextra-export reports/newman_myapi_full.html
```

Cột CSV, cú pháp `checks` và các tham số đầy đủ: xem phần đầu [`build_collection_from_csv.js`](./scripts/build_collection_from_csv.js). Script tự kiểm tra, **chặn** khi:

| Tình huống | Script làm gì |
| :--- | :--- |
| Case chưa audit hoặc nhãn `INVALID`/`INCOMPLETE` | từ chối sinh collection (cổng audit) |
| Đổi `expected_status` sau khi đã `--lock` | từ chối, in ra case bị đổi |
| `id` trùng, method/path/status sai định dạng, body JSON hỏng | báo lỗi, không ghi file |
| Login có `save_token_as` | lưu token **trước** mọi assertion → assertion lỗi không gây 401 dây chuyền |

Điều kiện nộp: hostname trong báo cáo là `localhost`/`127.0.0.1`; mọi request có `X-Student-Id` (collection-level pre-request).

### Bước 6 — Triage thành bug

Gom assertion fail theo **nguyên nhân gốc**, không theo test case. Mỗi bug: bước tái hiện tối thiểu, thực tế vs mong đợi, mức độ (`critical/high/medium`), hướng khắc phục, ảnh chụp khối request trong Newman Report, rồi mở Issue (label `bug` + mức độ).

## 4. Guardrails (AI không được)

1. Sửa kỳ vọng cho khớp kết quả chạy của SUT (script chặn bằng `--lock`).
2. Gộp nhiều giá trị biên vào một case để "đủ số lượng".
3. Bịa mã lỗi / thông điệp lỗi không có trong đặc tả.
4. Bỏ yêu cầu `SEC-*` vì khó kiểm thử.
5. Tự audit case do chính mình sinh.
6. Coi "pass" là bằng chứng đúng khi chưa đọc lại assertion (vd: chỉ kiểm mã 400 có thể pass nhầm sang lỗi khác → thêm `msg~<regex>`).

## 5. Definition of Done

- [ ] 36 case gốc + ≥ 5 case mở rộng (mỗi case mở rộng có *lý do AI bỏ sót*).
- [ ] 100% case có nhãn audit + lý do; không còn `INVALID`; mỗi case đúng 1 mã HTTP.
- [ ] Mỗi `SEC-*` liên quan có ≥ 1 case; có ≥ 1 case trạng thái nhiều bước và 1 case đồng thời.
- [ ] Collection sinh qua cổng audit + `--lock`; Newman HTML có hostname `localhost`, header `X-Student-Id`.
- [ ] Mỗi bug có Issue + ảnh + mức độ.
- [ ] Sơ đồ quy trình do sinh viên tự thiết kế và vẽ bằng Mermaid ([`diagram.md`](./diagram.md)), gồm 5 khối ở §3.

## 6. Kết quả áp dụng cho HW06

| API | Case AI (sau audit) | Mở rộng | Thực thi | Bug gốc |
| :--- | :---: | :---: | :---: | :---: |
| FR-01 `POST /api/register` | 36 | +10 | 46 | 5 |
| FR-09 `POST /api/apply-coupon` | 36 | +11 | 47 | 7 |
| FR-15 `POST /api/products` | 39 *(tách a/b)* | +11 | 50 | 5 |
| **Tổng** | **111** | **+32** | **143** | **17** |

Kiểm chứng script: chạy `scripts/example_cases.csv` (8 case) qua Newman trên SUT local cho 37 assertion, trong đó 5 assertion fail (TC03, TC04, TC05, TC06, TC07) khớp 4 bug đã ghi (`BUG-FR01-02` ×2, `BUG-FR01-03`, `BUG-FR01-05`, `BUG-FR15-01`) — đó là lỗi thật của SUT, không phải lỗi script.

## 7. Giới hạn đã biết

- Script **không gọi LLM**: Bước 2 (AI soạn) và Bước 3–4 (người audit/mở rộng) làm ngoài script; script chỉ vật chất hoá CSV đã duyệt.
- Chưa sinh các kịch bản nhiều bước phức tạp (race condition, `pm.sendRequest`); các case này vẫn viết tay trong collection như ở HW06.
- Chỉ hỗ trợ body JSON/raw, chưa hỗ trợ upload file.
