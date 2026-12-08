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
- Đã xây dựng bộ tài nguyên thực thi Postman/Newman cho `FR-01`:
  - Collection (55 requests phủ đủ 46 TC chốt + folder Data-Driven CSV): [FR01_Register.postman_collection.json](./postman/FR01_Register.postman_collection.json)
  - Environment local (`http://localhost:3000`, biến `studentId`): [EShop_Local.postman_environment.json](./postman/EShop_Local.postman_environment.json)
  - Dữ liệu Data-Driven CSV (10 dòng biên): [fr01_register_bva.csv](./postman/fr01_register_bva.csv)
- *(Chờ thực thi thực tế trên Postman/Newman và cập nhật bảng kết quả + báo cáo HTML.)*

### 2.6. Lỗi phát hiện (Bước 5 — Bugs)
*(Xem chi tiết tại `Bug_Report.md`)*

---

## 3. API 2 — Áp dụng mã giảm giá (`FR-09` — `POST /api/apply-coupon`)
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
