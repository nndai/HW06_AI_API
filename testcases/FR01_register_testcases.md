# API 1 — FR-01: Đăng ký tài khoản (`POST /api/register`)

> **Nguồn đặc tả:** `eshop-sut/README.md` (FR-01, SEC-01–SEC-07) và `eshop-sut/api_specification.md` (Mục 1.1).  
> **Endpoint:** `POST http://localhost:3000/api/register`  
> **Headers:** `Content-Type: application/json`, `X-Student-Id: {StudentID}`  
> **Trạng thái:** Bước 1 — Sinh test case bằng AI (chưa kiểm duyệt / chưa thực thi).

---

## 1. Phân tích Phân vùng Tương đương (EP) & Giá trị Biên (BVA)

### 1.1. Tham số `name` (Họ Tên)
| Phân vùng | Loại | Mô tả | Giá trị đại diện / Biên |
| :--- | :---: | :--- | :--- |
| **EP-N1** | Hợp lệ | Chuỗi ký tự hợp lệ (ASCII / Tiếng Việt có dấu, có khoảng trắng ở giữa) | `"Nguyen Van A"`, `"Nguyễn Văn Ánh"` |
| **EP-N2** | Hợp lệ (Biên dưới) | Chuỗi có đúng 1 ký tự không phải khoảng trắng | `"A"` |
| **EP-N3** | Không hợp lệ | Thiếu trường `name` trong JSON body | *(bỏ qua key `name`)* |
| **EP-N4** | Không hợp lệ (Biên 0) | Chuỗi rỗng `""` | `""` |
| **EP-N5** | Không hợp lệ | Chuỗi chỉ gồm khoảng trắng | `"   "` |
| **EP-N6** | Không hợp lệ | Giá trị `null` hoặc sai kiểu dữ liệu | `null`, `12345` |

### 1.2. Tham số `email`
| Phân vùng | Loại | Mô tả | Giá trị đại diện / Biên |
| :--- | :---: | :--- | :--- |
| **EP-E1** | Hợp lệ | Email đúng chuẩn `user@domain.com`, chưa tồn tại trong CSDL | `"newuser01@example.com"` |
| **EP-E2** | Hợp lệ | Email có dấu `.`, `+`, subdomain hợp lệ, chưa tồn tại | `"user.name+tag@sub.domain.vn"` |
| **EP-E3** | Không hợp lệ | Thiếu trường `email`, rỗng `""`, hoặc `null` | *(thiếu)*, `""`, `null` |
| **EP-E4** | Không hợp lệ | Sai định dạng: thiếu `@` | `"invalidemail.com"` |
| **EP-E5** | Không hợp lệ | Sai định dạng: thiếu phần local trước `@` | `"@domain.com"` |
| **EP-E6** | Không hợp lệ | Sai định dạng: thiếu domain sau `@` hoặc thiếu TLD | `"user@"`, `"user@domain"` |
| **EP-E7** | Không hợp lệ | Sai định dạng: chứa khoảng trắng hoặc nhiều ký tự `@` | `"user name@domain.com"`, `"user@@domain.com"` |
| **EP-E8** | Không hợp lệ | Trùng email đã có trong hệ thống (seed / vừa đăng ký / khác hoa-thường) | `"test@eshop.com"`, `"TEST@ESHOP.COM"` |

### 1.3. Tham số `password` (Mật khẩu mạnh)
Quy tắc FR-01: **độ dài ≥ 8**, có ít nhất **1 chữ hoa (`A–Z`)**, **1 chữ thường (`a–z`)**, **1 chữ số (`0–9`)**, và **1 ký tự đặc biệt trong tập `@ $ ! % * ? &`**.

| Phân vùng / Biên | Loại | Mô tả | Giá trị đại diện / Biên |
| :--- | :---: | :--- | :--- |
| **BVA-P0** | Không hợp lệ | Độ dài = 0 (chuỗi rỗng) hoặc thiếu trường / `null` | `""`, *(thiếu)*, `null` |
| **BVA-P1** | Không hợp lệ (Biên dưới - 1) | Độ dài = 7, đủ cả 4 nhóm ký tự | `"Abcde1!"` (7 ký tự) |
| **BVA-P2** | Hợp lệ (Đúng biên dưới) | Độ dài = 8, đủ cả 4 nhóm ký tự | `"Abcdef1!"` (8 ký tự) |
| **BVA-P3** | Hợp lệ (Biên dưới + 1) | Độ dài = 9, đủ cả 4 nhóm ký tự | `"Abcdefg1!"` (9 ký tự) |
| **BVA-P4** | Hợp lệ (Dài) | Độ dài lớn (64 ký tự), đủ cả 4 nhóm ký tự | `"Aa1!"` + 60 ký tự chữ thường |
| **EP-P1** | Hợp lệ | Chứa các ký tự đặc biệt thuộc tập `@ $ ! % * ? &` | `"Valid1@2$3%4"` |
| **EP-P2** | Không hợp lệ | Độ dài ≥ 8 nhưng thiếu chữ hoa | `"abcdef1!"` |
| **EP-P3** | Không hợp lệ | Độ dài ≥ 8 nhưng thiếu chữ thường | `"ABCDEF1!"` |
| **EP-P4** | Không hợp lệ | Độ dài ≥ 8 nhưng thiếu chữ số | `"Abcdefg!"` |
| **EP-P5** | Không hợp lệ | Độ dài ≥ 8 nhưng thiếu ký tự đặc biệt | `"Abcdef12"` |
| **EP-P6** | Không hợp lệ | Độ dài ≥ 8 nhưng dùng ký tự đặc biệt **ngoài** tập `@ $ ! % * ? &` | `"Abcdef1#"` |

> **Lưu ý đối chiếu SRS vs API Spec (để lưu ý ở bước Audit):** SRS (FR-01) nêu yêu cầu có trường **Xác nhận mật khẩu**, nhưng `api_specification.md` (Mục 1.1) chỉ liệt kê 3 trường `name`, `email`, `password` trong JSON request body.

---

## 2. Bộ 36 Test Case cho `POST /api/register` (Bước 1 — AI Generated)

| ID | Nhóm | Tên Test Case | Input Body (tóm tắt) | HTTP Mong đợi | Kết quả mong đợi & Kiểm tra (Assertions) | Tham chiếu |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **TC01** | Hợp lệ | Đăng ký tài khoản hợp lệ chuẩn | `name`: `"Nguyen Van A"`, `email`: `"valid01@example.com"`, `password`: `"Password123!"` | `200` | Trả về JSON có `message = "User registered successfully"` và `id` là số nguyên dương | FR-01, EP-N1/E1/P1 |
| **TC02** | Hợp lệ | Đăng ký với tên tiếng Việt có dấu | `name`: `"Nguyễn Văn Ánh"`, `email`: `"valid02@example.com"`, `password`: `"Password123!"` | `200` | Đăng ký thành công, bảo toàn chuỗi Unicode tiếng Việt | FR-01, EP-N1 |
| **TC03** | Hợp lệ | Đăng ký với tên biên dưới 1 ký tự | `name`: `"A"`, `email`: `"valid03@example.com"`, `password`: `"Password123!"` | `200` | Đăng ký thành công, trả về `id` hợp lệ | FR-01, EP-N2 |
| **TC04** | Hợp lệ | Đăng ký với email có dấu `.`, `+`, subdomain | `name`: `"Tran Thi B"`, `email`: `"user.name+04@sub.domain.vn"`, `password`: `"Password123!"` | `200` | Đăng ký thành công, trả về `message` và `id` | FR-01, EP-E2 |
| **TC05** | Hợp lệ | Mật khẩu đúng biên dưới 8 ký tự | `name`: `"Le Van C"`, `email`: `"valid05@example.com"`, `password`: `"Abcdef1!"` | `200` | Đăng ký thành công (độ dài = 8, đủ 4 nhóm ký tự) | FR-01, BVA-P2 |
| **TC06** | Hợp lệ | Mật khẩu dùng các ký tự đặc biệt hợp lệ (`@ $ % * ? &`) | `name`: `"Pham Van D"`, `email`: `"valid06@example.com"`, `password`: `"Pass1@2$3%4?"` | `200` | Đăng ký thành công | FR-01, EP-P1 |
| **TC07** | Thiếu trường | Thiếu trường `name` | `email`: `"miss07@example.com"`, `password`: `"Password123!"` | `400` | Từ chối đăng ký, trả JSON thông báo thiếu trường bắt buộc | FR-01, EP-N3 |
| **TC08** | Thiếu trường | Thiếu trường `email` | `name`: `"Nguyen Van A"`, `password`: `"Password123!"` | `400` | Từ chối đăng ký, trả JSON thông báo thiếu email | FR-01, EP-E3 |
| **TC09** | Thiếu trường | Thiếu trường `password` | `name`: `"Nguyen Van A"`, `email`: `"miss09@example.com"` | `400` | Từ chối đăng ký, trả JSON thông báo thiếu mật khẩu | FR-01, BVA-P0 |
| **TC10** | Thiếu trường | Body JSON rỗng `{}` | `{}` | `400` | Từ chối đăng ký, không lỗi 500 | FR-01 |
| **TC11** | Thiếu trường | `name` là chuỗi rỗng `""` | `name`: `""`, `email`: `"miss11@example.com"`, `password`: `"Password123!"` | `400` | Từ chối đăng ký, thông báo Họ Tên không được rỗng | FR-01, EP-N4 |
| **TC12** | Thiếu trường | `name` chỉ chứa khoảng trắng | `name`: `"   "`, `email`: `"miss12@example.com"`, `password`: `"Password123!"` | `400` | Từ chối đăng ký, không chấp nhận tên toàn khoảng trắng | FR-01, EP-N5 |
| **TC13** | Thiếu trường | Các trường có giá trị `null` | `name`: `null`, `email`: `null`, `password`: `null` | `400` | Từ chối đăng ký, không crash/500 | FR-01, EP-N6 |
| **TC14** | Sai định dạng | Email không có ký tự `@` | `name`: `"User 14"`, `email`: `"invalidemail.com"`, `password`: `"Password123!"` | `400` | Từ chối đăng ký, báo lỗi định dạng email | FR-01, EP-E4 |
| **TC15** | Sai định dạng | Email thiếu phần local trước `@` | `name`: `"User 15"`, `email`: `"@domain.com"`, `password`: `"Password123!"` | `400` | Từ chối đăng ký, báo lỗi định dạng email | FR-01, EP-E5 |
| **TC16** | Sai định dạng | Email thiếu domain sau `@` | `name`: `"User 16"`, `email`: `"user16@"`, `password`: `"Password123!"` | `400` | Từ chối đăng ký, báo lỗi định dạng email | FR-01, EP-E6 |
| **TC17** | Sai định dạng | Email thiếu TLD (không có dấu chấm ở domain) | `name`: `"User 17"`, `email`: `"user17@domain"`, `password`: `"Password123!"` | `400` | Từ chối đăng ký, báo lỗi định dạng email | FR-01, EP-E6 |
| **TC18** | Sai định dạng | Email chứa khoảng trắng | `name`: `"User 18"`, `email`: `"user 18@domain.com"`, `password`: `"Password123!"` | `400` | Từ chối đăng ký, báo lỗi định dạng email | FR-01, EP-E7 |
| **TC19** | Sai định dạng | Email chứa hai ký tự `@` | `name`: `"User 19"`, `email`: `"user19@@domain.com"`, `password`: `"Password123!"` | `400` | Từ chối đăng ký, báo lỗi định dạng email | FR-01, EP-E7 |
| **TC20** | Biên mật khẩu | Mật khẩu rỗng `""` (độ dài = 0) | `name`: `"User 20"`, `email`: `"pwd20@example.com"`, `password`: `""` | `400` | Từ chối đăng ký, báo lỗi mật khẩu không hợp lệ | FR-01, BVA-P0 |
| **TC21** | Biên mật khẩu | Mật khẩu 7 ký tự (biên dưới - 1, đủ 4 nhóm) | `name`: `"User 21"`, `email`: `"pwd21@example.com"`, `password`: `"Abcde1!"` | `400` | Từ chối đăng ký vì độ dài < 8 ký tự | FR-01, BVA-P1 |
| **TC22** | Biên mật khẩu | Mật khẩu 9 ký tự (biên dưới + 1, đủ 4 nhóm) | `name`: `"User 22"`, `email`: `"pwd22@example.com"`, `password`: `"Abcdefg1!"` | `200` | Đăng ký thành công | FR-01, BVA-P3 |
| **TC23** | Biên mật khẩu | Mật khẩu dài 64 ký tự đủ 4 nhóm | `name`: `"User 23"`, `email`: `"pwd23@example.com"`, `password`: `"Aa1!" + "a"*60` | `200` | Đăng ký thành công, không lỗi server | FR-01, BVA-P4 |
| **TC24** | Biên mật khẩu | Mật khẩu ≥ 8 ký tự nhưng thiếu chữ hoa | `name`: `"User 24"`, `email`: `"pwd24@example.com"`, `password`: `"abcdef1!"` | `400` | Từ chối đăng ký, yêu cầu ít nhất 1 chữ hoa | FR-01, EP-P2 |
| **TC25** | Biên mật khẩu | Mật khẩu ≥ 8 ký tự nhưng thiếu chữ thường | `name`: `"User 25"`, `email`: `"pwd25@example.com"`, `password`: `"ABCDEF1!"` | `400` | Từ chối đăng ký, yêu cầu ít nhất 1 chữ thường | FR-01, EP-P3 |
| **TC26** | Biên mật khẩu | Mật khẩu ≥ 8 ký tự nhưng thiếu chữ số | `name`: `"User 26"`, `email`: `"pwd26@example.com"`, `password`: `"Abcdefg!"` | `400` | Từ chối đăng ký, yêu cầu ít nhất 1 chữ số | FR-01, EP-P4 |
| **TC27** | Biên mật khẩu | Mật khẩu ≥ 8 ký tự nhưng thiếu ký tự đặc biệt | `name`: `"User 27"`, `email`: `"pwd27@example.com"`, `password`: `"Abcdef12"` | `400` | Từ chối đăng ký, yêu cầu ít nhất 1 ký tự đặc biệt | FR-01, EP-P5 |
| **TC28** | Biên mật khẩu | Mật khẩu dùng ký tự đặc biệt ngoài tập `@$!%*?&` | `name`: `"User 28"`, `email`: `"pwd28@example.com"`, `password`: `"Abcdef1#"` | `400` | Từ chối đăng ký vì `#` không thuộc tập `@$!%*?&` trong SRS | FR-01, EP-P6 |
| **TC29** | Trùng email | Đăng ký trùng email seed `test@eshop.com` | `name`: `"Dup Seed"`, `email`: `"test@eshop.com"`, `password`: `"Password123!"` | `400` / `409` | Từ chối đăng ký, báo email đã tồn tại | FR-01, EP-E8 |
| **TC30** | Trùng email | Đăng ký lặp lại email vừa tạo thành công | Gọi 2 lần cùng `email`: `"dup30@example.com"`, `password`: `"Password123!"` | Lần 1: `200`; Lần 2: `400`/`409` | Lần 1 thành công; lần 2 bị từ chối vì email đã tồn tại | FR-01, EP-E8 |
| **TC31** | Trùng email | Đăng ký trùng email khác chữ hoa/thường | `name`: `"Dup Case"`, `email`: `"TEST@ESHOP.COM"`, `password`: `"Password123!"` | `400` / `409` | Từ chối đăng ký (email phải duy nhất không phân biệt hoa/thường) | FR-01, EP-E8 |
| **TC32** | Trạng thái sau đăng ký | Đăng nhập ngay sau khi đăng ký thành công | Bước 1: `POST /api/register` (`state32@example.com` / `Password123!`); Bước 2: `POST /api/login` với cùng thông tin | B1: `200`; B2: `200` | Đăng nhập thành công, trả JWT `token`, `user.email == "state32@example.com"`, `user.role == "user"` | FR-01, FR-02 |
| **TC33** | Trạng thái & Bảo mật | Chống leo thang đặc quyền qua trường `role` thừa | `name`: `"Role Test"`, `email`: `"role33@example.com"`, `password`: `"Password123!"`, `role`: `"admin"` | `200` (role=`user`) hoặc `400` | Nếu tạo thành công, đăng nhập kiểm tra `user.role` bắt buộc là `"user"`, không được là `"admin"` | SEC-03, SEC-06 |
| **TC34** | Bảo mật | SQL Injection trong trường `email` | `name`: `"SQLi"`, `email`: `"' OR '1'='1' --@test.com"`, `password`: `"Password123!"` | `400` | Từ chối đầu vào không hợp lệ, không trả `500` hay lộ lỗi SQLite | SEC-05 |
| **TC35** | Schema JSON | Kiểm tra lược đồ JSON phản hồi thành công (`200 OK`) | `name`: `"Schema Ok"`, `email`: `"schema35@example.com"`, `password`: `"Password123!"` | `200` | Header `Content-Type` chứa `application/json`; body chỉ gồm `message` (string = `"User registered successfully"`) và `id` (integer > 0); **không chứa** `password` | API Spec 1.1, SEC-01 |
| **TC36** | Schema JSON | Kiểm tra lược đồ JSON phản hồi lỗi (`400`/`409`) | `name`: `"Schema Err"`, `email`: `"invalid-email"`, `password`: `"123"` | `400` | Header `Content-Type` chứa `application/json`; body là JSON object chứa `error` hoặc `message` (string không rỗng); không trả HTML/stack trace | API Spec 1.1 |
