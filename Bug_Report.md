# Báo cáo Lỗi (Bug Report) — HW06 API Testing

> Tổng hợp tất cả các lỗi thực sự phát hiện trong quá trình kiểm thử 3 API (`FR-01`, `FR-09`, `FR-15`) trên EShop SUT (`http://localhost:3000`), bao gồm cả các lỗi AI bỏ sót. Mỗi bug được gom theo **nguyên nhân gốc (root cause)** để lập GitHub Issue kèm ảnh chụp màn hình.

> **Ảnh bằng chứng (1920×1080):** mỗi bug bên dưới đã được đính kèm ảnh chụp trực tiếp từ Newman HTML Report (URL `localhost:3000`, Request/Response Body và khối `TEST FAILURES` màu đỏ). Toàn bộ ảnh nằm trong thư mục [`screenshots/issues/`](./screenshots/issues/): `BUG-FR01-01.png` … `BUG-FR15-05.png`.

## 🔗 GitHub Issues (17 issue kèm ảnh bằng chứng)

Đã tạo đủ **17 issue** trên repo [`nndai/HW06_AI_API`](https://github.com/nndai/HW06_AI_API/issues?q=is%3Aissue) — mỗi issue = 1 bug (nguyên nhân gốc), có label `bug` + mức độ (`critical`/`high`/`medium`), nội dung tái hiện/kết quả mong đợi/hướng khắc phục và **ảnh chụp Newman Report 1920×1080** đính kèm ở cuối mỗi issue.

> Danh sách issue: https://github.com/nndai/HW06_AI_API/issues?q=is%3Aissue

![Danh sách 17 GitHub Issues](./screenshots/github_issues.png)

---

## Bảng tổng hợp Bug

| Bug ID | API / FR | Tiêu đề lỗi (Nguyên nhân gốc) | Mức độ (Severity) | Test Case kích hoạt | Nguồn phát hiện | GitHub Issue |
| :--- | :--- | :--- | :---: | :--- | :---: | :---: |
| **BUG-FR01-01** | API 1 (`FR-01`, `SEC-01`) | Mật khẩu được lưu dạng plaintext và rò rỉ trực tiếp trong phản hồi `/api/login` và `/api/users/me` | **Critical** | `TC32`, `TC33`, `TC37`, `TC45` | **Tự mở rộng** (lộ qua chuỗi login/profile) | [#1](https://github.com/nndai/HW06_AI_API/issues/1) |
| **BUG-FR01-02** | API 1 (`FR-01`) | Endpoint `POST /api/register` hoàn toàn thiếu validation đầu vào (thiếu trường, rỗng/null, sai định dạng email, mật khẩu yếu, sai kiểu dữ liệu) | **High** | `TC07`–`TC21`, `TC24`–`TC28`, `TC34`, `TC36`, `TC42`–`TC44`, `DD05`–`DD09` | AI + Tự mở rộng + Data-Driven CSV | [#2](https://github.com/nndai/HW06_AI_API/issues/2) |
| **BUG-FR01-03** | API 1 (`FR-01`) | Không kiểm tra trùng lặp Email và thiếu ràng buộc `UNIQUE` (chấp nhận đăng ký trùng email seed, trùng tuần tự, khác hoa/thường và gửi song song) | **High** | `TC29`–`TC31`, `TC46`, `DD10` | AI + Tự mở rộng (`TC46`) + CSV (`DD10`) | [#3](https://github.com/nndai/HW06_AI_API/issues/3) |
| **BUG-FR01-04** | API 1 (`FR-01`, `SEC-04`) | Chấp nhận và lưu trữ nguyên văn payload Stored XSS (`<script>`) trong trường `name` mà không lọc/sanitize | **High** | `TC39` | **Tự mở rộng** | [#4](https://github.com/nndai/HW06_AI_API/issues/4) |
| **BUG-FR01-05** | API 1 (`FR-01`) | Thiếu xử lý lỗi HTTP `Content-Type` và Malformed JSON gây `500 Internal Server Error` và lộ HTML stack trace | **Medium** | `TC40`, `TC41` | **Tự mở rộng** | [#5](https://github.com/nndai/HW06_AI_API/issues/5) |
| **BUG-FR09-01** | API 2 (`FR-09`) | Sai nghiêm trọng công thức tính giảm giá theo phần trăm (`type = "percent"`): không chia `100` và đảo dấu, làm tổng tiền tăng gấp bội hoặc giảm `0%` thành miễn phí | **Critical** | `TC01`, `TC04`–`TC05`, `TC10`, `TC23a`, `TC26`, `TC35`, `TC37`–`TC38`, `TC42a`, `TC43b`, `DD03` | AI + **Tự mở rộng** (`TC37`–`TC38`) + CSV | [#6](https://github.com/nndai/HW06_AI_API/issues/6) |
| **BUG-FR09-02** | API 2 (`FR-09` C3) | Lỗi sai điều kiện biên (off-by-one) ở ngưỡng đơn hàng tối thiểu (`<=` thay vì `<`), từ chối đơn có `total_amount == min_order_amount` | **High** | `TC08`, `TC11`, `TC13`, `TC44`, `DD01`, `DD04`, `DD06` | AI + **Tự mở rộng** (`TC44`) + CSV | [#7](https://github.com/nndai/HW06_AI_API/issues/7) |
| **BUG-FR09-03** | API 2 (`FR-09` C4, `SEC-02`) | Thiếu hoàn toàn xác thực JWT (chấp nhận không token / token giả) và lỗ hổng IDOR tin tưởng `user_id` trong body | **Critical** | `TC27`–`TC29`, `TC31`, `TC40`–`TC43` | AI + **Tự mở rộng** (`TC40`–`TC43`) | [#8](https://github.com/nndai/HW06_AI_API/issues/8) |
| **BUG-FR09-04** | API 2 (`FR-09` C5) | Không giới hạn số lần sử dụng mã giảm giá trên mỗi người dùng (`max_uses_per_user`) | **High** | `TC23b`, `TC25` | AI | [#9](https://github.com/nndai/HW06_AI_API/issues/9) |
| **BUG-FR09-05** | API 2 (`FR-09`) | Không chặn âm `final_amount` khi giá trị mã giảm cố định (`fixed`) lớn hơn `total_amount` | **High** | `TC39` | **Tự mở rộng** | [#10](https://github.com/nndai/HW06_AI_API/issues/10) |
| **BUG-FR09-06** | API 2 (`FR-09` C2) | Không kiểm tra định dạng ngày `expired_at` hợp lệ, để lọt mã có ngày sai định dạng chữ cái (`Invalid Date`) | **Medium** | `TC45` | **Tự mở rộng** | [#11](https://github.com/nndai/HW06_AI_API/issues/11) |
| **BUG-FR09-07** | API 2 (`FR-09`) | Thiếu xử lý `Content-Type: text/plain` (crash `500` trả HTML stack trace) và chấp nhận `total_amount` dạng chuỗi | **Medium** | `TC46`, `TC47` | **Tự mở rộng** | [#12](https://github.com/nndai/HW06_AI_API/issues/12) |
| **BUG-FR15-01** | API 3 (`FR-12`, `FR-15`, `SEC-02`, `SEC-03`) | Thiếu hoàn toàn xác thực JWT và phân quyền Admin trên toàn bộ cụm CRUD sản phẩm (`POST`, `PUT`, `DELETE /api/products`) | **Critical** | `TC27`–`TC29`, `TC37`–`TC38`, `TC46`–`TC47` | AI + **Tự mở rộng** (`TC37`, `TC38`, `TC46`, `TC47`) | [#13](https://github.com/nndai/HW06_AI_API/issues/13) |
| **BUG-FR15-02** | API 3 (`FR-15`) | Thiếu hoàn toàn Input Validation cho `name` (≤ 255 ký tự, bắt buộc) và `price` (> 0, kiểu số) trên `POST /api/products` | **High** | `TC08`–`TC12b`, `TC15`–`TC19b`, `TC36`, `TC41`–`TC42`, `DD03`–`DD04`, `DD06`–`DD07` | AI + **Tự mở rộng** + CSV | [#14](https://github.com/nndai/HW06_AI_API/issues/14) |
| **BUG-FR15-03** | API 3 (`FR-15`) | Không kiểm tra tồn tại và ràng buộc khóa ngoại của `category_id` (tạo sản phẩm mồ côi gắn `category_id = 99999` / `-1` / `null`) | **High** | `TC21`–`TC24b`, `TC40`, `DD09`–`DD10` | AI + **Tự mở rộng** (`TC40`) + CSV | [#15](https://github.com/nndai/HW06_AI_API/issues/15) |
| **BUG-FR15-04** | API 3 (`FR-15`) | Lỗi trả sai kiểu dữ liệu trường `price` (trả `string` thay vì `number`) trên `GET /api/products/:id` đối với mọi sản phẩm có `id` chẵn | **High** | `TC34`, `TC39`, `TC45` | **Human Review & Tự mở rộng** (`TC39`, `TC45`) | [#16](https://github.com/nndai/HW06_AI_API/issues/16) |
| **BUG-FR15-05** | API 3 (`FR-15`) | Thiếu xử lý `Content-Type: text/plain` (crash `500` trả HTML stack trace) và Malformed JSON (`400` trả HTML `SyntaxError`) | **Medium** | `TC43`, `TC44` | **Tự mở rộng** | [#17](https://github.com/nndai/HW06_AI_API/issues/17) |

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
- **Bằng chứng:** Báo cáo [newman_fr01_full.html](./reports/newman_fr01_full.html) (`TC37c`, `TC37d`, `TC45b`, `TC45c`). GitHub Issue: [#1](https://github.com/nndai/HW06_AI_API/issues/1).

  ![Ảnh bằng chứng BUG-FR01-01](./screenshots/issues/BUG-FR01-01.png)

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
- **Bằng chứng:** Báo cáo [newman_fr01_full.html](./reports/newman_fr01_full.html) & [newman_fr01_datadriven.html](./reports/newman_fr01_datadriven.html). GitHub Issue: [#2](https://github.com/nndai/HW06_AI_API/issues/2).

  ![Ảnh bằng chứng BUG-FR01-02](./screenshots/issues/BUG-FR01-02.png)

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
- **Bằng chứng:** Báo cáo [newman_fr01_full.html](./reports/newman_fr01_full.html) (`TC29`–`TC31`, `TC46`) & [newman_fr01_datadriven.html](./reports/newman_fr01_datadriven.html) (`DD10`). GitHub Issue: [#3](https://github.com/nndai/HW06_AI_API/issues/3).

  ![Ảnh bằng chứng BUG-FR01-03](./screenshots/issues/BUG-FR01-03.png)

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
- **Bằng chứng:** Báo cáo [newman_fr01_full.html](./reports/newman_fr01_full.html) (`TC39`). GitHub Issue: [#4](https://github.com/nndai/HW06_AI_API/issues/4).

  ![Ảnh bằng chứng BUG-FR01-04](./screenshots/issues/BUG-FR01-04.png)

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
- **Bằng chứng:** Báo cáo [newman_fr01_full.html](./reports/newman_fr01_full.html) (`TC40`, `TC41`). GitHub Issue: [#5](https://github.com/nndai/HW06_AI_API/issues/5).

  ![Ảnh bằng chứng BUG-FR01-05](./screenshots/issues/BUG-FR01-05.png)


---

## Phần 2 — Chi tiết Bug của API 2 (`FR-09`: `POST /api/apply-coupon`)

### BUG-FR09-01: Sai nghiêm trọng công thức tính giảm giá theo phần trăm (`type = "percent"`)
- **Mức độ (Severity):** Critical (Nghiệp vụ tính tiền — vi phạm trực tiếp `FR-09`)
- **Endpoint liên quan:** `POST /api/apply-coupon`
- **Test Case phát hiện:** `TC01`, `TC04`, `TC05`, `TC10`, `TC23a`, `TC26`, `TC35`, `TC37` (`0%`), `TC38` (`50%`), `TC42a`, `TC43b`, `DD03`.
- **Bước tái hiện:**
  1. Gửi `POST /api/apply-coupon` với `{"code":"SAVE10","total_amount":500000,"user_id":<uid>}` (`SAVE10`: `percent`, `10%`).
  2. Hoặc tạo mã `ZERO0` (`percent`, `0%`, `TC37`) và áp dụng lên đơn `500,000`; tạo mã `HALF50` (`percent`, `50%`, `TC38`) và áp dụng lên đơn `400,000`.
- **Kết quả thực tế:**
  - `SAVE10` (`10%`, đơn `500,000`): trả về `{"success":true,"discount_amount":-4500000,"final_amount":5000000}` (tổng thanh toán bị **nhân 10 lần**, `discount_amount` âm `-4,500,000`).
  - `HALF50` (`50%`, đơn `400,000`): trả về `{"success":true,"discount_amount":-19600000,"final_amount":20000000}` (nhân 50 lần!).
  - `ZERO0` (`0%`, đơn `500,000`): trả về `{"success":true,"discount_amount":500000,"final_amount":0}` (**giảm 0% biến thành miễn phí 100%!**).
- **Kết quả mong đợi (theo SRS `FR-09`):**
  - `discount_amount = Math.floor(total_amount × discount_value / 100)` và `final_amount = total_amount - discount_amount`.
  - Cụ thể: `SAVE10` trên `500,000` → `discount_amount: 50000`, `final_amount: 450000`; `ZERO0` → `discount_amount: 0`, `final_amount: 500000`; `HALF50` trên `400,000` → `discount_amount: 200000`, `final_amount: 200000`.
- **Hướng khắc phục đề xuất:** Sửa công thức tính nhánh `percent` thành `discount_amount = Math.floor((total_amount * coupon.discount_value) / 100)` và `final_amount = Math.max(0, total_amount - discount_amount)`.
- **Bằng chứng:** Báo cáo [newman_fr09_full.html](./reports/newman_fr09_full.html) & [newman_fr09_datadriven.html](./reports/newman_fr09_datadriven.html) (`DD03`). GitHub Issue: [#6](https://github.com/nndai/HW06_AI_API/issues/6).

  ![Ảnh bằng chứng BUG-FR09-01](./screenshots/issues/BUG-FR09-01.png)

---

### BUG-FR09-02: Lỗi sai điều kiện biên (Off-by-one) ở ngưỡng đơn hàng tối thiểu (`<=` thay vì `<`)
- **Mức độ (Severity):** High (Nghiệp vụ — vi phạm điều kiện C3 trong `FR-09`)
- **Endpoint liên quan:** `POST /api/apply-coupon`
- **Test Case phát hiện:** `TC08` (`SAVE10` `300,000`), `TC11` (`BIGBUY` `500,000`), `TC13` (`VIP100` `300,000`), `TC44` (`EXPIRED` `100,000` — tự mở rộng), `DD01`, `DD04`, `DD06`.
- **Bước tái hiện:**
  1. Gửi `POST /api/apply-coupon` với `{"code":"BIGBUY","total_amount":500000,"user_id":<uid>}` (`min_order_amount = 500,000`).
  2. Gửi `POST /api/apply-coupon` với `{"code":"EXPIRED","total_amount":100000,"user_id":<uid>}` (`min_order_amount = 100,000`).
- **Kết quả thực tế:**
  - `TC08`, `TC11`, `TC13`, `DD01`, `DD04`, `DD06` đều bị từ chối với **HTTP `400`**: `"Đơn hàng chưa đủ giá trị tối thiểu 300.000 ₫ / 500.000 ₫ để áp dụng mã này"`.
  - `TC44` trả lỗi ngưỡng tiền `"Đơn hàng chưa đủ giá trị tối thiểu 100.000 ₫..."` thay vì lỗi hết hạn (`C2`).
- **Kết quả mong đợi (theo SRS `FR-09` C3):**
  - Điều kiện C3 quy định tổng đơn hàng **`>=` (lớn hơn hoặc bằng)** `min_order_amount` là hợp lệ (`200 OK`).
  - Ở `TC44`, đơn `100,000` đã đủ ngưỡng nên phải trả lỗi hết hạn (`"Mã giảm giá đã hết hạn"`).
- **Hướng khắc phục đề xuất:** Đổi điều kiện kiểm tra từ `if (total_amount <= coupon.min_order_amount)` thành `if (total_amount < coupon.min_order_amount)`.
- **Bằng chứng:** Báo cáo [newman_fr09_full.html](./reports/newman_fr09_full.html) & [newman_fr09_datadriven.html](./reports/newman_fr09_datadriven.html). GitHub Issue: [#7](https://github.com/nndai/HW06_AI_API/issues/7).

  ![Ảnh bằng chứng BUG-FR09-02](./screenshots/issues/BUG-FR09-02.png)

---

### BUG-FR09-03: Thiếu hoàn toàn xác thực JWT và lỗ hổng IDOR tin tưởng `user_id` trong body
- **Mức độ (Severity):** Critical (Bảo mật — vi phạm điều kiện C4 trong `FR-09` & `SEC-02`)
- **Endpoint liên quan:** `POST /api/apply-coupon`
- **Test Case phát hiện:** `TC27` (thiếu token), `TC28` (token giả mạo), `TC29` (IDOR sai `user_id`), `TC31` (thiếu `user_id`), `TC40` (thiếu cả token lẫn `user_id`), `TC41` (`user_id = 0`), `TC42` & `TC43` (IDOR 2 chiều).
- **Bước tái hiện:**
  1. Gửi `POST /api/apply-coupon` **không có** header `Authorization` (hoặc `Authorization: Bearer invalid.jwt.token`).
  2. Hoặc đăng nhập User A, gửi `Authorization: Bearer <tokenUserA>` nhưng truyền `user_id` của User B (hoặc `user_id: 0`, hoặc bỏ `user_id`).
- **Kết quả thực tế:** Tất cả các request trên đều trả **HTTP `200 OK`** (`{"success":true,...}`).
- **Kết quả mong đợi (theo SRS `FR-09` C4 & `SEC-02`):**
  - Thiếu hoặc sai JWT Token phải trả **HTTP `401 Unauthorized`**.
  - Danh tính người dùng phải lấy từ `req.user.id` trong JWT, không tin `user_id` do client gửi trong body (từ chối `400` khi `user_id` sai/thiếu/`0`).
- **Hướng khắc phục đề xuất:** Gắn middleware `authenticateToken` cho route `POST /api/apply-coupon`, lấy `userId = req.user.id` từ token và từ chối nếu client gửi `user_id` không khớp.
- **Bằng chứng:** Báo cáo [newman_fr09_full.html](./reports/newman_fr09_full.html) (`TC27`–`TC29`, `TC31`, `TC40`–`TC43`). GitHub Issue: [#8](https://github.com/nndai/HW06_AI_API/issues/8).

  ![Ảnh bằng chứng BUG-FR09-03](./screenshots/issues/BUG-FR09-03.png)

---

### BUG-FR09-04: Không giới hạn số lần sử dụng mã giảm giá trên mỗi người dùng (`max_uses_per_user`)
- **Mức độ (Severity):** High (Nghiệp vụ — vi phạm điều kiện C5 trong `FR-09`)
- **Endpoint liên quan:** `POST /api/apply-coupon`
- **Test Case phát hiện:** `TC23b` (`SAVE10` `max = 1`, lần 2) và `TC25` (`VIP100` `max = 2`, lần 3).
- **Bước tái hiện:**
  1. Đăng ký User sạch (`id: 215`), gọi `POST /api/apply-coupon` với `VIP100` (`max_uses_per_user = 2`) 3 lần liên tiếp cùng `user_id: 215`.
  2. Tương tự gọi `SAVE10` (`max_uses_per_user = 1`) 2 lần liên tiếp cùng 1 user (`id: 214`).
- **Kết quả thực tế:** Lần 2 của `SAVE10` (`TC23b`) và lần 3 của `VIP100` (`TC25`) đều trả **HTTP `200 OK`** áp dụng giảm giá thành công không giới hạn.
- **Kết quả mong đợi (theo SRS `FR-09` C5):** Khi số lần user đã dùng `>= max_uses_per_user`, phải từ chối với **HTTP `400 Bad Request`** và thông báo đã hết lượt sử dụng.
- **Hướng khắc phục đề xuất:** Ghi nhận lượt dùng vào bảng `coupon_usage` gắn với `req.user.id` & `coupon.id` (hoặc liên kết chặt quy trình checkout–coupon) và kiểm tra `COUNT(*) >= coupon.max_uses_per_user` trước khi cho phép áp dụng.
- **Bằng chứng:** Báo cáo [newman_fr09_full.html](./reports/newman_fr09_full.html) (`TC23b`, `TC25`). GitHub Issue: [#9](https://github.com/nndai/HW06_AI_API/issues/9).

  ![Ảnh bằng chứng BUG-FR09-04](./screenshots/issues/BUG-FR09-04.png)

---

### BUG-FR09-05: Không chặn âm `final_amount` khi mã giảm cố định (`fixed`) lớn hơn `total_amount`
- **Mức độ (Severity):** High (Nghiệp vụ tài chính — `FR-09`)
- **Endpoint liên quan:** `POST /api/apply-coupon`
- **Test Case phát hiện:** `TC39` (tự mở rộng — AI bỏ sót).
- **Bước tái hiện:**
  1. Admin tạo mã `OVERFIX` (`type: "fixed"`, `discount_value: 500000`, `min_order_amount: 100000`).
  2. User gửi `POST /api/apply-coupon` với `{"code":"OVERFIX","total_amount":200000,"user_id":<uid>}`.
- **Kết quả thực tế:** Trả về **HTTP `200 OK`** với `{"success":true,"coupon_id":9,"discount_amount":500000,"final_amount":-300000}` (**tổng thanh toán bị âm `-300,000 ₫`**).
- **Kết quả mong đợi:** `final_amount` phải bị chặn dưới tại `0` (`final_amount = Math.max(0, total_amount - discount_amount)` và `discount_amount = Math.min(total_amount, coupon.discount_value)`).
- **Hướng khắc phục đề xuất:** Kẹp giá trị `discount_amount = Math.min(coupon.discount_value, total_amount)` và `final_amount = Math.max(0, total_amount - discount_amount)`.
- **Bằng chứng:** Báo cáo [newman_fr09_full.html](./reports/newman_fr09_full.html) (`TC39b`). GitHub Issue: [#10](https://github.com/nndai/HW06_AI_API/issues/10).

  ![Ảnh bằng chứng BUG-FR09-05](./screenshots/issues/BUG-FR09-05.png)

---

### BUG-FR09-06: Bỏ lọt mã có `expired_at` sai định dạng chữ cái (`Invalid Date`)
- **Mức độ (Severity):** Medium (Nghiệp vụ — điều kiện C2 trong `FR-09` & `FR-17`)
- **Endpoint liên quan:** `POST /api/apply-coupon` (và `POST /api/admin/coupons`)
- **Test Case phát hiện:** `TC45` (tự mở rộng — AI bỏ sót).
- **Bước tái hiện:**
  1. Admin tạo mã `BADDATE` với `expired_at: "not-a-date"`, `min_order_amount: 100000` (`200 OK`, `id: 10`).
  2. User áp dụng `BADDATE` với `total_amount: 500000`.
- **Kết quả thực tế:** Trả về **HTTP `200 OK`** (`{"success":true,"coupon_id":10,...}`) — vượt qua hoàn toàn bước kiểm tra hạn dùng C2 do `new Date("not-a-date")` sinh `Invalid Date` và mọi phép so sánh với `Invalid Date` đều trả `false`.
- **Kết quả mong đợi:** Từ chối với **HTTP `400 Bad Request`** (đồng thời validate `expired_at` chuẩn ISO `YYYY-MM-DD` khi tạo mã ở Admin).
- **Hướng khắc phục đề xuất:** Kiểm tra `Number.isNaN(Date.parse(coupon.expired_at))` và từ chối nếu ngày hết hạn không hợp lệ.
- **Bằng chứng:** Báo cáo [newman_fr09_full.html](./reports/newman_fr09_full.html) (`TC45b`). GitHub Issue: [#11](https://github.com/nndai/HW06_AI_API/issues/11).

  ![Ảnh bằng chứng BUG-FR09-06](./screenshots/issues/BUG-FR09-06.png)

---

### BUG-FR09-07: Thiếu xử lý `Content-Type: text/plain` (crash `500` HTML) và chấp nhận `total_amount` dạng chuỗi
- **Mức độ (Severity):** Medium (Độ tin cậy API & Input Validation)
- **Endpoint liên quan:** `POST /api/apply-coupon`
- **Test Case phát hiện:** `TC46`, `TC47` (tự mở rộng — AI bỏ sót).
- **Bước tái hiện:**
  1. (`TC46`) Gửi `POST /api/apply-coupon` với header `Content-Type: text/plain` và raw JSON body hợp lệ.
  2. (`TC47`) Gửi `POST /api/apply-coupon` với `Content-Type: application/json` và `total_amount: "500000"` (kiểu `string`).
- **Kết quả thực tế:**
  - `TC46`: Server crash **HTTP `500 Internal Server Error`**, trả `text/html` lộ stack trace `TypeError: Cannot destructure property 'code' of 'req.body' as it is undefined.`.
  - `TC47`: Server không kiểm tra kiểu dữ liệu `number`, vẫn ép kiểu ngầm và trả **HTTP `200 OK`**.
- **Kết quả mong đợi:** Cả hai trường hợp trả **HTTP `400 Bad Request`** dạng JSON sạch, không crash `500` và không lộ HTML stack trace.
- **Hướng khắc phục đề xuất:** Bảo vệ destructuring `const { code, total_amount, user_id } = req.body || {}`, kiểm tra `typeof total_amount === 'number' && Number.isFinite(total_amount)`, và dùng global JSON error-handling middleware.
- **Bằng chứng:** Báo cáo [newman_fr09_full.html](./reports/newman_fr09_full.html) (`TC46`, `TC47`). GitHub Issue: [#12](https://github.com/nndai/HW06_AI_API/issues/12).

  ![Ảnh bằng chứng BUG-FR09-07](./screenshots/issues/BUG-FR09-07.png)


---

## Phần 3 — Chi tiết Bug của API 3 (`FR-15` & `FR-12`: `POST /api/products`)

### BUG-FR15-01: Thiếu hoàn toàn xác thực JWT và kiểm tra phân quyền Admin trên cụm quản lý sản phẩm (`POST`, `PUT`, `DELETE /api/products`)
- **Mức độ (Severity):** Critical (Bảo mật — vi phạm nghiêm trọng `FR-12`, `SEC-02`, `SEC-03`)
- **Endpoint liên quan:** `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`
- **Test Case phát hiện:** `TC27` (không token), `TC28` (token giả mạo), `TC29` (user thường), `TC37` (user thường tạo SP và xác nhận xuất hiện thật trên `GET /api/products` — tự mở rộng), `TC38` (không token + `"role": "admin"` — tự mở rộng), `TC46` (user thường sửa SP `PUT` — tự mở rộng), `TC47` (user thường xóa SP `DELETE` — tự mở rộng).
- **Bước tái hiện:**
  1. Gửi `POST /api/products` **không có** header `Authorization` (hoặc token giả `Bearer invalid.jwt.token`) với body sản phẩm hợp lệ.
  2. Đăng nhập tài khoản user thường (`role = 'user'`), dùng JWT đó gọi `POST /api/products`, sau đó gọi `GET /api/products` lọc theo tên vừa tạo.
  3. Dùng JWT user thường gọi tiếp `PUT /api/products/:id` và `DELETE /api/products/:id` lên sản phẩm do Admin tạo (`id: 54`).
- **Kết quả thực tế:**
  - `TC27` (`id: 35`), `TC28` (`id: 36`), `TC29` (`id: 37`), `TC37a` (`id: 45`), `TC38` (`id: 46`) đều trả **HTTP `200 OK`** `{"message":"Product created",...}` và `TC37b` xác nhận sản phẩm `UserLeak_...` **đã bị chèn vào danh sách công khai**.
  - `TC46b` (`PUT /api/products/54`): trả **HTTP `200 OK`** `{"message":"Product updated"}`.
  - `TC47` (`DELETE /api/products/54`): trả **HTTP `200 OK`** `{"message":"Product deleted"}`.
- **Kết quả mong đợi (theo SRS `FR-12`, `SEC-02`, `SEC-03`):**
  - Thiếu token trả **`401 Unauthorized`**; token sai hoặc token của user thường (`role !== 'admin'`) phải bị từ chối **`403 Forbidden`** trên cả `POST`, `PUT` và `DELETE /api/products`.
- **Hướng khắc phục đề xuất:** Gắn middleware `authenticateToken` và `requireAdmin` (`if (req.user.role !== 'admin') return res.status(403).json({ error: 'Admin access required' })`) cho cả 3 route `POST /api/products`, `PUT /api/products/:id`, `DELETE /api/products/:id`.
- **Bằng chứng:** Báo cáo [newman_fr15_full.html](./reports/newman_fr15_full.html) (`TC27`–`TC29`, `TC37`–`TC38`, `TC46`–`TC47`). GitHub Issue: [#13](https://github.com/nndai/HW06_AI_API/issues/13).

  ![Ảnh bằng chứng BUG-FR15-01](./screenshots/issues/BUG-FR15-01.png)

---

### BUG-FR15-02: Thiếu hoàn toàn Input Validation cho `name` và `price` trên `POST /api/products`
- **Mức độ (Severity):** High (Nghiệp vụ — vi phạm `FR-15`)
- **Endpoint liên quan:** `POST /api/products`
- **Test Case phát hiện:** `TC08`–`TC12b`, `TC15`–`TC19b`, `TC36`, `TC41`–`TC42`, và `DD03`–`DD04`, `DD06`–`DD07`.
- **Bước tái hiện:** Gửi `POST /api/products` với JWT Admin cùng bất kỳ đầu vào không hợp lệ nào:
  - `name` dài 256 ký tự (`TC08`, `DD03`), thiếu `name` (`TC09`), `name = ""` / `"   "` / `null` / `12345` (`TC10`–`TC12b`, `DD04`).
  - `price = 0` (`TC15`, `DD06`), `price = -1` / `-500000` (`TC16`–`TC17`, `DD07`), thiếu `price` (`TC18`), `price = "abc"` / `null` / `"100000"` (`TC19a`, `TC19b`, `TC42`).
  - Body JSON rỗng `{}` (`TC41`).
- **Kết quả thực tế:** Tất cả đều trả **HTTP `200 OK`** (`{"message":"Product created","id":...}`) và lưu bản ghi rác vào bảng `products`.
- **Kết quả mong đợi (theo SRS `FR-15`):** Trả **HTTP `400 Bad Request`** dạng JSON báo lỗi validation; `name` phải là chuỗi khác rỗng dài `1..255` ký tự, `price` phải là số dương (`typeof price === 'number' && price > 0`).
- **Hướng khắc phục đề xuất:** Validate chặt `typeof name === 'string' && name.trim().length >= 1 && name.trim().length <= 255` và `typeof price === 'number' && Number.isFinite(price) && price > 0` trước khi `INSERT`.
- **Bằng chứng:** Báo cáo [newman_fr15_full.html](./reports/newman_fr15_full.html) & [newman_fr15_datadriven.html](./reports/newman_fr15_datadriven.html). GitHub Issue: [#14](https://github.com/nndai/HW06_AI_API/issues/14).

  ![Ảnh bằng chứng BUG-FR15-02](./screenshots/issues/BUG-FR15-02.png)

---

### BUG-FR15-03: Không kiểm tra tồn tại và ràng buộc khóa ngoại của `category_id`
- **Mức độ (Severity):** High (Toàn vẹn dữ liệu — vi phạm `FR-15`)
- **Endpoint liên quan:** `POST /api/products`
- **Test Case phát hiện:** `TC21` (`99999`), `TC22` (`-1`), `TC23` (thiếu), `TC24a` (`"abc"`), `TC24b` (`null`), `TC40` (đối chiếu `GET /api/categories` và lọc trên `GET /api/products` — tự mở rộng), `DD09`–`DD10`.
- **Bước tái hiện:**
  1. Gọi `GET /api/categories` xác nhận chỉ có các danh mục `id = 1, 2, 3`.
  2. Gửi `POST /api/products` với `{"name":"GhostCat_...","price":100000,"category_id":99999}` (hoặc `-1`, `null`, `"abc"`, thiếu trường).
  3. Gọi `GET /api/products` và lọc theo tên `GhostCat_...`.
- **Kết quả thực tế:** `POST` trả **HTTP `200 OK`** (`id: 28..32`, `id: 49`, `id: 64..65`) và `TC40c` xác nhận sản phẩm mồ côi `GhostCat_...` đã được lưu với `category_id = 99999`.
- **Kết quả mong đợi (theo SRS `FR-15`):** Danh mục là bắt buộc và phải chọn từ danh sách có sẵn → trả **HTTP `400 Bad Request`** và không tạo bản ghi mồ côi.
- **Hướng khắc phục đề xuất:** Bật `PRAGMA foreign_keys = ON` trong SQLite, kiểm tra `Number.isInteger(category_id) && category_id > 0` và truy vấn `SELECT id FROM categories WHERE id = ?` trước khi `INSERT`.
- **Bằng chứng:** Báo cáo [newman_fr15_full.html](./reports/newman_fr15_full.html) (`TC21`–`TC24b`, `TC40`) & [newman_fr15_datadriven.html](./reports/newman_fr15_datadriven.html) (`DD09`–`DD10`). GitHub Issue: [#15](https://github.com/nndai/HW06_AI_API/issues/15).

  ![Ảnh bằng chứng BUG-FR15-03](./screenshots/issues/BUG-FR15-03.png)

---

### BUG-FR15-04: Trả sai kiểu dữ liệu trường `price` (`string` thay vì `number`) trên `GET /api/products/:id` đối với mọi sản phẩm có `id` chẵn
- **Mức độ (Severity):** High (Tính nhất quán dữ liệu & Schema API)
- **Endpoint liên quan:** `GET /api/products/:id` (kiểm chứng sau `POST /api/products`)
- **Test Case phát hiện:** `TC34` (`id: 42` chẵn), `TC39` (tạo 2 SP liên tiếp `id: 47` lẻ & `id: 48` chẵn — tự mở rộng), `TC45` (`id: 52` chẵn & `id: 53` lẻ — tự mở rộng).
- **Bước tái hiện:**
  1. Admin tạo 2 sản phẩm liên tiếp qua `POST /api/products` với `price` kiểu số: SP 1 (`price: 150000` → `id: 47` lẻ) và SP 2 (`price: 250000` → `id: 48` chẵn).
  2. Gọi `GET /api/products/47` và `GET /api/products/48`.
- **Kết quả thực tế:**
  - `GET /api/products/47` (ID lẻ): `{"id":47,"name":"SP Parity 1","price":150000,...}` (`typeof price === "number"`).
  - `GET /api/products/48` (ID chẵn): `{"id":48,"name":"SP Parity 2","price":"250000",...}` (**`typeof price === "string"`**).
  - Lặp lại y hệt ở `TC34` (`id: 42` chẵn → `"320000"`) và `TC45` (`id: 52` chẵn → `"0.5"`, `id: 53` lẻ → `999999999999999`).
- **Kết quả mong đợi:** Trường `price` phải luôn có kiểu **`number`** nhất quán cho mọi sản phẩm bất kể `id` chẵn hay lẻ, tránh lỗi tính toán/cộng chuỗi ở phía client (giỏ hàng, checkout).
- **Hướng khắc phục đề xuất:** Loại bỏ logic ép kiểu `String(product.price)` theo điều kiện `id % 2 === 0` trong handler `GET /api/products/:id`, luôn trả về `Number(product.price)`.
- **Bằng chứng:** Báo cáo [newman_fr15_full.html](./reports/newman_fr15_full.html) (`TC34b`, `TC39c`–`TC39d`, `TC45b`–`TC45d`). GitHub Issue: [#16](https://github.com/nndai/HW06_AI_API/issues/16).

  ![Ảnh bằng chứng BUG-FR15-04](./screenshots/issues/BUG-FR15-04.png)

---

### BUG-FR15-05: Thiếu xử lý `Content-Type: text/plain` (crash `500` HTML) và Malformed JSON (`400` HTML stack trace)
- **Mức độ (Severity):** Medium (Độ tin cậy API & Bảo mật thông tin nội bộ)
- **Endpoint liên quan:** `POST /api/products` (và middleware Express toàn cục)
- **Test Case phát hiện:** `TC43`, `TC44` (tự mở rộng — AI bỏ sót).
- **Bước tái hiện:**
  1. (`TC43`) Gửi `POST /api/products` với JWT Admin, header `Content-Type: text/plain` và raw JSON body hợp lệ.
  2. (`TC44`) Gửi `POST /api/products` với JWT Admin, header `Content-Type: application/json` và raw body lỗi cú pháp `{"name":"Broken SP","price":100000,`.
- **Kết quả thực tế:**
  - `TC43`: Server crash **HTTP `500 Internal Server Error`**, trả `text/html` lộ stack trace `TypeError: Cannot destructure property 'name' of 'req.body' as it is undefined.`.
  - `TC44`: Trả **HTTP `400`** nhưng ở dạng **`text/html; charset=utf-8`** lộ stack trace `SyntaxError: Expected double-quoted property name in JSON at position 35`.
- **Kết quả mong đợi:** Cả hai trường hợp trả **HTTP `400 Bad Request`** dạng `application/json` sạch, không crash `500` và không lộ HTML stack trace.
- **Hướng khắc phục đề xuất:** Bảo vệ destructuring `const { name, price, description, imageUrl, category_id } = req.body || {}` và bổ sung global JSON error-handling middleware cho Express.
- **Bằng chứng:** Báo cáo [newman_fr15_full.html](./reports/newman_fr15_full.html) (`TC43`, `TC44`). GitHub Issue: [#17](https://github.com/nndai/HW06_AI_API/issues/17).

  ![Ảnh bằng chứng BUG-FR15-05](./screenshots/issues/BUG-FR15-05.png)
