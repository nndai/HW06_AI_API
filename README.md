# HW06 – Kiểm thử API (API Testing) — EShop SUT

## 1. Thông tin chung
- **Bài tập:** HW06-AI — API Testing
- **Hệ thống kiểm thử (SUT):** EShop (`http://localhost:3000`)
- **Bộ 3 API lựa chọn:**
  1. **Pool A — FR-01:** Đăng ký tài khoản (`POST /api/register`)
  2. **Pool B — FR-09:** Áp dụng mã giảm giá (`POST /api/apply-coupon`)
  3. **Pool C — FR-15 (& FR-12):** Admin thêm sản phẩm mới (`POST /api/products`)
- **Sinh viên thực hiện:** Nguyễn Ngọc Đại — **MSSV:** `23120226`
- **Kho lưu trữ GitHub:** https://github.com/nndai/HW06_AI_API
- **CI/CD (GitHub Actions):** ![HW06 API Testing Pipeline](https://github.com/nndai/HW06_AI_API/actions/workflows/api-tests.yml/badge.svg) — [Run #4 All-Passing ✅](https://github.com/nndai/HW06_AI_API/actions/runs/48136654563) · [Run #3 1-Failing ❌](https://github.com/nndai/HW06_AI_API/actions/runs/48134482891)

---

## 2. Cấu trúc thư mục bài nộp
- `README.md` — Bảng tự đánh giá và báo cáo tóm tắt kiểm thử.
- `Report.md` — Báo cáo kiểm thử API chính (quy trình 5 bước cho 3 API, danh sách tính năng Postman).
- `Bug_Report.md` — Tổng hợp báo cáo lỗi và liên kết/ảnh chụp GitHub Issues.
- `CICD_Report.md` — Báo cáo cấu hình CI/CD và 2 lần chạy pipeline mẫu (Pass / Fail).
- `AI_Audit_Report.md` & `prompt_log.md` — Tuyên bố sử dụng AI và nhật ký tương tác AI đầy đủ.
- `AI_Critique.md` — Bài phê bình AI (200–300 từ).
- `testcases/` — Bộ test case chi tiết cho từng API (Markdown & Excel).
- `postman/` — Postman Collection, Environment và Data-driven files.
- `reports/` — Báo cáo Newman (HTML).
- `agent_skill/` — Sơ đồ tự vẽ, mã giả và Agent Skill trình sinh test API.
- `screenshots/` — Ảnh chụp bằng chứng (`X-Student-Id`, GitHub Issues, CI/CD).

---

## 3. Báo cáo tóm tắt kiểm thử (Test Summary)

| API | Endpoint | Số TC AI sinh | Số TC tự thêm (Extend) | Tổng TC thực thi | Passed | Failed | Số Bug phát hiện |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **API 1 — FR-01** | `POST /api/register` | 36 | 10 | 46 | 10 | 36 | 5 |
| **API 2 — FR-09** | `POST /api/apply-coupon` | 36 | 11 | 47 | 21 | 26 | 7 |
| **API 3 — FR-15** | `POST /api/products` | 39 *(36 gốc tách a/b)* | 11 | 50 | 17 | 33 | 5 |
| **Tổng cộng (3 API)** | | **111** | **32** | **143** | **48** | **95** | **17** |

*(Đã hoàn tất kiểm duyệt, mở rộng và thực thi Newman cho cả 3 API + 30 dòng CSV Data-Driven; toàn bộ 17 bug đã tạo GitHub Issues [#1–#17](https://github.com/nndai/HW06_AI_API/issues?q=is%3Aissue).)*

---

## 4. Bảng tự đánh giá (Self-Assessment)

| STT | Tiêu chí (Criteria) | Điểm (Grade) | Điểm tự đánh giá (Self-Assessed Grade) |
| :---: | :--- | :---: | :---: |
| **1** | API 1 (`POST /api/register`) — toàn bộ quy trình (sinh + kiểm duyệt + mở rộng + thực thi + bugs) | 30 | *(TBD)* |
| **2** | API 2 (`POST /api/apply-coupon`) — toàn bộ quy trình (cùng tiêu chí) | 30 | *(TBD)* |
| **3** | API 3 (`POST /api/products`) — toàn bộ quy trình (cùng tiêu chí) | 30 | *(TBD)* |
| **4** | Agent Skills (trình sinh test dựa trên AI) | 10 | *(TBD)* |
| | **Tổng cộng (Total)** | **100** | *(TBD)* |
