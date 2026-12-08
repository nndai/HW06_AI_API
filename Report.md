# Báo cáo Kiểm thử API (HW06-AI) — Hệ thống EShop

## 1. Giới thiệu & Phạm vi kiểm thử
- **SUT:** EShop Backend API (`http://localhost:3000`, Node.js + Express + SQLite)
- **Tài liệu đặc tả tham chiếu:** `eshop-sut/README.md` (SRS) và `eshop-sut/api_specification.md` (API Specification), bao gồm các yêu cầu bảo mật `SEC-01`–`SEC-07`.
- **3 API được chọn (đảm bảo 1 API mỗi Pool A, B, C):**
  1. **Pool A — FR-01:** Đăng ký tài khoản — `POST /api/register`
  2. **Pool B — FR-09:** Áp dụng mã giảm giá — `POST /api/apply-coupon`
  3. **Pool C — FR-15 (& FR-12):** Admin thêm sản phẩm mới — `POST /api/products`

---

## 2. API 1 — Đăng ký tài khoản (`FR-01` — `POST /api/register`)

### 2.1. Phân tích đặc tả, phân vùng tương đương & giá trị biên
- Đã hoàn tất phân tích EP & BVA cho 3 tham số `name`, `email`, `password` theo `FR-01` và `SEC-01`–`SEC-07`. Chi tiết tại [FR01_register_testcases.md](./testcases/FR01_register_testcases.md).

### 2.2. Bộ test case do AI sinh (Bước 1 — Generate)
- Đã sinh **36 test case** (`TC01`–`TC36`) chia thành 7 nhóm: Hợp lệ (6), Thiếu trường/rỗng/null (7), Sai định dạng email (6), Phân vùng & biên mật khẩu (9), Trùng email (3), Trạng thái sau đăng ký & bảo mật (3), Kiểm tra cấu trúc JSON trả về (2).
- Chi tiết bảng test case đầy đủ tại [FR01_register_testcases.md](./testcases/FR01_register_testcases.md).

### 2.3. Kiểm duyệt bởi con người (Bước 2 — Audit: VALID / INVALID / INCOMPLETE)
- Kết quả kiểm duyệt 36 test case gốc: **25 `VALID`**, **10 `INCOMPLETE`** (`TC03, TC11–TC13, TC23, TC29–TC31, TC33, TC36`), **1 `INVALID`** (`TC34`).
- Các chỉnh sửa chính đã chốt:
  - Chốt mã **`409 Conflict`** duy nhất cho các trường hợp trùng email (`TC29`–`TC31`).
  - Chốt mã **`200 OK`** kèm `user.role === "user"` khi truyền thừa `"role": "admin"` (`TC33`).
  - Tách lỗi sai định dạng email khỏi SQL Injection (`TC34`) và bổ sung SQLi trên trường `name` (`TC38`).
  - Tách riêng nhóm **Thiếu trường** (`TC07`–`TC10`) với nhóm **Rỗng / Null** (`TC11`–`TC13`).
  - Ghi chú rõ giả định độ dài `name` (≥ 1 ký tự) và `password` (hỗ trợ ≥ 64 ký tự); giữ nhất quán 3 trường theo `api_specification.md` (không thêm TC thiếu `confirmPassword` trả `400`).

### 2.4. Mở rộng test case (Bước 3 — Extend: +10 TC)
- Đã bổ sung **10 test case mở rộng** (`TC37`–`TC46`) đúng phạm vi `POST /api/register` kèm giải thích lý do AI bỏ sót: kiểm tra lưu mật khẩu không plaintext qua login & profile (`SEC-01`), SQLi ở `name` (`SEC-05`), XSS ở `name` (`SEC-04`), thiếu `Content-Type`, JSON lỗi cú pháp, sai kiểu số, sai kiểu mảng/object, mật khẩu chứa khoảng trắng, đọc lại hồ sơ sau đăng ký (`register → login → users/me`), và race condition gửi 2 request song song cùng email.
- **Tổng số test case chốt cho FR-01:** **46 test case** (để trống cột Kết quả thực tế chờ chạy trên Postman). Chi tiết tại [FR01_register_testcases.md](./testcases/FR01_register_testcases.md).

### 2.5. Thực thi & Kết quả Newman (Bước 4 — Execute)
- Tài nguyên thực thi:
  - Collection: [FR01_Register.postman_collection.json](./postman/FR01_Register.postman_collection.json)
  - Environment local (`http://localhost:3000`, `studentId`): [EShop_Local.postman_environment.json](./postman/EShop_Local.postman_environment.json)
  - Dữ liệu Data-Driven CSV (10 dòng biên): [fr01_register_bva.csv](./postman/fr01_register_bva.csv)
- Kết quả chạy **Full Suite** ([newman_fr01_full.html](./reports/newman_fr01_full.html)):
  - Thực thi **46 test case chốt** (56 requests tổng cộng, 370 assertions, 49 failed assertions, thời gian chạy `5.2s`, trung bình `10ms/request`).
  - Kết quả theo test case: **10 Đạt (Passed)** (`TC01`–`TC06`, `TC22`, `TC23`, `TC35`, `TC38`) | **36 Lỗi (Failed)**.
- Kết quả chạy **Data-Driven CSV 10 dòng biên** ([newman_fr01_datadriven.html](./reports/newman_fr01_datadriven.html)):
  - `10` iterations, `40` assertions, **4/10 dòng Đạt** (`DD01`–`DD04`), **6/10 dòng Lỗi** (`DD05`–`DD10`), thời gian chạy `1003ms` (trung bình `14ms/request`).

### 2.6. Lỗi phát hiện (Bước 5 — Bugs)
- Đã tổng hợp toàn bộ kết quả lỗi của API 1 thành **5 nhóm nguyên nhân gốc (root causes)** tại [Bug_Report.md](./Bug_Report.md):
  1. **`BUG-FR01-01` (Critical — `SEC-01`):** Lưu mật khẩu dạng plaintext và rò rỉ trực tiếp trong phản hồi `/api/login` và `/api/users/me` *(tự mở rộng phát hiện)*.
  2. **`BUG-FR01-02` (High — `FR-01`):** Hoàn toàn thiếu input validation trên `POST /api/register` (thiếu trường, rỗng/null, sai email, mật khẩu yếu, sai kiểu dữ liệu).
  3. **`BUG-FR01-03` (High — `FR-01`):** Không kiểm tra trùng lặp Email và thiếu ràng buộc `UNIQUE` (tuần tự, khác hoa/thường và song song `TC46`).
  4. **`BUG-FR01-04` (High — `SEC-04`):** Chấp nhận và lưu trực tiếp payload Stored XSS (`<script>`) trong trường `name` *(tự mở rộng phát hiện)*.
  5. **`BUG-FR01-05` (Medium):** Thiếu xử lý `Content-Type` (`text/plain` → `500`) và Malformed JSON (`400` trả HTML stack trace) *(tự mở rộng phát hiện)*.

---

## 3. API 2 — Áp dụng mã giảm giá (`FR-09` — `POST /api/apply-coupon`)

### 3.1. Phân tích đặc tả, 5 điều kiện (C1–C5), EP & BVA
- Đã hoàn tất phân tích 5 điều kiện bắt buộc (`C1` mã tồn tại/`is_active`, `C2` hạn sử dụng, `C3` ngưỡng `total_amount >= min_order_amount`, `C4` JWT hợp lệ, `C5` số lần dùng `< max_uses_per_user`), 4 mã mẫu (`SAVE10`, `BIGBUY`, `VIP100`, `EXPIRED`) và công thức tính giảm giá (`percent`/`fixed`). Chi tiết tại [FR09_coupon_testcases.md](./testcases/FR09_coupon_testcases.md).

### 3.2. Bộ test case do AI sinh (Bước 1 — Generate)
- Đã sinh **36 test case** (`TC01`–`TC36`) chia thành 8 nhóm: Hợp lệ & công thức tính tiền giảm (7), Biên tổng tiền tối thiểu C3 (8), Mã tồn tại & trạng thái `is_active` C1 (4), Hạn sử dụng C2 (3), Giới hạn số lần dùng C5 (4), Xác thực & bảo mật C4/IDOR/SQLi (5), Thiếu trường & sai kiểu dữ liệu (3), Kiểm tra cấu trúc JSON trả về (2).
- Chi tiết bảng test case đầy đủ tại [FR09_coupon_testcases.md](./testcases/FR09_coupon_testcases.md).

### 3.3. Kiểm duyệt (Bước 2 — Audit) & Mở rộng (Bước 3 — Extend)
- **Kết quả kiểm duyệt 36 test case gốc:** **24 `VALID`**, **12 `INCOMPLETE`** (`TC04`, `TC06`–`TC07`, `TC10`, `TC16`–`TC18`, `TC28`–`TC31`, `TC34`), **0 `INVALID`**.
- **Các chỉnh sửa & giả định đã chốt:**
  - Giả định mã giảm giá **phân biệt hoa/thường** và số tiền giảm theo phần trăm được **làm tròn xuống (`Math.floor`)** (`TC04`, `TC10`).
  - Chốt đúng một mã HTTP duy nhất: **`404`** (mã không tồn tại `TC16`, sai hoa/thường `TC06`, có khoảng trắng `TC07`, đã xóa `TC18`, SQLi `TC30`); **`401`** (thiếu/sai token `TC27`–`TC28` theo C4); **`400`** (sai `user_id` `TC29`, thiếu `user_id` `TC31`, dùng quá lượt `TC23`/`TC25`).
  - Ghi chú tiền điều kiện cho `TC17` (`is_active = 0` không tạo/tắt được qua API Admin).
- **Mở rộng (Bước 3 — Extend: +10 TC):** Đã bổ sung **10 test case mở rộng** (`TC37`–`TC46`) kèm lý do AI bỏ sót: mã `0%` (`TC37`), mã `50%` (`TC38`), mã `fixed > total_amount` (`TC39`), thiếu đồng thời token và `user_id` (`TC40`), `user_id = 0` kiểm tra bypass C5 (`TC41`), IDOR 2 chiều mượn lượt & chặn oan (`TC42`–`TC43`), `EXPIRED` đúng biên ngưỡng `100,000` (`TC44`), `expired_at` sai định dạng chữ cái (`TC45`), và thiếu `Content-Type: application/json` kèm `total_amount` dạng chuỗi (`TC46`). **Tổng số test case chốt cho FR-09: 46 TC.** Chi tiết tại [FR09_coupon_testcases.md](./testcases/FR09_coupon_testcases.md).

### 3.4. Thực thi (Bước 4 — Execute) & Lỗi phát hiện (Bước 5 — Bugs)
*(Chưa thực hiện)*

---

## 4. API 3 — Admin thêm sản phẩm mới (`FR-15` — `POST /api/products`)
*(Chưa thực hiện)*

---

## 5. Các tính năng Postman đã sử dụng
*(Sẽ liệt kê chi tiết sau khi xây dựng Postman Collection: Workspaces, Collections, Variables, Environments, Pre-request Scripts (`X-Student-Id`), Tests/Assertions + Schema Validation, Collection Runner / Data-driven CSV/JSON, Newman HTML Reporter, Mock Server / Monitor nếu áp dụng.)*

---

## 6. Tích hợp CI/CD
*(Xem chi tiết tại `CICD_Report.md`)*

---

## 7. Thiết kế Trình sinh Test API bằng AI (Agent Skill — Bloom G9.5)
*(Xem chi tiết tại thư mục `agent_skill/`)*

---

## 8. Phụ lục: Báo cáo Kiểm toán AI & Phê bình AI
- Tuyên bố & Nhật ký AI: xem `AI_Audit_Report.md` và `prompt_log.md`.
- Bài phê bình AI (200–300 từ): xem `AI_Critique.md`.
