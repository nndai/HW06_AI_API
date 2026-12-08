# API 1 — FR-01: Đăng ký tài khoản (`POST /api/register`)

> **Nguồn đặc tả:** `eshop-sut/README.md` (FR-01, SEC-01–SEC-07) và `eshop-sut/api_specification.md` (Mục 1.1).  
> **Endpoint:** `POST http://localhost:3000/api/register`  
> **Headers:** `Content-Type: application/json`, `X-Student-Id: {StudentID}`  
> **Trạng thái:** Đã hoàn tất **Bước 1 (Generate: 36 TC)**, **Bước 2 (Audit: 36 TC)**, **Bước 3 (Extend: +10 TC → 46 TC)**, **Bước 4 (Execute Newman Full + Data-Driven CSV)** và **Bước 5 (Bug Report: 5 nhóm nguyên nhân gốc)**.
> **Báo cáo Newman:** [newman_fr01_full.html](../reports/newman_fr01_full.html) (`55` requests + `1` DD default = `56` requests, `370` assertions, `49` failed assertions, `5.2s`, avg `10ms`) & [newman_fr01_datadriven.html](../reports/newman_fr01_datadriven.html) (`10` iterations, `40` assertions, `6` failed assertions, `1003ms`, avg `14ms`).

---

## 1. Phân tích Phân vùng Tương đương (EP), Giá trị Biên (BVA) & Giả định

### 1.1. Giả định thiết kế (Assumptions)
1. **Phạm vi trường đầu vào (3 trường):** Theo `api_specification.md` (Mục 1.1), endpoint `POST /api/register` nhận đúng 3 trường `name`, `email`, `password`. Do đó, bộ test API **không** đưa trường hợp thiếu `confirmPassword` trả `400` để tránh mâu thuẫn với các test case hợp lệ 3 trường (việc xác nhận mật khẩu được kiểm tra ở tầng Frontend form theo SRS).
2. **Giả định độ dài `name`:** SRS (`FR-01`) không quy định độ dài tối thiểu/tối đa cho `name`. Bộ test giả định tên hợp lệ có **tối thiểu 1 ký tự khác khoảng trắng** (`TC03`: `"A"`).
3. **Giả định độ dài `password`:** SRS (`FR-01`) chỉ quy định độ dài tối thiểu **≥ 8 ký tự** và không nêu giới hạn tối đa. Bộ test giả định hệ thống chấp nhận mật khẩu dài ít nhất **64 ký tự** (`TC23`) mà không lỗi server hay cắt chuỗi.
4. **Phạm vi API:** Chỉ kiểm thử `POST /api/register` (kèm bước kiểm chứng trạng thái sau đăng ký qua `POST /api/login` và `GET /api/users/me`). Không đưa luồng Quên mật khẩu / Đặt lại mật khẩu (`FR-03`) vào bộ test này.

### 1.2. Tóm tắt Phân vùng & Biên
- **`name`:** Hợp lệ (ASCII, tiếng Việt có dấu, biên dưới 1 ký tự) | Không hợp lệ (thiếu trường, rỗng `""`, toàn khoảng trắng `"   "`, `null`, sai kiểu số/mảng, SQLi/XSS).
- **`email`:** Hợp lệ (chuẩn `user@domain.com`, có `.`/`+`/subdomain, chưa tồn tại) | Không hợp lệ (thiếu trường, rỗng/`null`, thiếu `@`, thiếu local, thiếu domain/TLD, có khoảng trắng, có 2 `@`, trùng email seed/vừa tạo/khác hoa-thường, sai kiểu dữ liệu).
- **`password`:** Biên độ dài: `0` (invalid), `7` (invalid), `8` (valid), `9` (valid), `64` (valid) | Độ mạnh: thiếu chữ hoa, thiếu chữ thường, thiếu chữ số, thiếu ký tự đặc biệt, ký tự đặc biệt ngoài `@$!%*?&`, chứa khoảng trắng.

---

## 2. Bước 2 — Kiểm duyệt 36 Test Case gốc (Audit: VALID / INVALID / INCOMPLETE)

| ID | Đánh giá Audit | Lý do đánh giá & Hành động chỉnh sửa |
| :--- | :---: | :--- |
| **TC01** | `VALID` | Đúng happy path chuẩn theo `api_specification.md` và `FR-01`. Giữ nguyên. |
| **TC02** | `VALID` | Kiểm tra tên tiếng Việt Unicode rõ ràng, đúng thực tế EShop Việt Nam. Giữ nguyên. |
| **TC03** | `INCOMPLETE` | SRS không nêu độ dài tối thiểu của `name`, cần ghi chú rõ giả định biên dưới 1 ký tự (`"A"`). Đã bổ sung giả định. |
| **TC04** | `VALID` | Phủ phân vùng email hợp lệ nâng cao (`.`, `+`, subdomain). Giữ nguyên. |
| **TC05** | `VALID` | Đúng giá trị biên dưới hợp lệ của mật khẩu (8 ký tự, đủ 4 nhóm). Giữ nguyên. |
| **TC06** | `VALID` | Phủ các ký tự đặc biệt khác trong tập `@$!%*?&` theo `FR-01`. Giữ nguyên. |
| **TC07** | `VALID` | Thiếu key `name` trong JSON body; giữ ở nhóm riêng **Thiếu trường**. |
| **TC08** | `VALID` | Thiếu key `email` trong JSON body; giữ ở nhóm riêng **Thiếu trường**. |
| **TC09** | `VALID` | Thiếu key `password` trong JSON body; giữ ở nhóm riêng **Thiếu trường**. |
| **TC10** | `VALID` | Body JSON rỗng `{}`; giữ ở nhóm riêng **Thiếu trường**. |
| **TC11** | `INCOMPLETE` | Trước đây xếp chung nhóm "Thiếu trường" dù key `name` vẫn tồn tại nhưng mang giá trị rỗng `""`. Tách sang nhóm riêng **Rỗng / Null**. |
| **TC12** | `INCOMPLETE` | Trước đây xếp chung nhóm "Thiếu trường" dù đây là chuỗi toàn khoảng trắng `"   "`. Tách sang nhóm riêng **Rỗng / Null**. |
| **TC13** | `INCOMPLETE` | Trước đây xếp chung nhóm "Thiếu trường" và gộp nhiều giá trị `null` lẫn sai kiểu. Tách sang nhóm **Rỗng / Null** (chỉ kiểm tra giá trị `null`, còn sai kiểu số/mảng tách ra TC mở rộng). |
| **TC14** | `VALID` | Phân vùng sai định dạng email (thiếu `@`) rõ ràng. Giữ nguyên. |
| **TC15** | `VALID` | Phân vùng sai định dạng email (thiếu local) rõ ràng. Giữ nguyên. |
| **TC16** | `VALID` | Phân vùng sai định dạng email (thiếu domain) rõ ràng. Giữ nguyên. |
| **TC17** | `VALID` | Phân vùng sai định dạng email (thiếu TLD) rõ ràng. Giữ nguyên. |
| **TC18** | `VALID` | Phân vùng sai định dạng email (chứa khoảng trắng) rõ ràng. Giữ nguyên. |
| **TC19** | `VALID` | Phân vùng sai định dạng email (chứa 2 `@`) rõ ràng. Giữ nguyên. |
| **TC20** | `VALID` | Biên độ dài mật khẩu = 0 (`""`). Giữ nguyên. |
| **TC21** | `VALID` | Biên dưới không hợp lệ của mật khẩu (7 ký tự đủ 4 nhóm). Giữ nguyên. |
| **TC22** | `VALID` | Biên dưới + 1 hợp lệ của mật khẩu (9 ký tự đủ 4 nhóm). Giữ nguyên. |
| **TC23** | `INCOMPLETE` | SRS không quy định độ dài tối đa mật khẩu; cần ghi chú rõ giả định hệ thống hỗ trợ mật khẩu dài 64 ký tự. Đã bổ sung giả định. |
| **TC24** | `VALID` | Phủ điều kiện thiếu chữ hoa của mật khẩu mạnh (`FR-01`). Giữ nguyên. |
| **TC25** | `VALID` | Phủ điều kiện thiếu chữ thường của mật khẩu mạnh (`FR-01`). Giữ nguyên. |
| **TC26** | `VALID` | Phủ điều kiện thiếu chữ số của mật khẩu mạnh (`FR-01`). Giữ nguyên. |
| **TC27** | `VALID` | Phủ điều kiện thiếu ký tự đặc biệt của mật khẩu mạnh (`FR-01`). Giữ nguyên. |
| **TC28** | `VALID` | Kiểm tra ký tự đặc biệt ngoài tập `@$!%*?&` (`#`) theo đúng SRS `FR-01`. Giữ nguyên. |
| **TC29** | `INCOMPLETE` | HTTP mong đợi ghi mơ hồ `400 / 409`. Chốt đúng một mã **`409 Conflict`** cho lỗi trùng tài nguyên (email seed đã tồn tại). |
| **TC30** | `INCOMPLETE` | HTTP mong đợi lần 2 ghi mơ hồ `400 / 409`. Chốt đúng **`409 Conflict`** cho lần đăng ký trùng email thứ 2. |
| **TC31** | `INCOMPLETE` | HTTP mong đợi ghi mơ hồ `400 / 409`. Chốt đúng **`409 Conflict`** cho trùng email khác hoa/thường (`TEST@ESHOP.COM`). |
| **TC32** | `VALID` | Kiểm tra đúng chuyển đổi trạng thái sau đăng ký (đăng nhập được ngay với `role = "user"`). Giữ nguyên. |
| **TC33** | `INCOMPLETE` | HTTP mong đợi ghi mơ hồ `200 hoặc 400`. Chốt hành vi nhất quán: trả **`200 OK`** nhưng bỏ qua trường `role` thừa, xác minh qua login/profile `user.role === "user"`. |
| **TC34** | `INVALID` | Payload cũ `"' OR '1'='1' --@test.com"` chứa khoảng trắng nên bị trộn lẫn giữa lỗi **sai định dạng email** và **SQL Injection**. Sửa lại: tách riêng payload SQLi dạng không có khoảng trắng (`"sqli'OR'1'='1@test.com"`) để kiểm tra xử lý ký tự SQL trên `email` (không `500`/không lộ SQL), đồng thời bổ sung `TC38` kiểm tra SQLi trực tiếp ở trường `name`. |
| **TC35** | `VALID` | Kiểm tra JSON schema phản hồi thành công (`200 OK`, `message`, `id`, không lộ `password`). Giữ nguyên. |
| **TC36** | `INCOMPLETE` | Tên TC ghi `400/409` chưa nhất quán với input lỗi định dạng. Chốt rõ kiểm tra JSON schema phản hồi lỗi **`400 Bad Request`** (có `error` hoặc `message`, không HTML/stack trace). |

**Thống kê Audit 36 TC gốc:**
- `VALID`: **25** TC (`TC01, TC02, TC04–TC10, TC14–TC22, TC24–TC28, TC32, TC35`)
- `INCOMPLETE`: **10** TC (`TC03, TC11–TC13, TC23, TC29–TC31, TC33, TC36`) → Đã chỉnh sửa hoàn chỉnh.
- `INVALID`: **1** TC (`TC34`) → Đã tách bạch và sửa lại.

---

## 3. Bảng 46 Test Case Chốt & Kết quả Thực thi thực tế (`newman_fr01_full.html`)

**Tóm tắt thực thi Full Suite (46 TC chốt):** **10 Đạt (Passed)** | **36 Lỗi (Failed)** | **5 nhóm nguyên nhân gốc (Bug)** — xem chi tiết tại [Bug_Report.md](../Bug_Report.md).

### 3.1. 36 Test Case gốc sau khi kiểm duyệt & thực thi (`TC01`–`TC36`)

| ID | Nhóm | Tên Test Case | Input Body / Bước thực hiện | HTTP Mong đợi | Kết quả mong đợi & Assertions | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **TC01** | Hợp lệ | Đăng ký tài khoản hợp lệ chuẩn | `{"name":"Nguyen Van A","email":"valid01@example.com","password":"Password123!"}` | `200` | `message === "User registered successfully"`, `id` là số nguyên dương | **ĐẠT (PASS)** — HTTP `200`, trả về `{"message":"User registered successfully","id":156}` (7/7 assertions) |
| **TC02** | Hợp lệ | Đăng ký với tên tiếng Việt có dấu | `{"name":"Nguyễn Văn Ánh","email":"valid02@example.com","password":"Password123!"}` | `200` | Đăng ký thành công, bảo toàn Unicode tiếng Việt | **ĐẠT (PASS)** — HTTP `200`, `id: 157` (7/7 assertions) |
| **TC03** | Hợp lệ | Tên biên dưới 1 ký tự *(giả định ≥ 1 ký tự)* | `{"name":"A","email":"valid03@example.com","password":"Password123!"}` | `200` | Đăng ký thành công, trả về `id` nguyên dương | **ĐẠT (PASS)** — HTTP `200`, `id: 158` (7/7 assertions) |
| **TC04** | Hợp lệ | Email có dấu `.`, `+`, subdomain | `{"name":"Tran Thi B","email":"user.name+04@sub.domain.vn","password":"Password123!"}` | `200` | Đăng ký thành công | **ĐẠT (PASS)** — HTTP `200`, `id: 159` (7/7 assertions) |
| **TC05** | Hợp lệ | Mật khẩu đúng biên dưới 8 ký tự | `{"name":"Le Van C","email":"valid05@example.com","password":"Abcdef1!"}` | `200` | Đăng ký thành công (độ dài = 8, đủ 4 nhóm ký tự) | **ĐẠT (PASS)** — HTTP `200`, `id: 160` (7/7 assertions) |
| **TC06** | Hợp lệ | Mật khẩu dùng các ký tự `@ $ % * ? &` | `{"name":"Pham Van D","email":"valid06@example.com","password":"Pass1@2$3%4?"}` | `200` | Đăng ký thành công | **ĐẠT (PASS)** — HTTP `200`, `id: 161` (7/7 assertions) |
| **TC07** | Thiếu trường | Thiếu trường `name` | `{"email":"miss07@example.com","password":"Password123!"}` | `400` | Từ chối đăng ký, trả JSON báo thiếu `name` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 162`) thay vì `400` (`BUG-FR01-02`) |
| **TC08** | Thiếu trường | Thiếu trường `email` | `{"name":"Nguyen Van A","password":"Password123!"}` | `400` | Từ chối đăng ký, trả JSON báo thiếu `email` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 163`) thay vì `400` (`BUG-FR01-02`) |
| **TC09** | Thiếu trường | Thiếu trường `password` | `{"name":"Nguyen Van A","email":"miss09@example.com"}` | `400` | Từ chối đăng ký, trả JSON báo thiếu `password` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 164`) thay vì `400` (`BUG-FR01-02`) |
| **TC10** | Thiếu trường | Body JSON rỗng `{}` | `{}` | `400` | Từ chối đăng ký, không lỗi `500` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 165`) thay vì `400` (`BUG-FR01-02`) |
| **TC11** | Rỗng / Null | `name` là chuỗi rỗng `""` | `{"name":"","email":"empty11@example.com","password":"Password123!"}` | `400` | Từ chối đăng ký, không chấp nhận `name` rỗng | **LỖI (FAIL)** — Trả HTTP `200` (`id: 166`) thay vì `400` (`BUG-FR01-02`) |
| **TC12** | Rỗng / Null | `name` chỉ chứa khoảng trắng | `{"name":"   ","email":"empty12@example.com","password":"Password123!"}` | `400` | Từ chối đăng ký, không chấp nhận `name` toàn khoảng trắng | **LỖI (FAIL)** — Trả HTTP `200` (`id: 167`) thay vì `400` (`BUG-FR01-02`) |
| **TC13** | Rỗng / Null | Các trường mang giá trị `null` | `{"name":null,"email":null,"password":null}` | `400` | Từ chối đăng ký, không crash/`500` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 168`) thay vì `400` (`BUG-FR01-02`) |
| **TC14** | Sai định dạng email | Email không có ký tự `@` | `{"name":"User 14","email":"invalidemail.com","password":"Password123!"}` | `400` | Từ chối, báo sai định dạng email | **LỖI (FAIL)** — Trả HTTP `200` (`id: 169`) thay vì `400` (`BUG-FR01-02`) |
| **TC15** | Sai định dạng email | Email thiếu phần local trước `@` | `{"name":"User 15","email":"@domain.com","password":"Password123!"}` | `400` | Từ chối, báo sai định dạng email | **LỖI (FAIL)** — Trả HTTP `200` (`id: 170`) thay vì `400` (`BUG-FR01-02`) |
| **TC16** | Sai định dạng email | Email thiếu domain sau `@` | `{"name":"User 16","email":"user16@","password":"Password123!"}` | `400` | Từ chối, báo sai định dạng email | **LỖI (FAIL)** — Trả HTTP `200` (`id: 171`) thay vì `400` (`BUG-FR01-02`) |
| **TC17** | Sai định dạng email | Email thiếu TLD | `{"name":"User 17","email":"user17@domain","password":"Password123!"}` | `400` | Từ chối, báo sai định dạng email | **LỖI (FAIL)** — Trả HTTP `200` (`id: 172`) thay vì `400` (`BUG-FR01-02`) |
| **TC18** | Sai định dạng email | Email chứa khoảng trắng | `{"name":"User 18","email":"user 18@domain.com","password":"Password123!"}` | `400` | Từ chối, báo sai định dạng email | **LỖI (FAIL)** — Trả HTTP `200` (`id: 173`) thay vì `400` (`BUG-FR01-02`) |
| **TC19** | Sai định dạng email | Email chứa hai ký tự `@` | `{"name":"User 19","email":"user19@@domain.com","password":"Password123!"}` | `400` | Từ chối, báo sai định dạng email | **LỖI (FAIL)** — Trả HTTP `200` (`id: 174`) thay vì `400` (`BUG-FR01-02`) |
| **TC20** | Biên mật khẩu | Mật khẩu rỗng `""` (độ dài = 0) | `{"name":"User 20","email":"pwd20@example.com","password":""}` | `400` | Từ chối, báo lỗi mật khẩu | **LỖI (FAIL)** — Trả HTTP `200` (`id: 175`) thay vì `400` (`BUG-FR01-02`) |
| **TC21** | Biên mật khẩu | Mật khẩu 7 ký tự (biên dưới - 1) | `{"name":"User 21","email":"pwd21@example.com","password":"Abcde1!"}` | `400` | Từ chối vì độ dài < 8 | **LỖI (FAIL)** — Trả HTTP `200` (`id: 176`) thay vì `400` (`BUG-FR01-02`) |
| **TC22** | Biên mật khẩu | Mật khẩu 9 ký tự (biên dưới + 1) | `{"name":"User 22","email":"pwd22@example.com","password":"Abcdefg1!"}` | `200` | Đăng ký thành công | **ĐẠT (PASS)** — HTTP `200`, `id: 177` (7/7 assertions) |
| **TC23** | Biên mật khẩu | Mật khẩu dài 64 ký tự *(giả định hỗ trợ ≥ 64)* | `{"name":"User 23","email":"pwd23@example.com","password":"Aa1!" + "a"*60}` | `200` | Đăng ký thành công, không lỗi server | **ĐẠT (PASS)** — HTTP `200`, `id: 178` (7/7 assertions) |
| **TC24** | Biên mật khẩu | Thiếu chữ hoa (≥ 8 ký tự) | `{"name":"User 24","email":"pwd24@example.com","password":"abcdef1!"}` | `400` | Từ chối, yêu cầu ít nhất 1 chữ hoa | **LỖI (FAIL)** — Trả HTTP `200` (`id: 179`) thay vì `400` (`BUG-FR01-02`) |
| **TC25** | Biên mật khẩu | Thiếu chữ thường (≥ 8 ký tự) | `{"name":"User 25","email":"pwd25@example.com","password":"ABCDEF1!"}` | `400` | Từ chối, yêu cầu ít nhất 1 chữ thường | **LỖI (FAIL)** — Trả HTTP `200` (`id: 180`) thay vì `400` (`BUG-FR01-02`) |
| **TC26** | Biên mật khẩu | Thiếu chữ số (≥ 8 ký tự) | `{"name":"User 26","email":"pwd26@example.com","password":"Abcdefg!"}` | `400` | Từ chối, yêu cầu ít nhất 1 chữ số | **LỖI (FAIL)** — Trả HTTP `200` (`id: 181`) thay vì `400` (`BUG-FR01-02`) |
| **TC27** | Biên mật khẩu | Thiếu ký tự đặc biệt (≥ 8 ký tự) | `{"name":"User 27","email":"pwd27@example.com","password":"Abcdef12"}` | `400` | Từ chối, yêu cầu ít nhất 1 ký tự đặc biệt | **LỖI (FAIL)** — Trả HTTP `200` (`id: 182`) thay vì `400` (`BUG-FR01-02`) |
| **TC28** | Biên mật khẩu | Ký tự đặc biệt ngoài `@$!%*?&` (`#`) | `{"name":"User 28","email":"pwd28@example.com","password":"Abcdef1#"}` | `400` | Từ chối vì `#` không thuộc tập `@$!%*?&` trong SRS | **LỖI (FAIL)** — Trả HTTP `200` (`id: 183`) thay vì `400` (`BUG-FR01-02`) |
| **TC29** | Trùng email | Trùng email seed `test@eshop.com` | `{"name":"Dup Seed","email":"test@eshop.com","password":"Password123!"}` | `409` | Từ chối với mã `409 Conflict`, báo email đã tồn tại | **LỖI (FAIL)** — Trả HTTP `200` (`id: 184`) thay vì `409` (`BUG-FR01-03`) |
| **TC30** | Trùng email | Đăng ký lặp lại email vừa tạo | Gọi 2 lần cùng `email`: `"dup30@example.com"` | L1: `200`; L2: `409` | Lần 1 tạo thành công (`200`); lần 2 từ chối (`409 Conflict`) | **LỖI (FAIL)** — Lần 1 `200` (`id: 185`, đạt); Lần 2 vẫn trả `200` (`id: 186`) thay vì `409` (`BUG-FR01-03`) |
| **TC31** | Trùng email | Trùng email khác chữ hoa/thường | `{"name":"Dup Case","email":"TEST@ESHOP.COM","password":"Password123!"}` | `409` | Từ chối với mã `409 Conflict` (email duy nhất không phân biệt hoa/thường) | **LỖI (FAIL)** — Trả HTTP `200` (`id: 187`) thay vì `409` (`BUG-FR01-03`) |
| **TC32** | Trạng thái | Đăng nhập ngay sau khi đăng ký | B1: `POST /api/register` (`state32@example.com`); B2: `POST /api/login` cùng thông tin | B1: `200`; B2: `200` | Login thành công, trả JWT `token`, `user.role === "user"`, không lộ `password` | **LỖI (FAIL)** — B1 `200` (`id: 188`), B2 `200` có JWT & `role:"user"`, nhưng response login **lộ trường `password` plaintext** (`BUG-FR01-01`) |
| **TC33** | Trạng thái & Bảo mật | Truyền thừa `"role": "admin"` (Mass Assignment) | `{"name":"Role Test","email":"role33@example.com","password":"Password123!","role":"admin"}` → login kiểm tra | `200` | Tạo tài khoản thành công nhưng bỏ qua `role` thừa; kiểm tra sau login `user.role === "user"` | **LỖI (FAIL)** — B1 `200` (`id: 189`), `role` giữ nguyên `"user"` (không bị leo thang), nhưng B2 login **lộ `password` plaintext** (`BUG-FR01-01`) |
| **TC34** | Bảo mật | SQL Injection trên trường `email` (tách khỏi lỗi khoảng trắng) | `{"name":"SQLi Email","email":"sqli'OR'1'='1@test.com","password":"Password123!"}` | `400` | Từ chối hoặc xử lý an toàn bằng parameterized query (SEC-05), không lỗi `500` hay lộ SQLite | **LỖI (FAIL)** — Không lỗi `500`/SQLi nhưng vẫn trả `200` (`id: 190`) thay vì `400` do thiếu validate email (`BUG-FR01-02`) |
| **TC35** | Schema JSON | Kiểm tra schema JSON phản hồi thành công (`200 OK`) | `{"name":"Schema Ok","email":"schema35@example.com","password":"Password123!"}` | `200` | `Content-Type` chứa `application/json`; chỉ có `message` và `id` (int > 0); không chứa `password` | **ĐẠT (PASS)** — HTTP `200`, `id: 191`, khớp chính xác 2 key `["id","message"]` (8/8 assertions) |
| **TC36** | Schema JSON | Kiểm tra schema JSON phản hồi lỗi (`400`) | `{"name":"Schema Err","email":"invalid-email","password":"Password123!"}` | `400` | `Content-Type` chứa `application/json`; JSON object có `error` hoặc `message`; không HTML/stack trace | **LỖI (FAIL)** — Trả HTTP `200` (`id: 192`) thay vì `400` do không kiểm tra định dạng email (`BUG-FR01-02`) |

---

### 3.2. Bước 3 — 10 Test Case Mở rộng do Sinh viên bổ sung & Kết quả Thực thi (`TC37`–`TC46`)

| ID | Nhóm | Tên Test Case | Input / Kịch bản thực hiện | HTTP Mong đợi | Kết quả mong đợi & Assertions | Lý do AI bỏ sót | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **TC37** | Bảo mật (`SEC-01`) | Kiểm tra mật khẩu không bị lưu plaintext qua đăng nhập & xem hồ sơ | B1: Đăng ký `sec37`; B2: Login sai hoa/thường (`password123!`); B3: Login đúng; B4: `GET /api/users/me` | B1:`200`; B2:`401`; B3:`200`; B4:`200` | Phân biệt hoa/thường đúng; response login và `users/me` **không** lộ `password` plaintext | AI chỉ test đơn lẻ `/api/register`, không xâu chuỗi kiểm chứng `SEC-01` qua login & profile | **LỖI (FAIL)** — B1 `200` (`id:193`), B2 `401` (đạt); B3 login & B4 `/api/users/me` đều **trả thẳng `"password":"Password123!"` dạng plaintext** (`BUG-FR01-01`) |
| **TC38** | Bảo mật (`SEC-05`) | SQL Injection trong trường `name` | `{"name":"Nguyen'; DROP TABLE users; --","email":"sqli38@example.com","password":"Password123!"}` | `200` hoặc `400` (không `500`) | Không thực thi SQL (`users` nguyên vẹn, không `500`, không lộ SQLite error) | AI đặt SQLi vào `email` (`TC34`) dễ bị regex email chặn, bỏ sót `name` đi thẳng vào `INSERT` | **ĐẠT (PASS)** — HTTP `200` (`id: 194`), không lỗi `500` và không rò rỉ SQLite error (6/6 assertions) |
| **TC39** | Bảo mật (`SEC-04`) | Stored XSS payload trong trường `name` | `{"name":"<script>alert('xss')</script>","email":"xss39@example.com","password":"Password123!"}` | `400` | Từ chối hoặc sanitize an toàn, không trả `text/html` | AI quên liên kết yêu cầu bảo mật `SEC-04` (chống XSS) cho trường `name` trong `FR-01` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 195`), chấp nhận & lưu nguyên chuỗi `<script>` vào CSDL (`BUG-FR01-04`) |
| **TC40** | Protocol / Header | Thiếu header `Content-Type: application/json` (gửi `text/plain`) | Body hợp lệ với header `Content-Type: text/plain` | `400` / `415` | Từ chối bằng JSON lỗi, không crash `500` | AI mặc định mọi request đều có `Content-Type: application/json` chuẩn | **LỖI (FAIL)** — Server crash **HTTP `500`**, trả `text/html` lộ stack trace `TypeError: Cannot destructure property 'name' of 'req.body' as it is undefined.` (`BUG-FR01-05`) |
| **TC41** | Protocol / Payload | Body JSON lỗi cú pháp (Malformed JSON) | Raw body `{"name":"Broken","email":"broken@example.com",` với `application/json` | `400` | Trả `400 Bad Request` dạng JSON, không trả HTML stack trace | AI chỉ sinh test ở mức giá trị trường dữ liệu, bỏ qua lỗi parse cấu trúc JSON | **LỖI (FAIL)** — Trả HTTP `400` nhưng là **`text/html`** lộ stack trace `SyntaxError: Expected double-quoted property name in JSON...` (`BUG-FR01-05`) |
| **TC42** | Kiểu dữ liệu | Sai kiểu số (`number`) cho `name`, `email`, `password` | `{"name":12345,"email":67890,"password":12345678}` | `400` | Từ chối `400` do sai kiểu `string`, không `500` | AI chỉ sinh chuỗi `string` không hợp lệ, bỏ qua type confusion với `number` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 196`) thay vì `400` (`BUG-FR01-02`) |
| **TC43** | Kiểu dữ liệu | Sai kiểu mảng/object (`array`/`object`) | `{"name":["Nguyen"],"email":{"a":"b@c.com"},"password":["Password123!"]}` | `400` | Từ chối `400`, không lỗi `500`/type confusion | AI hiếm khi kiểm thử cấu trúc JSON lồng nhau (`array`/`object`) | **LỖI (FAIL)** — Trả HTTP `200` (`id: 197`) thay vì `400` (`BUG-FR01-02`) |
| **TC44** | Biên mật khẩu | Mật khẩu chứa khoảng trắng | `{"name":"Space Pwd","email":"space44@example.com","password":"Abcd 123!"}` | `400` | Từ chối mật khẩu chứa khoảng trắng | SRS không nhắc trực tiếp khoảng trắng nên AI bỏ sót | **LỖI (FAIL)** — Trả HTTP `200` (`id: 198`) thay vì `400` (`BUG-FR01-02`) |
| **TC45** | Trạng thái & Toàn vẹn | Đọc lại dữ liệu hồ sơ sau đăng ký (`register` → `login` → `users/me`) | B1: Register `"Trần Minh Đức"`; B2: Login; B3: `GET /api/users/me` | B1:`200`; B2:`200`; B3:`200` | `users/me` khớp đúng `name`, `email`, `role === "user"`, không lộ `password` | `TC32` gốc mới dừng ở login, chưa đối chiếu dữ liệu lưu qua `users/me` | **LỖI (FAIL)** — B1 `200` (`id:199`), lưu đúng `"Trần Minh Đức"`, nhưng B2 login & B3 `/api/users/me` đều **lộ `"password":"Password123!"` plaintext** (`BUG-FR01-01`) |
| **TC46** | Đồng thời (Concurrency) | Gửi 2 request đăng ký song song cùng một `email` | 2 request `POST /api/register` song song cùng `email: "race46@example.com"` | 1 cái `200`, 1 cái `409` | Đúng 1 request thành công (`200`), request còn lại `409`, không tạo trùng | AI sinh test tuần tự, bỏ sót lỗi tranh chấp `UNIQUE` khi chạy đồng thời | **LỖI (FAIL)** — Cả 2 request đều trả **`[200, 200]`** (`id: 201`) thay vì `[200, 409]`, tạo 2 tài khoản trùng email (`BUG-FR01-03`) |

---

## 4. Tóm tắt Kết quả Chạy Data-Driven 10 dòng CSV (`newman_fr01_datadriven.html`)

Chạy folder `10 - Data-Driven (CSV Runner)` với tệp [fr01_register_bva.csv](../postman/fr01_register_bva.csv) qua Newman:
- **Tổng số vòng lặp (Iterations):** `10` | **Tổng Assertions:** `40` | **Đạt:** `4/10` dòng (`34/40` assertions) | **Lỗi:** `6/10` dòng (`6/40` assertions) | **Thời gian chạy:** `1003ms` (trung bình `14ms/request`).

| Iteration | Case ID | Mô tả trường hợp biên | HTTP Mong đợi | HTTP Thực tế | Phản hồi thực tế | Kết quả | Bug liên quan |
| :---: | :---: | :--- | :---: | :---: | :--- | :---: | :--- |
| 1 | **DD01** | Biên dưới `name` = 1 ký tự (`"A"`) | `200` | `200` | `{"message":"User registered successfully","id":146}` | **ĐẠT (PASS)** | — |
| 2 | **DD02** | Biên dưới `password` = 8 ký tự (`Abcdef1!`) | `200` | `200` | `{"message":"User registered successfully","id":147}` | **ĐẠT (PASS)** | — |
| 3 | **DD03** | Biên dưới + 1 `password` = 9 ký tự (`Abcdefg1!`) | `200` | `200` | `{"message":"User registered successfully","id":148}` | **ĐẠT (PASS)** | — |
| 4 | **DD04** | Biên dài `password` = 64 ký tự | `200` | `200` | `{"message":"User registered successfully","id":149}` | **ĐẠT (PASS)** | — |
| 5 | **DD05** | Biên dưới - 1 `password` = 7 ký tự (`Abcde1!`) | `400` | `200` | `{"message":"User registered successfully","id":150}` | **LỖI (FAIL)** | `BUG-FR01-02` |
| 6 | **DD06** | Biên `password` rỗng 0 ký tự (`""`) | `400` | `200` | `{"message":"User registered successfully","id":151}` | **LỖI (FAIL)** | `BUG-FR01-02` |
| 7 | **DD07** | Biên `name` rỗng 0 ký tự (`""`) | `400` | `200` | `{"message":"User registered successfully","id":152}` | **LỖI (FAIL)** | `BUG-FR01-02` |
| 8 | **DD08** | Biên `name` toàn khoảng trắng (`"   "`) | `400` | `200` | `{"message":"User registered successfully","id":153}` | **LỖI (FAIL)** | `BUG-FR01-02` |
| 9 | **DD09** | `password` 8 ký tự thiếu ký tự đặc biệt (`Abcdef12`) | `400` | `200` | `{"message":"User registered successfully","id":154}` | **LỖI (FAIL)** | `BUG-FR01-02` |
| 10 | **DD10** | Email trùng tài khoản seed (`test@eshop.com`) | `409` | `200` | `{"message":"User registered successfully","id":155}` | **LỖI (FAIL)** | `BUG-FR01-03` |
