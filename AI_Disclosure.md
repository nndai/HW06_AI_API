**Khoa Công nghệ Thông tin (FIT) – Trường Đại học Khoa học Tự nhiên (HCMUS)**

**CS423 / CSC13003 – Kiểm chứng Phần mềm (AI-augmented · 2026)**

**CHÍNH SÁCH AI · BIỂU MẪU — 2026 v1.0**

# **Biểu mẫu Khai báo Sử dụng AI**

*Đính kèm cho mọi bài tập có dùng AI ở bất kỳ mức nào. Mẫu theo `[AI-03]`. Bản AI Audit Report đầy đủ ở [AI_Audit_Report.md](AI_Audit_Report.md), nhật ký tương tác nguyên văn ở [prompt_log.md](prompt_log.md).*

## **1. Thông tin Môn học & Sinh viên**

| Mục | Giá trị |
| :---- | :---- |
| **Môn học:** | CS423 / CSC13003 – Kiểm chứng Phần mềm |
| **Mã bài tập:** | HW06-AI |
| **Tên bài tập:** | Kiểm thử API (API Testing) — EShop |
| **Cấp độ AI (1–5):** | **Cấp 4 – AI hỗ trợ sản xuất** (AI sinh bản nháp test case / collection / script; sinh viên rà soát, sửa và tự thực thi) |
| **Ngày:** | 09/12/2026 |
| **Họ tên sinh viên:** | NGUYỄN NGỌC ĐẠI |
| **MSSV:** | 23120226 |

## **2. Câu hỏi Khai báo**

### **1. Công cụ AI đã dùng:**

- **Antigravity** (AI coding assistant) — khảo sát mã nguồn SUT `eshop-sut/backend/server.js` & `database.js`; thiết kế luồng E2E và phân tích EP/BVA; sinh 36 test case gốc cho mỗi API; rà soát/chỉnh sửa test case (2 vòng); sinh Postman Collection + CSV data-driven; trích kết quả từ báo cáo Newman; tạo Excel tổng hợp; tạo GitHub Actions workflow; viết `Report.md`, `Bug_Report.md`, `CICD_Report.md`; xây dựng Agent Skill `api-test-suite-generator` (`agent_skill/`).
- **MiniMax Code (MCode)** — phiên rà soát độc lập bộ file AI audit theo mẫu `[AI-02]`/`[AI-03]`/`[AI-05]` (viết lại `AI_Audit_Report.md`, tạo `AI_Disclosure.md` + `AI_Privacy_Checklist.md`, hoàn thiện khối chữ ký và bảng tự đánh giá của `README.md`), đồng thời đối chiếu lại kỳ vọng của test case với mã nguồn SUT để phân biệt *fail thật* và *fail nhầm*.

### **2. Giai đoạn nào của bài tập có dùng AI:**

- [x] brainstorm (đề xuất luồng E2E, nhóm endpoint, tham số kiểm thử)
- [x] outline (khung bài nộp, khung `Report.md`, khung 6 mục AI Audit Report)
- [x] viết nháp (36 test case gốc/API, Postman Collection, script kiểm chứng, bản nháp báo cáo)
- [x] phản hồi (đánh giá lại kỳ vọng, chỉ ra sai lệch phân vị, đề xuất tối ưu ảo giác)
- [x] sửa chữa (2 vòng human review trên 3 file test case, sửa 5 lỗi kỹ thuật, chốt lại mã HTTP)
- [x] code (Postman test script, pre-request script `X-Student-Id`, GitHub Actions workflow, Agent Skill)
- [x] phân tích dữ liệu (đọc raw `.jtl`, lập bảng săn lỗi hiểu sai ở Task 2)
- [x] thiết kế đồ hoạ (sơ đồ quy trình sinh test — [`agent_skill/diagram.md`](./agent_skill/diagram.md))
- [x] khác — **tự thực thi kiểm thử trên máy cá nhân** (Postman + Newman, 3 collection + 30 dòng CSV), **chụp ảnh Task Manager / Console**, **tạo 17 GitHub Issues**, **viết lại bộ file AI audit theo mẫu**: các tác vụ này **không** giao cho AI.

### **3. Prompt / nhiệm vụ chính cho AI:**

*(3 prompt quan trọng nhất, dán nguyên văn — xem đầy đủ 20 lượt tại [prompt_log.md](prompt_log.md))*

```text
đọc giúp tôi 2 file đặc tả hệ thống eshop, các file yêu cầu HW06, tóm tắt nhanh 3 api là đăng ký tài khoản FR-01, áp dụng mã giảm giá FR-09 và admin thêm sản phẩm mới FR-15 , chưa cần tạo test case vội, đọc file prompt_log.md, nó có một example cho việc log lại các prompt, tôi cần bạn tự động log tất cả các prompt vào đó.
```

```text
dựa trên bản phân tích vừa rồi, hãy cập nhật và chốt lại toàn bộ bảng test case cho api đăng ký tài khoản giúp tôi, trước tiên giữ 36 test case gốc và thêm cột đánh giá hợp lệ, không hợp lệ hoặc chưa đầy đủ kèm lý do, sửa các lỗi đã chỉ ra gồm chốt đúng một mã 409 cho trùng email, chốt 200 với vai trò user cho trường hợp gửi kèm role admin, tách lỗi sai định dạng email ra khỏi sql injection, tách riêng nhóm thiếu trường với nhóm rỗng hoặc null, và ghi chú rõ giả định độ dài tên với mật khẩu, sau đó chỉ thêm khoảng 10 test case mở rộng đắt giá nhất đúng phạm vi api đăng ký gồm kiểm tra mật khẩu bị lưu chữ thường qua đăng nhập và xem hồ sơ, sql injection ở tên, xss ở tên, thiếu content type, json lỗi cú pháp, sai kiểu số, sai kiểu mảng hoặc object, mật khẩu chứa khoảng trắng, đọc lại dữ liệu sau đăng ký và gửi 2 request song song cùng email kèm lý do ai bỏ sót, lưu ý bỏ trường hợp thiếu xác nhận mật khẩu trả 400 để không mâu thuẫn với các test case hợp lệ 3 trường, không đưa quên mật khẩu hay đặt lại mật khẩu vào đây vì khác api, và để trống cột kết quả thực tế chờ tôi chạy thật trên postman.
```

```text
kiểm tra các ảnh bug tôi mới chụp, xem report còn thiếu gì sửa lại cho chuẩn theo yêu cầu, cicd tôi sẽ làm sau, chưa commit
```

### **4. Phần cụ thể AI đóng góp:**

- **AI sinh:** 36 test case gốc cho mỗi API (`TC01`–`TC36` × 3) và các test case mở rộng do sinh viên chỉ định (`TC37`+); 3 file `testcases/FR0*_testcases.md`; 3 Postman Collection + `CI_API_Gate.postman_collection.json` + 3 file CSV data-driven + Environment; file Excel `HW06_API_TestCases_Summary.xlsx`; workflow `.github/workflows/api-tests.yml`; Agent Skill `agent_skill/` (SKILL.md + mã giả + script dựng collection); các bản nháp `Report.md`, `Bug_Report.md`, `CICD_Report.md`, `AI_Critique.md`.
- **Tôi (sinh viên) trực tiếp quyết định:** phạm vi 3 API (1 API/pool, không trùng nhóm); toàn bộ nội dung **Human Review** (FR-01 1 vòng, FR-09 2 vòng, FR-15 2 vòng) và **Extend**; 5 lỗi kỹ thuật trong test plan (CSV path, header thừa, charset, assertion tiếng Việt, tách HTTP 403 FR-02, hardcode tham số → `${__P(...)}`); chốt lại toàn bộ mã HTTP kỳ vọng về **đúng một mã**; sửa 3 kỳ vọng sai theo đặc tả (`FR-01/TC44`, `FR-15/TC30`–`TC32`, `FR-09/TC44`); **tự chạy** toàn bộ 3 kịch bản Newman (48 pass / 95 fail) + 30 dòng CSV; **tự chụp** ảnh Task Manager / Postman Console / GitHub Issues / CI-CD; **tự tạo** 17 GitHub Issues; **tự viết** lại 4 file AI audit theo mẫu của môn.
- **AI KHÔNG đóng góp vào:** phần tổng hợp số liệu thực thi (đọc trực tiếp từ báo cáo Newman), phần phản biện số liệu Task 2 (§4.2–4.3 của `Report.md`), nội dung AI Critique, và toàn bộ bằng chứng thực thi (ảnh, video, log thô).

### **5. Cách tôi rà soát / chỉnh sửa / xác minh đầu ra AI:**

- Đọc trực tiếp `eshop-sut/backend/server.js` và `database.js` để tự tính lại hành vi mong đợi của từng test case, thay vì tin bản phân tích của AI.
- Đối chiếu kết quả chạy với **raw `.jtl`** và **HTML report Newman**, không dùng bảng tóm tắt do AI tổng hợp.
- Phân biệt *fail thật* (bug SUT) với *fail nhầm* (kỳ vọng sai theo SRS) và *pass nhầm* (kỳ vọng yếu không kiểm đúng nhánh lỗi).
- Kiểm tra tính xác định của kỳ vọng: mọi test case có **đúng một** mã HTTP kỳ vọng; mọi trường hợp ghi hai mã đều bị chốt lại.
- Kiểm tra phủ tầng kiểm thử: `SEC-04` (XSS) là trách nhiệm tầng UI nên API chỉ lưu nguyên văn — kỳ vọng `400` ở tầng API bị loại bỏ.
- Đối chiếu từng đề xuất của AI với đúng dòng code trong `server.js`/`database.js` để loại các đề xuất ảo giác.
- Xem bằng chứng bằng mắt: 23 ảnh (17 ảnh GitHub Issue + 4 ảnh 2 lần chạy CI + ảnh Console `X-Student-Id` + ảnh danh sách Issue) khớp số liệu trong báo cáo.

### **6. Trích dẫn (IEEE):**

- [1] *Antigravity*, AI coding assistant, khảo sát mã nguồn SUT, thiết kế test plan và viết script phân tích log trong HW06; nhật ký chi tiết tại [prompt_log.md](prompt_log.md).
- [2] *MiniMax Code (MCode)*, AI agent, phiên rà soát độc lập và hoàn thiện bộ file AI audit theo mẫu `[AI-02]`/`[AI-03]`/`[AI-05]`; lượt tương tác tương ứng cần được bổ sung vào [prompt_log.md](prompt_log.md) theo yêu cầu §9 của đề.

## **3. Cam đoan Trung thực**

*Bằng việc ký tên dưới đây, tôi cam đoan thông tin khai báo ở trên là chính xác và đầy đủ. Tôi hiểu rằng việc không khai báo hoặc khai báo sai lệch về việc dùng AI sẽ bị coi là vi phạm liêm chính học thuật và có thể dẫn đến điểm 0 cho bài tập cùng việc bị chuyển lên hội đồng kỷ luật.*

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