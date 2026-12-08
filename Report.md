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
*(Chi tiết tại `testcases/FR01_register_testcases.md`)*

### 2.2. Bộ test case do AI sinh (Bước 1 — Generate)
*(Cập nhật sau khi sinh test case)*

### 2.3. Kiểm duyệt bởi con người (Bước 2 — Audit: VALID / INVALID / INCOMPLETE)
*(Chưa thực hiện)*

### 2.4. Mở rộng test case (Bước 3 — Extend ≥ 5 TC)
*(Chưa thực hiện)*

### 2.5. Thực thi & Kết quả Newman (Bước 4 — Execute)
*(Chưa thực hiện)*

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
