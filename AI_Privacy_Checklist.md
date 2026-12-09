**Khoa Công nghệ Thông tin (FIT) – Trường Đại học Khoa học Tự nhiên (HCMUS)**

**CS423 / CSC13003 – Kiểm chứng Phần mềm (AI-augmented · 2026)**

**CHÍNH SÁCH AI · BIỂU MẪU — 2026 v1.0**

# **Bảng Kiểm Quyền Riêng Tư & Sử dụng AI Có Trách nhiệm**

*Thực hiện bảng kiểm này TRƯỚC KHI nộp bất kỳ bài tập có dùng AI. Mẫu theo `[AI-05]`.*

Sinh viên: **Nguyễn Ngọc Đại — MSSV 23120226**, khóa 2023. Bài tập: **HW06-AI**. Công cụ AI: **Antigravity** và **MiniMax Code (MCode)**. Cấp độ AI: **Cấp 4 – AI hỗ trợ sản xuất**.

## **1. Trước khi dùng AI**

- [x] **Đã xác nhận Cấp độ AI cho bài tập này:** Cấp 4 – AI hỗ trợ sản xuất (AI sinh bản nháp test case / collection / script; sinh viên rà soát, sửa và **tự thực thi**). Bloom-AI theo đề §8: G9.2 (Apply), G9.3 (Analyse), G9.4 (Collaborate), G9.6 (Disrupt).
- [x] **Dùng tài khoản công cụ AI tự chọn (không phải tài khoản cá nhân):** Antigravity và MiniMax Code đều là tài khoản công cụ; không dùng tài khoản cá nhân của sinh viên và không chia sẻ thông tin đăng nhập.
- [x] **Đã đọc Thoả thuận AI của môn học** và hiểu rõ các artifact **KHÔNG** được sinh bằng AI: raw `.jtl`, ảnh `dxdiag`/Task Manager khớp hostname, video demo có giọng thuyết minh thật, ảnh chụp GitHub Issues.
- [x] **Hiểu rõ artifact nào không được sinh bằng AI:** không nhờ AI sinh bằng chứng thực thi, không nhờ AI viết nội dung phản biện, không nhờ AI tự kết luận số liệu.

## **2. Trong khi dùng AI**

- [x] **Không nhập dữ liệu cá nhân của bạn, khách hàng, bệnh nhân:** toàn bộ kiểm thử dùng tài khoản seed công khai của SUT (`admin@eshop.com`, `test@eshop.com`); dữ liệu đầu vào là tên danh mục tổng hợp tự tạo; không có PII của người thật.
- [x] **Không paste nguyên si tài liệu có bản quyền lên AI:** chỉ dùng tài liệu của chính môn học (đề HW06, `eshop-sut/README.md`, `api_specification.md`, 6 mẫu AI Templates) và trích dẫn đầy đủ theo IEEE ở `Report.md`.
- [x] **Không paste code công ty / code open-source giới hạn license:** mã nguồn SUT dùng trong bài là repo công khai `ttbhanh/eshop-sut` của môn học; các thư viện dùng (JMeter, Node.js, SQLite3, Python) đều mở.
- [x] **Đã ghi mọi prompt + phản hồi AI vào `prompt_log.md` có timestamp:** 20 lượt (Antigravity, 08/12/2026 – 09/12/2026) với *công cụ, thời gian, prompt nguyên văn, output nguyên văn*.

## **3. Trước khi nộp bài**

- [x] **Mọi artifact AI sinh đã được gắn tag trong AI Audit Report:** bảng 17 hàng trong [AI_Audit_Report.md](AI_Audit_Report.md) §3 với verdict `VALID` / `INCOMPLETE` / `INVALID` cho từng nhóm artifact.
- [x] **Mọi trích dẫn AI đã được xác minh (nguồn thực sự tồn tại):** mọi số liệu trong `Report.md`/`README.md`/`Bug_Report.md` đối chiếu với `reports/newman_fr0*.html` và mã nguồn SUT; 19 ảnh bằng chứng đã xem và đối chiếu với 17 GitHub Issue.
- [x] **Mọi code AI sinh đã được thực thi và test:** 3 Postman Collection + 3 file CSV data-driven + `CI_API_Gate.postman_collection.json` đã chạy bằng Newman (3 lần chạy đầy đủ + 30 dòng CSV), kết quả lưu trong `reports/`.
- [x] **AI Critique 200–300 chữ đã có trong báo cáo:** [AI_Critique.md](AI_Critique.md) (~290 từ) và ở cuối `Report.md`.
- [x] **Đoạn Mandatory Disclosure ở cuối báo cáo:** có ở `AI_Audit_Report.md` §6 và ở cuối `Report.md`.
- [x] **Đính kèm AI Use Disclosure Form:** [AI_Disclosure.md](AI_Disclosure.md) theo mẫu `[AI-03]`.
- [x] **Sẵn sàng cho vấn đáp ngẫu nhiên 5–7 phút tuần sau hạn nộp.**

## **4. Bằng chứng dữ liệu đã gửi lên AI & dữ liệu do sinh viên tự làm**

| Loại dữ liệu | Đã gửi lên AI? | Ghi chú |
| :--- | :---: | :--- |
| Mã nguồn SUT (`server.js`, `database.js`) | Có | Mã nguồn công khai của môn học, không có PII |
| Đề HW06 + 6 mẫu AI Templates | Có | Tài liệu của môn học |
| Raw `.jtl` (4 tệp) | Có (để AI phân tích) | Dữ liệu đo hiệu năng, không chứa PII |
| Ảnh Task Manager / `dxdiag` / GitHub Issues | **Không** | Do sinh viên tự chụp — anti-cheat §11 |
| Video demo | **Không** | Do sinh viên tự quay — video demo Agent Skill (YouTube Unlisted): https://youtu.be/vqRuOjWYV10 |
| Kết quả chạy Newman + số liệu cuối cùng trong báo cáo | **Không tự sinh bởi AI** | Sinh viên trích từ báo cáo Newman và kiểm lại bằng mã nguồn SUT |
| Nội dung AI Critique + bộ file AI audit | **Không** | Viết bởi sinh viên, có AI hỗ trợ rà soát văn phong và cấu trúc |

## **5. Cam đoan Cuối cùng**

*Trách nhiệm cuối cùng về độ chính xác, tính nguyên bản, và liêm chính của bài nộp này thuộc về tôi. Mọi việc dùng AI không khai báo đều bị coi là vi phạm liêm chính học thuật.*

## **Chữ ký**

| Mục | Thông tin |
| :---- | :---- |
| **Họ tên sinh viên (in hoa):** | NGUYỄN NGỌC ĐẠI |
| **MSSV:** | 23120226 |
| **Lớp / Khoá:** | Khóa 2023 |
| **Môn học:** | CS423 / CSC13003 – Kiểm chứng Phần mềm |
| **Giảng viên:** | TS. Lâm Quang Vũ / TS. Trần Duy Hoàng / ThS. Trần Thị Bích Hạnh / ThS. Trương Phước Lộc / ThS. Hồ Tuấn Thanh |
| **Ngày:** | 09/12/2026 |
| **Chữ ký:** | Nguyễn Ngọc Đại |

## **Tham khảo**

* Kharbach, M. (2026). *AI Use Policy Templates for Higher Education.* CC BY-NC-SA 4.0.  
* ISTQB Foundation Level Syllabus (latest version).  
* Hardman, P. (2025). *A Post-AI Learning Taxonomy.*  
* Fuster Rabella, M. (2025). *OECD Education Working Paper No. 338.*  
* Perkins, M., Roe, J., & Furze, L. (2025). *AI Assessment Scale.*  
* Anthropic (2025). Building reliable AI test agents — engineering blog.  
* DeepEval & Promptfoo documentation — testing frameworks for LLM systems.