# Báo cáo Lỗi (Bug Report) — HW06 API Testing

> Tổng hợp tất cả các lỗi thực sự phát hiện trong quá trình kiểm thử 3 API (`FR-01`, `FR-09`, `FR-15`) trên EShop SUT (`http://localhost:3000`), bao gồm cả các lỗi AI bỏ sót. Mỗi bug được gom theo **nguyên nhân gốc (root cause)** để lập GitHub Issue kèm ảnh chụp màn hình.

## Bảng tổng hợp Bug

| Bug ID | API / FR | Tiêu đề lỗi (Nguyên nhân gốc) | Mức độ (Severity) | Test Case kích hoạt | Nguồn phát hiện | GitHub Issue |
| :--- | :--- | :--- | :---: | :--- | :---: | :---: |
| **BUG-FR01-01** | API 1 (`FR-01`, `SEC-01`) | Mật khẩu được lưu dạng plaintext và rò rỉ trực tiếp trong phản hồi `/api/login` và `/api/users/me` | **Critical** | `TC32`, `TC33`, `TC37`, `TC45` | **Tự mở rộng** (lộ qua chuỗi login/profile) | *(Cập nhật link & ảnh Issue)* |
| **BUG-FR01-02** | API 1 (`FR-01`) | Endpoint `POST /api/register` hoàn toàn thiếu validation đầu vào (thiếu trường, rỗng/null, sai định dạng email, mật khẩu yếu, sai kiểu dữ liệu) | **High** | `TC07`–`TC21`, `TC24`–`TC28`, `TC34`, `TC36`, `TC42`–`TC44`, `DD05`–`DD09` | AI + Tự mở rộng + Data-Driven CSV | *(Cập nhật link & ảnh Issue)* |
| **BUG-FR01-03** | API 1 (`FR-01`) | Không kiểm tra trùng lặp Email và thiếu ràng buộc `UNIQUE` (chấp nhận đăng ký trùng email seed, trùng tuần tự, khác hoa/thường và gửi song song) | **High** | `TC29`–`TC31`, `TC46`, `DD10` | AI + Tự mở rộng (`TC46`) + CSV (`DD10`) | *(Cập nhật link & ảnh Issue)* |
| **BUG-FR01-04** | API 1 (`FR-01`, `SEC-04`) | Chấp nhận và lưu trữ nguyên văn payload Stored XSS (`<script>`) trong trường `name` mà không lọc/sanitize | **High** | `TC39` | **Tự mở rộng** | *(Cập nhật link & ảnh Issue)* |
| **BUG-FR01-05** | API 1 (`FR-01`) | Thiếu xử lý lỗi HTTP `Content-Type` và Malformed JSON gây `500 Internal Server Error` và lộ HTML stack trace | **Medium** | `TC40`, `TC41` | **Tự mở rộng** | *(Cập nhật link & ảnh Issue)* |

---

## Phần 1 — Chi tiết Bug của API 1 (`FR-01`: `POST /api/register`)

### BUG-FR01-01: Lưu mật khẩu dạng plaintext và rò rỉ trực tiếp trong phản hồi API
- **Mức độ (Severity):** Critical (Bảo mật — vi phạm trực tiếp `SEC-01`)
- **Endpoint liên quan:** `POST /api/register` (lưu trữ), `POST /api/login`, `GET /api/users/me` (rò rỉ)
- **Test Case phát hiện:** `TC37`, `TC45` (mở rộng), đồng thời làm fail bước xác minh của `TC32`, `TC33`.
- **Bước tái hiện:**
  1. Gửi `POST /api/register` với `{"name":"Sec User 37","email":"sec37@example.com","password":"Password123!"}` → `200 OK` (`id: 193`).
  2. Gửi `POST /api/login` với email/mật khẩu vừa tạo để lấy JWT `token`.
  3. Gửi `GET /api/users/me` kèm header `Authorization: Bearer <token>`.
- **Kết quả thực tế:**
  - Cả `POST /api/login` và `GET /api/users/me` đều trả thẳng mật khẩu dạng rõ trong JSON:
    ```json
    {"id":193,"name":"Sec User 37","email":"sec37_126791@example.com","password":"Password123!","role":"user",...}
    ```
  - Chứng tỏ `POST /api/register` đã lưu mật khẩu dưới dạng plaintext vào bảng `users` mà không băm (hash), và các API trả thông tin user không loại bỏ cột `password`.
- **Kết quả mong đợi (theo SRS `SEC-01`):**
  - Mật khẩu bắt buộc phải được băm an toàn (`bcrypt` / `argon2`) trước khi lưu vào SQLite.
  - Tuyệt đối không trả trường `password` (kể cả dạng hash) trong bất kỳ response JSON nào của `/api/login` hay `/api/users/me`.
- **Hướng khắc phục đề xuất:** Băm mật khẩu bằng `bcrypt.hash()` trong `POST /api/register`, đối chiếu bằng `bcrypt.compare()` trong `POST /api/login`, và chỉ `SELECT` các cột công khai (bỏ `password`) khi trả về client.
- **Bằng chứng:** Báo cáo [newman_fr01_full.html](./reports/newman_fr01_full.html) (`TC37c`, `TC37d`, `TC45b`, `TC45c`). *(Đính kèm ảnh chụp GitHub Issue sau khi tạo.)*

---

### BUG-FR01-02: Thiếu hoàn toàn kiểm tra hợp lệ đầu vào (Input Validation) trên `POST /api/register`
- **Mức độ (Severity):** High (Nghiệp vụ — vi phạm `FR-01`)
- **Endpoint liên quan:** `POST /api/register`
- **Test Case phát hiện:** `TC07`–`TC21`, `TC24`–`TC28`, `TC34`, `TC36`, `TC42`–`TC44`, và `DD05`–`DD09` (25 TC trong full suite + 5 dòng CSV).
- **Bước tái hiện:** Gửi `POST /api/register` với bất kỳ payload không hợp lệ nào sau đây:
  - Thiếu trường bắt buộc hoặc body rỗng `{}` (`TC07`–`TC10`).
  - `name` rỗng `""`, toàn khoảng trắng `"   "`, hoặc các trường `null` (`TC11`–`TC13`, `DD07`–`DD08`).
  - Email sai định dạng (`invalidemail.com`, `@domain.com`, `user16@`, `user17@domain`, `user 18@domain.com`, `user19@@domain.com`, `sqli'OR'1'='1@test.com`) (`TC14`–`TC19`, `TC34`, `TC36`).
  - Mật khẩu rỗng, < 8 ký tự (`Abcde1!`), thiếu chữ hoa/thường/số/ký tự đặc biệt, ký tự đặc biệt ngoài `@$!%*?&` (`#`), hoặc chứa khoảng trắng (`TC20`–`TC21`, `TC24`–`TC28`, `TC44`, `DD05`–`DD06`, `DD09`).
  - Sai kiểu dữ liệu `number` (`12345`) hoặc `array`/`object` (`["Nguyen"]`) (`TC42`–`TC43`).
- **Kết quả thực tế:** Tất cả đều trả về **HTTP `200 OK`** kèm `{"message":"User registered successfully","id":...}` và chèn dữ liệu rác vào CSDL.
- **Kết quả mong đợi (theo SRS `FR-01`):** Trả về **HTTP `400 Bad Request`** kèm JSON thông báo lỗi rõ ràng, không tạo bản ghi mới trong CSDL.
- **Hướng khắc phục đề xuất:** Bổ sung tầng validation schema (ví dụ `Joi`/`Zod` hoặc kiểm tra kiểu `typeof === 'string'`, trim `name`, regex email chuẩn, regex mật khẩu mạnh `^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[^\s]{8,}$`) trước khi `INSERT`.
- **Bằng chứng:** Báo cáo [newman_fr01_full.html](./reports/newman_fr01_full.html) & [newman_fr01_datadriven.html](./reports/newman_fr01_datadriven.html). *(Đính kèm ảnh chụp GitHub Issue sau khi tạo.)*

---

### BUG-FR01-03: Cho phép đăng ký trùng lặp Email (tuần tự, khác hoa/thường và đồng thời)
- **Mức độ (Severity):** High (Toàn vẹn dữ liệu — vi phạm `FR-01`)
- **Endpoint liên quan:** `POST /api/register`
- **Test Case phát hiện:** `TC29`, `TC30b`, `TC31`, `TC46` (race condition — tự mở rộng), `DD10` (CSV).
- **Bước tái hiện:**
  1. Gửi `POST /api/register` với email seed đã tồn tại `test@eshop.com` (`TC29`, `DD10`) hoặc khác hoa/thường `TEST@ESHOP.COM` (`TC31`).
  2. Gửi 2 lần liên tiếp cùng `email: "dup30_...@example.com"` (`TC30a`, `TC30b`).
  3. Gửi 2 request song song cùng lúc với `email: "race46_...@example.com"` (`TC46`).
- **Kết quả thực tế:**
  - `TC29` (`id: 184`), `TC30b` (`id: 186`), `TC31` (`id: 187`), `DD10` (`id: 155`) đều trả về **HTTP `200 OK`** và tạo bản ghi trùng lặp.
  - `TC46` (2 request song song): cả 2 request đều trả **`[200, 200]`** thay vì `[200, 409]`.
- **Kết quả mong đợi (theo SRS `FR-01`):**
  - Email phải là duy nhất trong toàn hệ thống (không phân biệt hoa/thường).
  - Request đăng ký trùng email phải bị từ chối với **HTTP `409 Conflict`**; khi 2 request gửi song song cùng email, chỉ đúng 1 request thành công (`200`), request còn lại nhận `409`.
- **Hướng khắc phục đề xuất:** Chuẩn hóa email về chữ thường (`email.trim().toLowerCase()`), đặt ràng buộc `UNIQUE COLLATE NOCASE` trên cột `users.email` trong SQLite, và bắt mã lỗi `SQLITE_CONSTRAINT` để trả về `409 Conflict`.
- **Bằng chứng:** Báo cáo [newman_fr01_full.html](./reports/newman_fr01_full.html) (`TC29`–`TC31`, `TC46`) & [newman_fr01_datadriven.html](./reports/newman_fr01_datadriven.html) (`DD10`). *(Đính kèm ảnh chụp GitHub Issue sau khi tạo.)*

---

### BUG-FR01-04: Chấp nhận và lưu trữ trực tiếp payload Stored XSS trong trường `name`
- **Mức độ (Severity):** High (Bảo mật — vi phạm `SEC-04`)
- **Endpoint liên quan:** `POST /api/register`
- **Test Case phát hiện:** `TC39` (tự mở rộng — AI bỏ sót).
- **Bước tái hiện:**
  1. Gửi `POST /api/register` với body:
     ```json
     {"name": "<script>alert('xss')</script>", "email": "xss39@example.com", "password": "Password123!"}
     ```
- **Kết quả thực tế:** Server trả về **HTTP `200 OK`** (`{"message":"User registered successfully","id":195}`), chấp nhận và lưu nguyên văn thẻ `<script>` vào CSDL mà không từ chối hay sanitize.
- **Kết quả mong đợi (theo SRS `SEC-04`):** Từ chối với **HTTP `400 Bad Request`** (hoặc sanitize/escape các thẻ HTML nguy hiểm trước khi lưu) để ngăn chặn Stored XSS khi tên người dùng hiển thị trên trang Hồ sơ hoặc trang Quản lý người dùng của Admin.
- **Hướng khắc phục đề xuất:** Từ chối hoặc sanitize ký tự `<`, `>`, `"`, `'` trong `name` bằng thư viện chuẩn (ví dụ `validator.escape` / `DOMPurify`) kết hợp escape ở tầng frontend.
- **Bằng chứng:** Báo cáo [newman_fr01_full.html](./reports/newman_fr01_full.html) (`TC39`). *(Đính kèm ảnh chụp GitHub Issue sau khi tạo.)*

---

### BUG-FR01-05: Thiếu xử lý lỗi `Content-Type` và Malformed JSON gây `500` và lộ HTML stack trace
- **Mức độ (Severity):** Medium (Độ tin cậy API & Bảo mật thông tin nội bộ)
- **Endpoint liên quan:** `POST /api/register` (và middleware Express toàn cục)
- **Test Case phát hiện:** `TC40`, `TC41` (tự mở rộng — AI bỏ sót).
- **Bước tái hiện:**
  1. (`TC40`) Gửi `POST /api/register` với header `Content-Type: text/plain` và raw JSON body hợp lệ.
  2. (`TC41`) Gửi `POST /api/register` với header `Content-Type: application/json` và body JSON lỗi cú pháp: `{"name":"Broken","email":"broken@example.com",`.
- **Kết quả thực tế:**
  - `TC40`: Trả **HTTP `500 Internal Server Error`** với `Content-Type: text/html; charset=utf-8` và lộ stack trace:
    `TypeError: Cannot destructure property 'name' of 'req.body' as it is undefined.`
  - `TC41`: Trả **HTTP `400`** nhưng ở dạng **`text/html; charset=utf-8`** lộ stack trace Express:
    `SyntaxError: Expected double-quoted property name in JSON at position 46 (line 1 column 47)`
- **Kết quả mong đợi:**
  - `TC40`: Trả về **HTTP `400`** hoặc **`415 Unsupported Media Type`** dạng JSON (`Content-Type: application/json`), không crash `500`.
  - `TC41`: Trả về **HTTP `400 Bad Request`** dạng JSON (`{"error": "Invalid JSON payload"}`), không trả trang HTML và không để lộ stack trace máy chủ.
- **Hướng khắc phục đề xuất:** Kiểm tra `req.body` tồn tại (`const { name, email, password } = req.body || {}`), kiểm tra `req.is('application/json')`, và thêm Express error-handling middleware `(err, req, res, next)` để luôn trả lỗi JSON sạch thay vì HTML stack trace mặc định.
- **Bằng chứng:** Báo cáo [newman_fr01_full.html](./reports/newman_fr01_full.html) (`TC40`, `TC41`). *(Đính kèm ảnh chụp GitHub Issue sau khi tạo.)*
