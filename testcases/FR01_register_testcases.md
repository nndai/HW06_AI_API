# API 1 — FR-01: Đăng ký tài khoản (`POST /api/register`)

> **Nguồn đặc tả:** `eshop-sut/README.md` (FR-01, SEC-01–SEC-07) và `eshop-sut/api_specification.md` (Mục 1.1).  
> **Endpoint:** `POST http://localhost:3000/api/register`  
> **Headers:** `Content-Type: application/json`, `X-Student-Id: {StudentID}`  
> **Trạng thái:** Đã hoàn tất Bước 1 (Generate: 36 TC), Bước 2 (Audit & Chỉnh sửa: 36 TC), Bước 3 (Extend: +10 TC → **Tổng 46 TC chốt**). Chờ Bước 4 (Thực thi trên Postman + Newman).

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

## 3. Bảng 46 Test Case Chốt cho `POST /api/register` (36 TC đã sửa + 10 TC Mở rộng)

> **Lưu ý:** Cột **Kết quả thực tế** được để trống, chờ chạy thật trên Postman/Newman ở Bước 4.

### 3.1. 36 Test Case gốc sau khi kiểm duyệt & chỉnh sửa (`TC01`–`TC36`)

| ID | Nhóm | Tên Test Case | Input Body / Bước thực hiện | HTTP Mong đợi | Kết quả mong đợi & Assertions | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **TC01** | Hợp lệ | Đăng ký tài khoản hợp lệ chuẩn | `{"name":"Nguyen Van A","email":"valid01@example.com","password":"Password123!"}` | `200` | `message === "User registered successfully"`, `id` là số nguyên dương | |
| **TC02** | Hợp lệ | Đăng ký với tên tiếng Việt có dấu | `{"name":"Nguyễn Văn Ánh","email":"valid02@example.com","password":"Password123!"}` | `200` | Đăng ký thành công, bảo toàn Unicode tiếng Việt | |
| **TC03** | Hợp lệ | Tên biên dưới 1 ký tự *(giả định ≥ 1 ký tự)* | `{"name":"A","email":"valid03@example.com","password":"Password123!"}` | `200` | Đăng ký thành công, trả về `id` nguyên dương | |
| **TC04** | Hợp lệ | Email có dấu `.`, `+`, subdomain | `{"name":"Tran Thi B","email":"user.name+04@sub.domain.vn","password":"Password123!"}` | `200` | Đăng ký thành công | |
| **TC05** | Hợp lệ | Mật khẩu đúng biên dưới 8 ký tự | `{"name":"Le Van C","email":"valid05@example.com","password":"Abcdef1!"}` | `200` | Đăng ký thành công (độ dài = 8, đủ 4 nhóm ký tự) | |
| **TC06** | Hợp lệ | Mật khẩu dùng các ký tự `@ $ % * ? &` | `{"name":"Pham Van D","email":"valid06@example.com","password":"Pass1@2$3%4?"}` | `200` | Đăng ký thành công | |
| **TC07** | Thiếu trường | Thiếu trường `name` | `{"email":"miss07@example.com","password":"Password123!"}` | `400` | Từ chối đăng ký, trả JSON báo thiếu `name` | |
| **TC08** | Thiếu trường | Thiếu trường `email` | `{"name":"Nguyen Van A","password":"Password123!"}` | `400` | Từ chối đăng ký, trả JSON báo thiếu `email` | |
| **TC09** | Thiếu trường | Thiếu trường `password` | `{"name":"Nguyen Van A","email":"miss09@example.com"}` | `400` | Từ chối đăng ký, trả JSON báo thiếu `password` | |
| **TC10** | Thiếu trường | Body JSON rỗng `{}` | `{}` | `400` | Từ chối đăng ký, không lỗi `500` | |
| **TC11** | Rỗng / Null | `name` là chuỗi rỗng `""` | `{"name":"","email":"empty11@example.com","password":"Password123!"}` | `400` | Từ chối đăng ký, không chấp nhận `name` rỗng | |
| **TC12** | Rỗng / Null | `name` chỉ chứa khoảng trắng | `{"name":"   ","email":"empty12@example.com","password":"Password123!"}` | `400` | Từ chối đăng ký, không chấp nhận `name` toàn khoảng trắng | |
| **TC13** | Rỗng / Null | Các trường mang giá trị `null` | `{"name":null,"email":null,"password":null}` | `400` | Từ chối đăng ký, không crash/`500` | |
| **TC14** | Sai định dạng email | Email không có ký tự `@` | `{"name":"User 14","email":"invalidemail.com","password":"Password123!"}` | `400` | Từ chối, báo sai định dạng email | |
| **TC15** | Sai định dạng email | Email thiếu phần local trước `@` | `{"name":"User 15","email":"@domain.com","password":"Password123!"}` | `400` | Từ chối, báo sai định dạng email | |
| **TC16** | Sai định dạng email | Email thiếu domain sau `@` | `{"name":"User 16","email":"user16@","password":"Password123!"}` | `400` | Từ chối, báo sai định dạng email | |
| **TC17** | Sai định dạng email | Email thiếu TLD | `{"name":"User 17","email":"user17@domain","password":"Password123!"}` | `400` | Từ chối, báo sai định dạng email | |
| **TC18** | Sai định dạng email | Email chứa khoảng trắng | `{"name":"User 18","email":"user 18@domain.com","password":"Password123!"}` | `400` | Từ chối, báo sai định dạng email | |
| **TC19** | Sai định dạng email | Email chứa hai ký tự `@` | `{"name":"User 19","email":"user19@@domain.com","password":"Password123!"}` | `400` | Từ chối, báo sai định dạng email | |
| **TC20** | Biên mật khẩu | Mật khẩu rỗng `""` (độ dài = 0) | `{"name":"User 20","email":"pwd20@example.com","password":""}` | `400` | Từ chối, báo lỗi mật khẩu | |
| **TC21** | Biên mật khẩu | Mật khẩu 7 ký tự (biên dưới - 1) | `{"name":"User 21","email":"pwd21@example.com","password":"Abcde1!"}` | `400` | Từ chối vì độ dài < 8 | |
| **TC22** | Biên mật khẩu | Mật khẩu 9 ký tự (biên dưới + 1) | `{"name":"User 22","email":"pwd22@example.com","password":"Abcdefg1!"}` | `200` | Đăng ký thành công | |
| **TC23** | Biên mật khẩu | Mật khẩu dài 64 ký tự *(giả định hỗ trợ ≥ 64)* | `{"name":"User 23","email":"pwd23@example.com","password":"Aa1!" + "a"*60}` | `200` | Đăng ký thành công, không lỗi server | |
| **TC24** | Biên mật khẩu | Thiếu chữ hoa (≥ 8 ký tự) | `{"name":"User 24","email":"pwd24@example.com","password":"abcdef1!"}` | `400` | Từ chối, yêu cầu ít nhất 1 chữ hoa | |
| **TC25** | Biên mật khẩu | Thiếu chữ thường (≥ 8 ký tự) | `{"name":"User 25","email":"pwd25@example.com","password":"ABCDEF1!"}` | `400` | Từ chối, yêu cầu ít nhất 1 chữ thường | |
| **TC26** | Biên mật khẩu | Thiếu chữ số (≥ 8 ký tự) | `{"name":"User 26","email":"pwd26@example.com","password":"Abcdefg!"}` | `400` | Từ chối, yêu cầu ít nhất 1 chữ số | |
| **TC27** | Biên mật khẩu | Thiếu ký tự đặc biệt (≥ 8 ký tự) | `{"name":"User 27","email":"pwd27@example.com","password":"Abcdef12"}` | `400` | Từ chối, yêu cầu ít nhất 1 ký tự đặc biệt | |
| **TC28** | Biên mật khẩu | Ký tự đặc biệt ngoài `@$!%*?&` (`#`) | `{"name":"User 28","email":"pwd28@example.com","password":"Abcdef1#"}` | `400` | Từ chối vì `#` không thuộc tập `@$!%*?&` trong SRS | |
| **TC29** | Trùng email | Trùng email seed `test@eshop.com` | `{"name":"Dup Seed","email":"test@eshop.com","password":"Password123!"}` | `409` | Từ chối với mã `409 Conflict`, báo email đã tồn tại | |
| **TC30** | Trùng email | Đăng ký lặp lại email vừa tạo | Gọi 2 lần cùng `email`: `"dup30@example.com"` | L1: `200`; L2: `409` | Lần 1 tạo thành công (`200`); lần 2 từ chối (`409 Conflict`) | |
| **TC31** | Trùng email | Trùng email khác chữ hoa/thường | `{"name":"Dup Case","email":"TEST@ESHOP.COM","password":"Password123!"}` | `409` | Từ chối với mã `409 Conflict` (email duy nhất không phân biệt hoa/thường) | |
| **TC32** | Trạng thái | Đăng nhập ngay sau khi đăng ký | B1: `POST /api/register` (`state32@example.com`); B2: `POST /api/login` cùng thông tin | B1: `200`; B2: `200` | Login thành công, trả JWT `token`, `user.role === "user"` | |
| **TC33** | Trạng thái & Bảo mật | Truyền thừa `"role": "admin"` (Mass Assignment) | `{"name":"Role Test","email":"role33@example.com","password":"Password123!","role":"admin"}` → login kiểm tra | `200` | Tạo tài khoản thành công nhưng bỏ qua `role` thừa; kiểm tra sau login `user.role === "user"` (không phải `"admin"`) | |
| **TC34** | Bảo mật | SQL Injection trên trường `email` (tách khỏi lỗi khoảng trắng) | `{"name":"SQLi Email","email":"sqli'OR'1'='1@test.com","password":"Password123!"}` | `400` | Từ chối hoặc xử lý an toàn bằng parameterized query (SEC-05), tuyệt đối không lỗi `500` hay lộ thông báo lỗi SQLite | |
| **TC35** | Schema JSON | Kiểm tra schema JSON phản hồi thành công (`200 OK`) | `{"name":"Schema Ok","email":"schema35@example.com","password":"Password123!"}` | `200` | `Content-Type` chứa `application/json`; chỉ có `message` (string = `"User registered successfully"`) và `id` (integer > 0); không chứa `password` | |
| **TC36** | Schema JSON | Kiểm tra schema JSON phản hồi lỗi (`400`) | `{"name":"Schema Err","email":"invalid-email","password":"Password123!"}` | `400` | `Content-Type` chứa `application/json`; JSON object có `error` hoặc `message` (string không rỗng); không trả HTML/stack trace | |

---

### 3.2. Bước 3 — 10 Test Case Mở rộng do Sinh viên bổ sung (`TC37`–`TC46`)

| ID | Nhóm | Tên Test Case | Input / Kịch bản thực hiện | HTTP Mong đợi | Kết quả mong đợi & Assertions | Lý do AI bỏ sót | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **TC37** | Bảo mật (`SEC-01`) | Kiểm tra mật khẩu không bị lưu plaintext qua đăng nhập & xem hồ sơ | B1: Đăng ký `sec37@example.com` / `Password123!`; B2: Đăng nhập đúng mật khẩu & thử sai hoa/thường (`password123!`); B3: Gọi `GET /api/users/me` với JWT | B1: `200`; B2 đúng: `200`, sai: `401`; B3: `200` | Đăng nhập phân biệt hoa/thường đúng; response `GET /api/users/me` và `POST /api/login` **không** lộ `password` dạng plaintext; (đối chiếu thêm CSDL `users.password` phải là chuỗi hash, không phải `"Password123!"`) | AI thường chỉ test đơn lẻ 1 request `POST /api/register` mà không xâu chuỗi kiểm chứng hành vi lưu trữ mật khẩu (SEC-01) qua các endpoint liên quan như login & profile. | |
| **TC38** | Bảo mật (`SEC-05`) | SQL Injection trong trường `name` | `{"name":"Nguyen'; DROP TABLE users; --","email":"sqli38@example.com","password":"Password123!"}` → sau đó gọi `GET /api/products` hoặc đăng nhập `test@eshop.com` | `200` hoặc `400` (không `500`) | Không thực thi câu lệnh SQL (`users` vẫn nguyên vẹn, không `500`, không lộ SQLite error) | AI đặt payload SQLi vào `email` (`TC34`) vốn dễ bị chặn bởi regex email, bỏ sót trường `name` là trường chuỗi tự do đi thẳng vào câu truy vấn `INSERT`. | |
| **TC39** | Bảo mật (`SEC-04`) | Stored XSS payload trong trường `name` | `{"name":"<script>alert('xss')</script>","email":"xss39@example.com","password":"Password123!"}` → login & gọi `GET /api/users/me` | `400` hoặc `200` (đã sanitize/escape) | Backend từ chối hoặc lưu/trả dữ liệu đã sanitize/escape an toàn, không trả `Content-Type: text/html` | AI tập trung vào validate định dạng cơ bản của `FR-01` và quên liên kết yêu cầu bảo mật `SEC-04` (chống XSS) cho dữ liệu người dùng nhập vào `name`. | |
| **TC40** | Protocol / Header | Thiếu header `Content-Type: application/json` (gửi `text/plain`) | Gửi cùng body hợp lệ nhưng header `Content-Type: text/plain` (hoặc bỏ `Content-Type`) | `400` / `415` | Từ chối rõ ràng bằng JSON lỗi, không crash `500` do `req.body` bị `undefined` | AI mặc định mọi request Postman đều có `Content-Type: application/json` chuẩn, nên bỏ sót lỗi xử lý tầng HTTP/middleware Express. | |
| **TC41** | Protocol / Payload | Body JSON lỗi cú pháp (Malformed JSON) | Gửi raw body `{"name":"Broken","email":"broken@example.com",` với `Content-Type: application/json` | `400` | Trả về `400 Bad Request` dạng JSON, không trả HTML stack trace của `express.json()` | AI sinh test case ở mức giá trị trường dữ liệu (field-level), ít khi kiểm thử lỗi parse ở mức cấu trúc payload JSON. | |
| **TC42** | Kiểu dữ liệu | Sai kiểu dữ liệu: truyền kiểu số (`number`) cho `name`, `email`, `password` | `{"name":12345,"email":67890,"password":12345678}` | `400` | Từ chối `400` do sai kiểu `string`, không gây `TypeError` / `500` khi server gọi hàm chuỗi | AI chỉ sinh các chuỗi không hợp lệ (`string`) theo bảng EP/BVA và bỏ qua việc JSON cho phép truyền trực tiếp kiểu `number`. | |
| **TC43** | Kiểu dữ liệu | Sai kiểu dữ liệu: truyền mảng/object (`array`/`object`) | `{"name":["Nguyen"],"email":{"a":"b@c.com"},"password":["Password123!"]}` | `400` | Từ chối `400`, không gây lỗi `500` hay type confusion khi bind tham số SQLite | Tương tự `TC42`, AI hiếm khi chủ động kiểm thử cấu trúc JSON lồng nhau (`array`/`object`) để phát hiện lỗi thiếu kiểm tra `typeof === 'string'`. | |
| **TC44** | Biên mật khẩu | Mật khẩu chứa khoảng trắng | `{"name":"Space Pwd","email":"space44@example.com","password":"Abcd 123!"}` | `400` | Từ chối mật khẩu chứa khoảng trắng (hoặc nếu chấp nhận thì không được tự ý trim làm sai lệch khi đăng nhập) | Đặc tả `FR-01` chỉ liệt kê 4 nhóm ký tự bắt buộc mà không nhắc tới khoảng trắng, nên AI thường không nghĩ tới edge case này. | |
| **TC45** | Trạng thái & Toàn vẹn dữ liệu | Đọc lại dữ liệu hồ sơ sau đăng ký (`register` → `login` → `users/me`) | B1: Đăng ký `{"name":"Trần Minh Đức","email":"read45@example.com","password":"Password123!"}`; B2: Login; B3: `GET /api/users/me` | B1: `200`; B2: `200`; B3: `200` | `users/me` trả về đúng `name === "Trần Minh Đức"`, `email === "read45@example.com"`, `role === "user"`, không có trường `password` | `TC32` gốc của AI mới dừng ở `POST /api/login` mà chưa gọi `GET /api/users/me` để xác minh dữ liệu lưu trữ bền vững và đúng toàn bộ trường hồ sơ. | |
| **TC46** | Đồng thời (Concurrency) | Gửi 2 request đăng ký song song cùng một `email` | Gửi đồng thời 2 request `POST /api/register` giống hệt nhau với `email: "race46@example.com"` | 1 cái `200`, 1 cái `409` | Đúng **1** request tạo tài khoản thành công (`200`), request còn lại bị chặn (`409 Conflict`), không tạo 2 bản ghi trùng và không lỗi `500` (`SQLITE_CONSTRAINT` chưa xử lý) | AI sinh test theo mô hình tuần tự (sequential request-response), gần như luôn bỏ sót lỗi race condition / xử lý ràng buộc `UNIQUE` khi có truy cập đồng thời. | |
