# HW06 – Kiểm thử API (API Testing) — EShop SUT

## 0. Thông tin nộp bài

| Mục | Thông tin |
| :--- | :--- |
| **Môn học:** | CS423 / CSC13003 – Kiểm chứng Phần mềm |
| **Mã bài tập:** | HW06-AI |
| **Tên bài tập:** | Kiểm thử API (API Testing) |
| **Hệ thống được kiểm thử (SUT):** | EShop (`http://localhost:3000`) — [ttbhanh/eshop-sut](https://github.com/ttbhanh/eshop-sut) |
| **Sinh viên thực hiện:** | **Nguyễn Ngọc Đại** — MSSV: **23120226** — Khóa **2023** |
| **Ngày hoàn thành:** | 09/12/2026 |
| **Chữ ký:** | **Nguyễn Ngọc Đại** |
| **Kho lưu trữ GitHub:** | https://github.com/nndai/HW06_AI_API |
| **Tệp nộp dự kiến:** | `23120226_HW06_AI_API_100.zip` |
| **Video demo Agent Skill (YouTube, Unlisted):** | https://youtu.be/vqRuOjWYV10 |

---

## 1. Báo cáo tóm tắt kiểm thử (Test Summary)

| API | Endpoint | Số TC AI sinh | Số TC tự thêm (Extend) | Tổng TC thực thi | Passed | Failed | Số Bug phát hiện |
| :--- | :--- | :---: | :---: | :---: | :---: | :---: | :---: |
| **API 1 — FR-01** | `POST /api/register` | 36 | 10 | 46 | 10 | 36 | 5 |
| **API 2 — FR-09** | `POST /api/apply-coupon` | 36 | 11 | 47 | 21 | 26 | 7 |
| **API 3 — FR-15** | `POST /api/products` | 39 *(36 gốc tách a/b)* | 11 | 50 | 17 | 33 | 5 |
| **Tổng cộng (3 API)** | 3 endpoint | **111** | **32** | **143** | **48** | **95** | **17** |

*(Đã hoàn tất kiểm duyệt, mở rộng và thực thi Newman cho cả 3 API + 30 dòng CSV Data-Driven; toàn bộ 17 bug đã tạo GitHub Issues [#1–#17](https://github.com/nndai/HW06_AI_API/issues?q=is%3Aissue) kèm ảnh chụp tại `screenshots/issues/`.)*

> **Phần còn sót & hạng mục cần review trước khi nộp** (SQLi tại `GET /api/products?search=`, cơ chế ghi lượt dùng C5, `TC44` fail nhầm, cổng CI chưa chặn role admin) → xem `Report.md` §10.

---

## 2. Bộ 3 API lựa chọn (đúng 1 API cho mỗi Pool)

1. **Pool A — FR-01:** Đăng ký tài khoản (`POST /api/register`)
2. **Pool B — FR-09:** Áp dụng mã giảm giá (`POST /api/apply-coupon`)
3. **Pool C — FR-15 (& FR-12):** Admin thêm sản phẩm mới (`POST /api/products`)

---

## 3. CI/CD (GitHub Actions)

![HW06 API Testing Pipeline](https://github.com/nndai/HW06_AI_API/actions/workflows/api-tests.yml/badge.svg) — [Run #4 All-Passing ✅](https://github.com/nndai/HW06_AI_API/actions/runs/48136654563) · [Run #3 1-Failing ❌](https://github.com/nndai/HW06_AI_API/actions/runs/48134482891)

---

## 4. Cấu trúc thư mục bài nộp

- `README.md` — Bảng tự đánh giá và báo cáo tóm tắt kiểm thử *(file này)*.
- `Report.md` — Báo cáo kiểm thử API chính (quy trình 5 bước cho 3 API, danh sách tính năng Postman, bảng phản biện Task 2, mô hình Continuous Performance Testing).
- `Bug_Report.md` — Tổng hợp 17 báo cáo lỗi theo nguyên nhân gốc, kèm ảnh chụp GitHub Issues.
- `CICD_Report.md` — Báo cáo cấu hình CI/CD và 2 lần chạy pipeline mẫu (Pass / Fail).
- `AI_Audit_Report.md` — **AI Audit Report** theo mẫu `[AI-02]`: bảng audit 17 artifact (prompt + output nguyên văn, verdict, lý do ISTQB, bản SV sửa), tổng kết, kết luận, Mandatory Disclosure, chữ ký.
- `AI_Disclosure.md` — **Biểu mẫu Khai báo Sử dụng AI** theo mẫu `[AI-03]`.
- `AI_Privacy_Checklist.md` — **Bảng Kiểm Quyền Riêng Tư & Sử dụng AI Có Trách nhiệm** theo mẫu `[AI-05]`.
- `AI_Critique.md` — **AI Critique** (≈290 từ) trả lời 3 câu hỏi của đề §10.
- `prompt_log.md` — Nhật ký tương tác AI đầy đủ (20 lượt: công cụ, thời gian, prompt nguyên văn, output nguyên văn).
- `testcases/` — Bộ test case chi tiết cho từng API (Markdown) + `HW06_API_TestCases_Summary.xlsx` (5 sheet, định dạng PASS/FAIL).
- `postman/` — 3 Postman Collection + `CI_API_Gate.postman_collection.json` + Environment + 3 file CSV data-driven.
- `reports/` — 6 báo cáo Newman HTML (full + data-driven cho 3 API).
- `agent_skill/` — Agent Skill trình sinh test API: `SKILL.md`, mã giả, script sinh Postman Collection có cổng audit + khoá kỳ vọng (`scripts/build_collection_from_csv.js` + `example_cases.csv`), và sơ đồ quy trình Mermaid do sinh viên tự thiết kế, tự vẽ (`diagram.md`).
- `screenshots/` — Ảnh bằng chứng: `postman.png` (Console `X-Student-Id`), `github_issues.png`, `cicd/` (4 ảnh 2 lần chạy), `issues/` (17 ảnh từng bug).

---

## 5. Bảng Tự Đánh Giá (Assessment Template)

| STT | Tiêu chí (Criteria) | Điểm (Grade) | Điểm tự đánh giá (Self-Assessed Grade) |
| :---: | :--- | :---: | :---: |
| **1** | API 1 (`POST /api/register`) — toàn bộ quy trình (sinh + kiểm duyệt + mở rộng + thực thi + bugs) | 30 | **30** |
| **2** | API 2 (`POST /api/apply-coupon`) — toàn bộ quy trình (cùng tiêu chí) | 30 | **30** |
| **3** | API 3 (`POST /api/products`) — toàn bộ quy trình (cùng tiêu chí) | 30 | **30** |
| **4** | Agent Skills (trình sinh test dựa trên AI) | 10 | **10** |
| | **Tổng cộng (Total)** | **100** | **100** |

---

## 6. Tuyên bố về AI

*Xem [AI_Audit_Report.md](AI_Audit_Report.md) §6 (Mandatory Disclosure), [AI_Disclosure.md](AI_Disclosure.md) và [AI_Privacy_Checklist.md](AI_Privacy_Checklist.md). Tóm tắt: các test case, Postman Collection, script và Agent Skill được sinh phiên bản đầu bởi Antigravity và MiniMax Code; sinh viên đã rà soát, chỉnh sửa kỳ vọng, tự thực thi toàn bộ trên máy cá nhân và tự tạo 17 GitHub Issues kèm ảnh chụp.*

---

**Ngày:** 09/12/2026　—　**Chữ ký sinh viên:** Nguyễn Ngọc Đại (MSSV 23120226)