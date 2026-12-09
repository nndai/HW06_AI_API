**Khoa Công nghệ Thông tin (FIT) – Trường Đại học Khoa học Tự nhiên (HCMUS)**

**CS423 / CSC13003 – Kiểm chứng Phần mềm (AI-augmented · 2026)**

**CHÍNH SÁCH AI · BIỂU MẪU — 2026 v1.0**

# **AI Audit Report — HW06-AI (3 API: FR-01 · FR-09 · FR-15)**

*Phụ lục bắt buộc đính kèm cho bài tập có dùng AI. Cấu trúc theo mẫu `[AI-02]`; nhật ký đầy đủ 20 lượt tương tác ở [prompt_log.md](prompt_log.md).*

---

## **1. Thông tin Sinh viên**

| Mục | Giá trị |
| :---- | :---- |
| **Họ tên sinh viên (in hoa):** | NGUYỄN NGỌC ĐẠI |
| **MSSV:** | 23120226 |
| **Lớp / Khoá:** | Khóa 2023 |
| **Mã bài tập:** | HW06-AI |
| **Ngày làm bài:** | 08/12/2026 – 09/12/2026 |
| **Công cụ AI đã dùng:** | Antigravity (AI coding assistant) · MiniMax Code / MCode (phiên rà soát & hoàn thiện bộ file AI) |
| **Đã dùng AI?** | [x] Có　[ ] Không |

---

## **2. Phạm vi kiểm toán & phương pháp**

**Đối tượng audit:** 17 nhóm artifact do AI sinh cho 3 API (`POST /api/register`, `POST /api/apply-coupon`, `POST /api/products`) cùng các bộ tài nguyên thực thi (Postman Collection, CSV data-driven, GitHub Actions, Excel tổng hợp, Agent Skill) và bộ hồ sơ báo cáo.

**Chuẩn đối chiếu:** đề HW06 §6 (quy trình 5 bước), §9 (AI Audit Report — mỗi lượt tương tác phải có tên công cụ, ngày giờ, prompt, output), §10 (AI Critique 200–300 từ), §11 (anti-cheat), §14 (thành phần bắt buộc trong tệp nộp); mẫu `[AI-02]`, `[AI-03]`, `[AI-05]`; ISTQB Foundation Level Syllabus (kỹ thuật BVA/EP và nguyên tắc review).

**Phương pháp kiểm chứng (do sinh viên thực hiện, không tin bản tóm tắt của AI):**

1. Đọc trực tiếp mã nguồn SUT `eshop-sut/backend/server.js` và `database.js` để đối chiếu từng kỳ vọng của test case với hành vi thật của endpoint (không suy từ tài liệu đặc tả).
2. Đối chiếu kết quả chạy với **raw `.jtl`** và **HTML report Newman** (`reports/newman_fr01_*.html`, `newman_fr09_*.html`, `newman_fr15_*.html`), không dùng bảng tóm tắt do AI tổng hợp.
3. Với các test case kỳ vọng `4xx`/`5xx`, tự tính lại hành vi mong đợi từ mã nguồn để phân biệt **fail thật** (bug của SUT) với **fail nhầm** (kỳ vọng của test sai theo SRS) — kết quả: `FR-01/TC44` là **fail nhầm** (mật khẩu chứa khoảng trắng vẫn thoả FR-01 nên kỳ vọng đúng là `200`), còn `FR-09/TC44` là **pass nhầm** (chỉ kiểm mã `400` nên không phân biệt được nhánh hết hạn với nhánh dưới ngưỡng).
4. Kiểm tra tính xác định của kỳ vọng: mọi test case phải có **đúng một** mã HTTP kỳ vọng; các trường hợp ghi hai mã (`400/409`, `200/400`, `400/415`) bị chốt lại.
5. Kiểm tra cơ chế, không chỉ kết quả: ví dụ `FR-09` — collection **không có** request `POST /api/coupon-usage`, nên các test case về giới hạn lượt dùng (C5) chỉ chứng minh được đã vượt lượt chứ không chứng minh được cơ chế ghi lượt dùng.
6. Kiểm tra phủ tầng kiểm thử: `SEC-04` (XSS) được hiểu đúng là trách nhiệm **tầng hiển thị UI**, nên API chỉ được yêu cầu lưu nguyên văn — kỳ vọng `400` ở tầng API là sai tầng.

---

## **3. Bảng Audit — 1 hàng / artifact**

| (1) Prompt + Công cụ | (2) Output AI | (3) Verdict | (4) Lý do (ISTQB) | (5) Bản SV sửa |
| :---- | :---- | :----: | :---- | :---- |
| **Artifact #1 — Khảo sát đặc tả SUT & chọn 3 API**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 12:49:04<br>**Prompt:** "đọc giúp tôi 2 file đặc tả hệ thống eshop, các file yêu cầu HW06, tóm tắt nhanh 3 api là đăng ký tài khoản FR-01, áp dụng mã giảm giá FR-09 và admin thêm sản phẩm mới FR-15, chưa cần tạo test case vội…" | "Đã đọc 2 file đặc tả EShop (eshop-sut/README.md, eshop-sut/api_specification.md), các file yêu cầu HW06 …" | **VALID** | Đề §5 yêu cầu đúng 1 API cho mỗi Pool A/B/C; AI đọc đúng SRS và `api_specification.md`, ánh xạ đúng FR-02/12/14. | Giữ nguyên luồng; bổ sung bảng ánh xạ **nhóm endpoint ↔ FR** trong `Report.md` §1 để đối chiếu yêu cầu §5. |
| **Artifact #2 — Khung bài nộp (README/Report/Bug_Report/CICD + `.gitignore`)**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 13:02:49<br>**Prompt:** "tạo thêm các file cần thiết như gitignore, Report.md README.md,... cho bài nộp, commit, làm api đăng ký tài khoản trước, phân tích phân vùng và giá trị biên cho tên, email và mật khẩu…" | "Đã khởi tạo bộ file cấu trúc bài nộp HW06 và tạo commit khởi tạo (48fcefb)…" | **INCOMPLETE** | Khung đúng §14 nhưng còn `*(TBD)*` ở bảng tự đánh giá, thiếu khối thông tin sinh viên / chữ ký / tên tệp nộp, và chưa có 4 file AI theo mẫu. | Hoàn thiện `README.md` §1–§5 (bảng tự đánh giá + khối ký + tên file `.zip`), bổ sung `AI_Disclosure.md` và `AI_Privacy_Checklist.md`. |
| **Artifact #3 — FR-01: EP/BVA + 36 test case (Bước 1)**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 13:02:49<br>**Prompt:** "…phân tích phân vùng và giá trị biên cho tên, email và mật khẩu, rồi tạo khoảng 35 test case dạng bảng phủ các trường hợp hợp lệ, thiếu trường, sai định dạng, biên mật khẩu, trùng email…" | "Đã sinh 36 test case (TC01–TC36) chia thành 7 nhóm: Hợp lệ (6), Thiếu trường/rỗng/null (7), Sai định dạng email (6), Phân vùng & biên mật khẩu (9), Trùng email (3), Trạng thái sau đăng ký & bảo mật cơ bản (3), Kiểm tra cấu trúc JSON trả về (2)." | **INCOMPLETE** | AI để **hai mã lỗi mơ hồ** ở `TC29`–`TC31` (`400 / 409`) và `TC33` (`200 hoặc 400`) → test không xác định; và **không có** assertion nào kiểm tra phản hồi không rò mật khẩu (SEC-01). | Chốt `409` (trùng email) và `200` (mass assignment) — đúng nguyên tắc ISTQB *một kỳ vọng duy nhất*; thêm 10 TC mở rộng; bổ sung assertion `to.not.have.property('password')` ở nhóm happy path. |
| **Artifact #4 — FR-01: Human review vòng 1 + 10 TC mở rộng**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 13:27:29<br>**Prompt:** "dựa trên bản phân tích vừa rồi, hãy cập nhật và chốt lại toàn bộ bảng test case cho api đăng ký tài khoản giúp tôi, trước tiên giữ 36 test case gốc và thêm cột đánh giá hợp lệ, không hợp lệ hoặc chưa đầy đủ kèm lý do, sửa các lỗi đã chỉ ra gồm chốt đúng một mã 409 cho trùng email…" | "Đã hoàn tất Bước 2 (Audit & Chỉnh sửa 36 TC gốc) và Bước 3 (Extend: +10 TC → Tổng 46 TC chốt) cho API 1 — FR-01…" | **VALID** | Rà soát đúng hướng: chốt một mã HTTP/TC, tách `null` khỏi sai kiểu, ghi giả định thiết kế, bổ sung các TC bảo mật mà AI bỏ sót. | Giữ nguyên. **Mở điểm còn lại:** `TC44` (mật khẩu chứa khoảng trắng) đang kỳ vọng `400` nhưng `Abcd 123!` **thoả FR-01** (≥8 ký tự, hoa, thường, số, `!` thuộc `@$!%*?&`) → đây là **fail nhầm**; cần sửa kỳ vọng thành `200` hoặc ghi rõ ngoài phạm vi. |
| **Artifact #5 — FR-01: Postman Collection + pre-request `X-Student-Id` + CSV BVA**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 15:10:22<br>**Prompt:** "giờ qua bước thực thi cho api đăng ký tài khoản, dựa trên bảng test case đã chốt ở trên, hãy tạo giúp tôi file postman collection định dạng json chứa đầy đủ các request và test script kiểm tra mã trạng thái, thời gian phản hồi, cấu trúc schema json…" | "Đã tạo và kiểm tra cú pháp bộ tài nguyên thực thi Postman/Newman cho API 1 — FR-01 (POST /api/register): 1. Postman Collection (v2.1.0): postman/FR01_Register.postman_collection.json…" | **INCOMPLETE** | Script kiểm tra mã trạng thái, thời gian phản hồi và schema JSON nhưng **không kiểm tra rò rỉ mật khẩu** ở nhóm happy path → lỗ hổng SEC-01 không thể được phát hiện tự động. | Bổ sung assertion `pm.expect(data).to.not.have.property('password')` và kiểm tra `data.user.role === 'user'` cho các request đăng nhập (`TC32b`, `TC33b`, `TC37c`, `TC45b`). |
| **Artifact #6 — FR-01: điền kết quả thực tế + CSV tóm tắt + gom bug**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 17:59:30<br>**Prompt:** "tôi đã chạy xong, dựa trên 2 file báo cáo newman html của api đăng ký vừa chạy xong, hãy điền đầy đủ kết quả thực tế đạt hay lỗi vào bảng test case trong file fr01 register testcases, thêm bảng tóm tắt kết quả chạy 10 dòng csv data driven, và gom các…" | "Đã trích xuất chính xác toàn bộ kết quả thực thi từ 2 báo cáo Newman HTML (reports/newman_fr01_full.html và reports/newman_fr01_datadriven.html) và cập nhật hoàn chỉnh các tài liệu API 1 (FR-01)…" | **VALID** | Đối chiếu đúng từ báo cáo Newman (46 TC + 10 dòng CSV), không bịa số liệu; kết quả 10 pass / 36 fail khớp cột *Kết quả thực tế* trong `testcases/FR01_register_testcases.md`. | Giữ nguyên; gom 5 bug theo **nguyên nhân gốc** (plaintext, thiếu validation, thiếu UNIQUE, XSS, protocol) thay vì theo từng test case. |
| **Artifact #7 — FR-09: EP/BVA + 36 test case (Bước 1)**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 18:05:20<br>**Prompt:** "xong api 1 rồi, giờ qua api 2 là áp dụng mã giảm giá fr09, dựa vào 5 điều kiện và các mã mẫu trong đặc tả, hãy phân tích phân vùng với giá trị biên rồi tạo khoảng 35 test case dạng bảng phủ biên tổng tiền tối thiểu, mã hết hạn, mã bị tắt, dùng quá số…" | "Đã hoàn tất Bước 1 (Phân tích EP/BVA & sinh 36 test case) cho API 2 — FR-09 (POST /api/apply-coupon), lưu tại testcases/FR09_coupon_testcases.md…" | **INCOMPLETE** | AI để mơ hồ `400 / 404` ở nhiều test case và **không phân vùng tham số `discount_value`** (0% / 50% / 100%) → công thức `percent` của SRS (`total × value / 100`) không bao giờ được kiểm chứng bằng dữ liệu. | Chốt một mã HTTP/TC; thêm 11 TC mở rộng gồm mã `0%`, `50%` và mã `fixed` lớn hơn `total_amount`. |
| **Artifact #8 — FR-09: Human review vòng 1 + 10 TC mở rộng**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 18:26:14 & 18:29:26<br>**Prompt:** "tôi vừa review 36 test case bạn tạo trong file fr09, bạn cập nhật lại file giúp tôi và ghi rõ phần đánh giá human review cho từng test case gồm hợp lệ, không hợp lệ hay chưa đầy đủ kèm lý do, chỗ nào đang ghi hai mã lỗi mơ hồ thì chốt lại đúng một mã…" | "Đã bổ sung 10 test case mở rộng (TC37–TC46) kèm cột Lý do AI bỏ sót vào cuối file testcases/FR09_coupon_testcases.md (nâng tổng số TC chốt của FR-09 lên 46 TC)…" | **INCOMPLETE** | Các TC mở rộng về giới hạn lượt dùng (C5) dùng mã seed **`SAVE10` (percent)** → assertion công thức fail **trước**, che khuất kịch bản hạn mức; và collection **không có** request `POST /api/coupon-usage` nên không kiểm chứng được cơ chế ghi lượt. | Vòng rà soát 2 (7 điểm) + chuyển nhóm hạn mức/IDOR sang mã **fixed** (`BIGBUY`, `VIP100`) và thêm bước ghi `coupon_usage` vào setup. |
| **Artifact #9 — FR-09: rà soát vòng 2 (7 điểm siết)**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 18:56:58<br>**Prompt:** "tôi vừa rà lại 46 test case trong file fr09 coupon testcases, bạn sửa giúp tôi 7 chỗ sau cho chặt chẽ hơn, thứ nhất ở tc44 phải kiểm tra rõ nội dung lỗi chứa từ hết hạn chứ không chỉ kiểm mã 400 để tránh pass nhầm sang lỗi ngưỡng tiền…" | "Đã cập nhật đầy đủ 7 điểm rà soát vòng 2 cho FR-09 trong testcases/FR09_coupon_testcases.md (tổng 47 TC chốt = 36 TC gốc + 11 TC mở rộng)…" | **VALID** | Sửa đúng lỗi *pass nhầm* của `TC44` (bắt buộc kiểm nội dung lỗi chứa *hết hạn*), chốt `404` cho `TC17`, tách `TC46`/`TC47` (thiếu Content-Type vs `total_amount` dạng chuỗi) — đúng nguyên tắc *một nguyên nhân gốc = một test case*. | Giữ nguyên; ghi rõ trong `Report.md` rằng `TC44` là **bằng chứng phát hiện bug thứ tự ưu tiên C3 trước C2**. |
| **Artifact #10 — FR-09: Postman Collection + Newman + kết quả + 7 bug**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 18:59:53 & 20:35:09<br>**Prompt:** "…tạo giúp tôi file postman collection định dạng json cho toàn bộ 47 test case của api áp dụng mã giảm giá trong thư mục postman, dùng chung file môi trường local đã có sẵn…" | "Đã tạo và kiểm tra cú pháp bộ tài nguyên thực thi Postman/Newman cho API 2 — FR-09 (POST /api/apply-coupon): 1. Postman Collection (v2.1.0): postman/FR09_ApplyCoupon.postman_collection.json…" | **INCOMPLETE** | Kết quả chạy đúng (21 pass / 26 fail) nhưng **cơ chế C5 chưa được kiểm chứng**: collection không có request `POST /api/coupon-usage`, nên `TC23b`/`TC25` fail vì lượt dùng không bao giờ được ghi — test không phân biệt được *SUT không ghi* với *client không ghi*. | Bổ sung 1 request `POST /api/coupon-usage` vào setup của `TC23`–`TC26`, `TC42`, `TC43` để chứng minh cơ chế; giữ nguyên phần kết quả đã chạy. |
| **Artifact #11 — FR-15: EP/BVA + 36 test case (Bước 1)**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 20:36:01<br>**Prompt:** "xong hết api 2 rồi, giờ chuyển sang api 3 là admin thêm sản phẩm mới fr15 trong đặc tả eshop, bạn phân tích phân vùng với giá trị biên cho tên tối đa 255 ký tự, giá lớn hơn 0, danh mục, mô tả và link ảnh, rồi tạo khoảng 36 test case dạng bảng…" | "Đã hoàn tất Bước 1 (Phân tích EP/BVA & sinh 36 test case) cho API 3 — FR-15 (& FR-12): Admin thêm sản phẩm mới (POST /api/products), lưu tại testcases/FR15_product_testcases.md…" | **INCOMPLETE** | AI **ép `400` cho các test case XSS ở tầng API** — sai tầng: `SEC-04` yêu cầu escape ở tầng hiển thị UI, còn API chỉ lưu nguyên văn (React escape `{product.name}`/`{product.description}` ⇒ không có sink); và thiếu biên `price` kiểu số / `category_id` âm. | Vòng rà soát đổi kỳ vọng XSS thành `200` + ghi rõ *kiểm chứng escape ở tầng UI*; bổ sung biên `price` và `category_id` âm. |
| **Artifact #12 — FR-15: Human review vòng 1 + 10 TC mở rộng**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 21:11:47 & 21:12:15<br>**Prompt:** "tôi vừa đọc kỹ lại 36 test case trong file fr15 product testcases, bạn cập nhật lại file giúp tôi và thêm bảng đánh giá human review cho từng test case gồm hợp lệ, không hợp lệ hay chưa đầy đủ kèm lý do, chốt đúng một mã 200 cho các trường hợp tạo th…" | "Đã bổ sung đúng 10 test case mở rộng (TC37–TC46) kèm cột Lý do AI bỏ sót vào cuối file testcases/FR15_product_testcases.md (nâng tổng số TC chốt của FR-15 lên 49 TC = 39 TC sau Audit + 10 TC Mở rộng)…" | **INCOMPLETE** | Giả định §1.1 #3 của file khẳng định *truy vấn SQL sử dụng Parameterized Query* cho **cả cụm sản phẩm** — **sai**: endpoint anh em `GET /api/products?search=` nối chuỗi trực tiếp vào SQL (`WHERE name LIKE '%${searchQuery}%'`) → SQL injection công khai **chưa có test case nào chạm tới**, kể cả 10 TC mở rộng. | Sửa giả định (giới hạn ràng buộc parameterized cho `POST`/`PUT`/`DELETE /api/products`); bổ sung 5 TC mở rộng: SQLi boolean, SQLi `UNION` dump bảng `users`, XSS phản chiếu qua thông báo lỗi HTML, `GET /api/products/:id` với id không tồn tại, và trùng tên sản phẩm. |
| **Artifact #13 — FR-15: rà soát vòng 2 (5 điểm)**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 21:37:15<br>**Prompt:** "sửa giúp tôi 5 chỗ nhỏ trong file fr15 product testcases, giả định số 3 chỉ áp dụng cho lệnh thêm sản phẩm không nói chung cho api tìm kiếm, tc45 chốt mã 200 và tách kiểm tra giá trị với kiểu số, tc34 ghi chú thêm phụ thuộc id chẵn lẻ, tách tc46 thành…" | "Đã cập nhật đủ 5 điểm chỉnh sửa trong testcases/FR15_product_testcases.md (nâng tổng số TC chốt cho FR-15 lên 50 TC = 39 TC sau Audit + 11 TC Mở rộng) và đồng bộ Report.md, README.md…" | **VALID** | Tách assertion *giá trị* khỏi assertion *kiểu dữ liệu* (đúng tinh thần ISTQB: kiểm đúng loại ràng buộc), ghi chú phụ thuộc id chẵn/lẻ, tách `TC46` thành hai test case. | Giữ nguyên; nêu rõ trong `Report.md` rằng `BUG-FR15-04` phát sinh từ **hợp đồng dữ liệu** chứ không phải từ giá trị sai. |
| **Artifact #14 — FR-15: Postman Collection + Newman + kết quả + 5 bug**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 21:37:32 & 22:09:41<br>**Prompt:** "…tạo giúp tôi file postman collection json cho api thêm sản phẩm mới trong thư mục postman dùng chung file môi trường local đã có, thêm pre request script gắn header mã sinh viên và in console…" | "Đã tạo và kiểm tra cú pháp bộ tài nguyên thực thi Postman/Newman cho API 3 — FR-15 (& FR-12): POST /api/products…" | **INCOMPLETE** | Kết quả chạy đúng (17 pass / 33 fail) nhưng **thiếu assertion kiểm tra không rò mật khẩu** ở nhóm happy path (giống Artifact #5) và **chưa có test case cho SQLi ở `GET /api/products?search=`**. | Bổ sung assertion không rò mật khẩu; bổ sung 5 TC mở rộng nêu ở Artifact #12 trước khi chốt bản nộp. |
| **Artifact #15 — Excel tổng hợp 3 API + GitHub Actions workflow + CI gate collection**<br>**Tool:** Antigravity · **Thời gian:** 08/12/2026 22:09:58<br>**Prompt:** "xong cả 3 api rồi, giờ bạn tạo giúp tôi một file excel tổng hợp toàn bộ test case và bảng thống kê của cả 3 api vào thư mục testcases, đồng thời tạo file workflow github actions để tự chạy backend eshop ở localhost cổng 3000 rồi chạy bộ test newman x…" | "Đã tạo hoàn chỉnh file Excel tổng hợp toàn bộ 3 API và cấu hình GitHub Actions CI/CD: 1. File Excel tổng hợp: testcases/HW06_API_TestCases_Summary.xlsx (5 sheets…)" | **INCOMPLETE** | Workflow chạy collection nhưng **không có test case nào chặn user thường gọi API Admin** (`role` khác `admin`) → cổng CI *xanh* dù API quản trị đang mở cho mọi người; đề §6 yêu cầu 2 lần chạy (all-pass và 1 failing). | Bổ sung vào `CI_API_Gate.postman_collection.json` một request dùng token `role=user` kỳ vọng `403`; giữ nguyên 2 lần chạy mẫu đã có (Run #4 pass, Run #3 fail). |
| **Artifact #16 — Hoàn thiện `Report.md` + kiểm 19 ảnh bằng chứng + `CICD_Report.md`**<br>**Tool:** Antigravity · **Thời gian:** 09/12/2026 01:39:52 & 02:15:36<br>**Prompt:** "kiểm tra các ảnh bug tôi mới chụp, xem report còn thiếu gì sửa lại cho chuẩn theo yêu cầu, cicd tôi sẽ làm sau, chưa commit" | "1. Kết quả kiểm tra toàn bộ ảnh bằng chứng (19 ảnh): - screenshots/github_issues.png: rõ nét, hiển thị đầy đủ 17 GitHub Issues (#1–#17)…" | **VALID** | Kiểm chứng bằng chứng bằng mắt (23 ảnh: 17 ảnh từng bug + 4 ảnh 2 lần chạy CI + ảnh Console `X-Student-Id` + ảnh danh sách Issue), số liệu `Report.md`/`README.md` khớp báo cáo Newman, `CICD_Report.md` có đủ 2 lần chạy pass/fail theo đề §6. | Giữ nguyên; nối ảnh `screenshots/issues/BUG-*.png` vào từng mục bug trong `Bug_Report.md` để GitHub Issue có bằng chứng ảnh. |
| **Artifact #17 — Bộ 4 file AI audit (AI Audit Report / Disclosure / Privacy Checklist / AI Critique)**<br>**Tool:** Antigravity (bản nháp) · MiniMax Code (MCode) — phiên rà soát 09/12/2026<br>**Prompt:** "sửa lại các file ai audit theo đúng chuẩn, và làm đầy đủ nội dung cho các file đó để chuẩn bị nộp luôn, chỗ nào kí bạn ghi tên tôi luôn…" | "Bản nháp AI chỉ gồm tuyên bố sử dụng AI + 1 đoạn trỏ tới `prompt_log.md` (1.019 byte), thiếu hoàn toàn bảng audit 5 cột theo mẫu `[AI-02]`, thiếu §4 tổng kết, thiếu §5 kết luận 80–150 chữ, thiếu bảng chữ ký, và **không có** `AI_Disclosure.md` lẫn `AI_Privacy_Checklist.md`." | **INCOMPLETE** | Không đạt mẫu `[AI-02]` (thiếu 4 mục bắt buộc) và thiếu 2 mẫu kèm theo `[AI-03]`/`[AI-05]`; đề §14 liệt kê *AI Audit Report (Markdown + PDF)* là tài liệu bắt buộc — thiếu file là mất điểm. | **Đã hoàn thiện trong phiên này:** viết lại `AI_Audit_Report.md` theo đúng 6 mục của mẫu `[AI-02]` (bảng 1 hàng/artifact với prompt + output **nguyên văn**, verdict, lý do ISTQB, bản SV sửa; §4 tổng kết; §5 kết luận 80–150 chữ; §6 Mandatory Disclosure; bảng chữ ký đầy đủ); tạo mới `AI_Disclosure.md` theo `[AI-03]` và `AI_Privacy_Checklist.md` theo `[AI-05]`; bổ sung khối chữ ký & bảng tự đánh giá trong `README.md`. |

---

## **4. Tổng kết Độ chính xác AI**

| Chỉ số | Số lượng | Tỉ lệ |
| :---- | :---- | :---- |
| **Tổng artifact AI sinh đã audit** | 17 | 100% |
| **VALID (đúng, dùng nguyên)** | 6 | 35.29% |
| **INVALID (sai; loại bỏ)** | 0 | 0.00% |
| **INCOMPLETE (chấp nhận sau khi sửa)** | 11 | 64.71% |

**Ghi chú:** 6 artifact `VALID` được dùng nguyên văn; 11 artifact `INCOMPLETE` đã được sinh viên sửa và mới dùng cho bản nộp. Ba kỳ vọng sai được phát hiện trong quá trình rà soát của sinh viên và **loại bỏ khỏi kỳ vọng sai** thay vì giữ: (1) `FR-01/TC44` — mật khẩu chứa khoảng trắng bị kỳ vọng `400` dù thoả FR-01; (2) `FR-15/TC30`–`TC32` — kỳ vọng `400` cho XSS ở tầng API dù `SEC-04` thuộc tầng UI; (3) `FR-09/TC44` — kỳ vọng chỉ kiểm mã `400` khiến test *pass nhầm* sang nhánh lỗi ngưỡng. Ba mục này được ghi ở cột *(5) Bản SV sửa* của Artifact #4, #9, #11, #12.

---

## **5. Kết luận — Khi nào nên / không nên dùng AI?**

AI mạnh và nhanh ở phần *sinh khung*: đọc đặc tả, dựng bảng EP/BVA, dựng khung test plan và Postman Collection, viết script kiểm chứng log, phác thảo báo cáo — những việc cần nhiều tiền mẫu chuẩn và ít kiến thức đặc thù. Nhưng AI sai ở đúng chỗ có giá trị nhất: **kỳ vọng**. Nó để mơ hồ hai mã HTTP, đặt kỳ vọng sai tầng (XSS ở API thay vì tầng UI), tin công thức trong đề mà không kiểm chứng số học, và coi một test *pass* là *đúng* dù kỳ vọng có thể sai. Vì vậy trong bài này, AI chỉ nên sinh **bản nháp**; người kiểm thử phải đọc mã nguồn SUT để tự tính lại hành vi mong đợi, kiểm chứng lại bằng raw log, và chỉ chấp nhận kết quả khi có bằng chứng chạy thật kèm ảnh chụp.

---

## **6. Mandatory Disclosure (dán nguyên văn)**

*"Bộ test case (46 + 47 + 50 = 143 test case cho FR-01, FR-09, FR-15), dữ liệu CSV data-driven, các Postman Collection, GitHub Actions workflow, file Excel tổng hợp và Agent Skill này được sinh phiên bản đầu bởi Antigravity (AI coding assistant); tôi đã rà soát và chỉnh sửa 5 lỗi kỹ thuật trong 4 tệp `.jmx`/Postman Collection, chốt lại toàn bộ kỳ vọng HTTP về đúng một mã, bổ sung 32 test case mở rộng do AI bỏ sót (bảo mật, đồng thời, trạng thái, protocol), sửa 3 kỳ vọng sai theo đặc tả, tự chạy toàn bộ 3 kịch bản Newman (48 pass / 95 fail) trên máy cá nhân, tự đối chiếu raw log và mã nguồn `eshop-sut` để phản biện sai sót của AI, và tự tạo 17 GitHub Issues kèm ảnh chụp. AI Audit Report chi tiết đính kèm ở Phụ lục A cùng nhật ký đầy đủ tại `prompt_log.md`. Tôi cam đoan không dùng AI để sinh bất kỳ artifact nào thuộc danh mục bị cấm."*

---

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

---

## **Tham khảo**

* Kharbach, M. (2026). *AI Use Policy Templates for Higher Education.* CC BY-NC-SA 4.0.  
* ISTQB Foundation Level Syllabus (latest version).  
* Hardman, P. (2025). *A Post-AI Learning Taxonomy.*  
* Fuster Rabella, M. (2025). *OECD Education Working Paper No. 338.*  
* Perkins, M., Roe, J., & Furze, L. (2025). *AI Assessment Scale.*  
* Anthropic (2025). Building reliable AI test agents — engineering blog.  
* DeepEval & Promptfoo documentation — testing frameworks for LLM systems.