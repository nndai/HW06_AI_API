# API 3 — FR-15 (& FR-12): Admin thêm sản phẩm mới (`POST /api/products`)

> **Nguồn đặc tả:** `eshop-sut/README.md` (FR-12, FR-15, SEC-01–SEC-07) và `eshop-sut/api_specification.md` (Mục 3.3).  
> **Endpoint:** `POST http://localhost:3000/api/products`  
> **Headers:** `Content-Type: application/json`, `Authorization: Bearer <adminToken>`, `X-Student-Id: {StudentID}`  
> **Trạng thái:** Đã hoàn tất **Bước 1 (Generate: 36 TC)**, **Bước 2 (Human Review / Audit vòng 1 & 2: 39 TC sạch sau tách `a/b`)** và **Bước 3 (Extend: +11 TC → Tổng 50 TC chốt)**. Chờ Bước 4 (Thực thi trên Postman + Newman).

---

## 1. Giả định Thiết kế (Assumptions) & Phân tích EP/BVA

### 1.1. Giả định kiểm thử (Assumptions)
1. **Chốt mã thành công duy nhất `200 OK`:** Nhất quán với toàn bộ backend EShop (`FR-01`, `FR-09`), mọi trường hợp tạo sản phẩm hợp lệ trên `POST /api/products` kỳ vọng trả về **`200 OK`** (không dùng `200 / 201` mơ hồ).
2. **Chốt mã lỗi duy nhất theo nhóm:**
   - **`400 Bad Request`:** Danh mục không tồn tại (`category_id = 99999` — `TC21`), `category_id <= 0`, thiếu trường bắt buộc, chuỗi rỗng/khoảng trắng, `null`, sai kiểu dữ liệu, `name > 255` ký tự, `price <= 0`.
   - **`401 Unauthorized`:** Thiếu header `Authorization` (`TC27`).
   - **`403 Forbidden`:** Token sai / giả mạo (`TC28`) và dùng token của user thường (`role = 'user'`) gọi API Admin (`TC29`, vi phạm `FR-12` & `SEC-03`).
3. **Kỳ vọng cho XSS (`SEC-04`) và SQL Injection (`SEC-05`) — chỉ áp dụng riêng cho lệnh thêm sản phẩm `POST /api/products` (không suy rộng cho API tìm kiếm `GET /api/products?search=...`):**
   - Theo `SEC-04`, dữ liệu người dùng nhập vào phải được **escape đúng cách ở tầng hiển thị UI** (không dùng `innerHTML`), còn riêng lệnh `POST /api/products` lưu trữ nguyên văn chuỗi hợp lệ về độ dài.
   - Theo `SEC-05`, lệnh `INSERT` của `POST /api/products` sử dụng **Parameterized Query**, nên payload SQLi trong chuỗi `name` được lưu như chuỗi ký tự bình thường mà không thực thi câu lệnh SQL.
   - Do đó, `TC30`–`TC33` trên `POST /api/products` kỳ vọng **`200 OK`**, lưu nguyên văn an toàn, trả `Content-Type: application/json` (không `text/html`), không crash `500` và bảng `products` vẫn nguyên vẹn.
4. **Khoảng trống yêu cầu (Requirement Gap) cho `imageUrl` (`TC25`):** SRS (`FR-15`) và `api_specification.md` không quy định ràng buộc định dạng URL cho `imageUrl`. Do đó `TC25` (`"not-a-valid-url"`) được ghi nhận là **khoảng trống yêu cầu**, không ép backend trả `400` mà kỳ vọng **`200 OK`** (lưu bình thường).
5. **Kiểm tra kiểu dữ liệu khi đọc lại sản phẩm (`TC34`):** Khi gọi `GET /api/products/:id` để kiểm chứng dữ liệu đã lưu, bắt buộc kiểm tra **`typeof price === 'number'`** (đảm bảo giá được lưu và trả về đúng kiểu số, không bị ép thành chuỗi) bên cạnh việc đối chiếu đủ 5 trường.

### 1.2. Tóm tắt Phân vùng & Giá trị Biên
- **`name` (≤ 255 ký tự):** Hợp lệ (`1` ký tự `"A"`, chuẩn/Unicode, đúng biên `255`) | Không hợp lệ (`256`, thiếu, `""`, `"   "`, `null`, số `12345`).
- **`price` (`> 0`):** Hợp lệ (`1`, chuẩn, `999,999,999`) | Không hợp lệ (`0`, `-1`, `-500,000`, thiếu, `"abc"`, `null`).
- **`category_id` (thuộc danh mục có sẵn):** Hợp lệ (`1`) | Không hợp lệ (`99999`, `-1`, thiếu, `"abc"`, `null`).
- **`description` & `imageUrl`:** Tùy chọn (có nội dung, rỗng, bỏ qua, dài `1000` ký tự, URL `https`, URL sai định dạng là requirement gap).
- **Bảo mật (`FR-12`, `SEC-02`–`SEC-05`):** Thiếu token (`401`), token sai (`403`), token user thường (`403`), XSS & SQLi ở tầng API (`200` lưu nguyên văn an toàn, không thực thi SQL).

---

## 2. Bước 2 — Đánh giá Human Review (Audit) cho 36 Test Case gốc (`TC01`–`TC36`)

| ID | Đánh giá Audit | Lý do đánh giá & Hành động chỉnh sửa |
| :--- | :---: | :--- |
| **TC01** | `INCOMPLETE` | Ghi 2 mã `200 / 201` mơ hồ. Chốt duy nhất **`200`** theo giả định. |
| **TC02** | `INCOMPLETE` | Ghi 2 mã `200 / 201`. Chốt duy nhất **`200`**. |
| **TC03** | `INCOMPLETE` | Ghi 2 mã `200 / 201`. Chốt duy nhất **`200`**. |
| **TC04** | `INCOMPLETE` | Ghi 2 mã `200 / 201`. Chốt duy nhất **`200`**. |
| **TC05** | `INCOMPLETE` | Ghi 2 mã `200 / 201`. Chốt duy nhất **`200`**. |
| **TC06** | `INCOMPLETE` | Ghi 2 mã `200 / 201`. Chốt duy nhất **`200`**. |
| **TC07** | `INCOMPLETE` | Ghi 2 mã `200 / 201`. Chốt duy nhất **`200`**. |
| **TC08** | `VALID` | Biên trên + 1 (`256` ký tự > `255`) trả `400` rõ ràng. Giữ nguyên. |
| **TC09** | `VALID` | Thiếu `name` trả `400` rõ ràng. Giữ nguyên. |
| **TC10** | `VALID` | `name` rỗng `""` trả `400` rõ ràng. Giữ nguyên. |
| **TC11** | `VALID` | `name` toàn khoảng trắng `"   "` trả `400` rõ ràng. Giữ nguyên. |
| **TC12** | `INCOMPLETE` | Gộp cả `null` và sai kiểu số (`12345`) trong cùng 1 TC. Tách riêng thành **`TC12a`** (`name: null`) và **`TC12b`** (`name: 12345`). |
| **TC13** | `INCOMPLETE` | Ghi 2 mã `200 / 201`. Chốt duy nhất **`200`**. |
| **TC14** | `INCOMPLETE` | Ghi 2 mã `200 / 201`. Chốt duy nhất **`200`**. |
| **TC15** | `VALID` | Biên `price = 0` trả `400` rõ ràng. Giữ nguyên. |
| **TC16** | `VALID` | Biên `price = -1` trả `400` rõ ràng. Giữ nguyên. |
| **TC17** | `VALID` | Giá âm lớn `-500,000` trả `400` rõ ràng. Giữ nguyên. |
| **TC18** | `VALID` | Thiếu `price` trả `400` rõ ràng. Giữ nguyên. |
| **TC19** | `INCOMPLETE` | Gộp cả sai kiểu chuỗi (`"abc"`) và `null` trong cùng 1 TC. Tách riêng thành **`TC19a`** (`price: "abc"`) và **`TC19b`** (`price: null`). |
| **TC20** | `INCOMPLETE` | Ghi 2 mã `200 / 201`. Chốt duy nhất **`200`**. |
| **TC21** | `INCOMPLETE` | Ghi 2 mã `400 / 404` mơ hồ. Chốt duy nhất **`400`** cho danh mục không tồn tại (`99999`). |
| **TC22** | `INCOMPLETE` | Tên TC gộp `0` và `-1` trong khi input chỉ dùng `-1`. Chốt rõ tên & input là `category_id = -1` (`400`). |
| **TC23** | `VALID` | Thiếu `category_id` trả `400` rõ ràng. Giữ nguyên. |
| **TC24** | `INCOMPLETE` | Gộp cả sai kiểu chuỗi (`"abc"`) và `null` trong cùng 1 TC. Tách riêng thành **`TC24a`** (`category_id: "abc"`) và **`TC24b`** (`category_id: null`). |
| **TC25** | `INVALID` | Ép trả `400` cho `imageUrl` sai định dạng dù SRS/API Spec không quy định format URL. Sửa lại: ghi nhận là **khoảng trống yêu cầu (requirement gap)** và kỳ vọng **`200`**. |
| **TC26** | `INCOMPLETE` | Ghi 2 mã `200 / 201`. Chốt duy nhất **`200`**. |
| **TC27** | `VALID` | Thiếu header `Authorization` trả **`401`** theo `SEC-02`. Giữ nguyên. |
| **TC28** | `INCOMPLETE` | Ghi 2 mã `401 / 403`. Chốt duy nhất **`403`** cho token sai / giả mạo. |
| **TC29** | `VALID` | Token user thường (`role = 'user'`) gọi API Admin trả **`403`** theo `FR-12` & `SEC-03`. Giữ nguyên. |
| **TC30** | `INVALID` | Ép trả `400` ở tầng API cho XSS ở `name`, trong khi `SEC-04` yêu cầu escape ở tầng hiển thị UI. Đổi kỳ vọng sang **`200`** lưu nguyên văn an toàn. |
| **TC31** | `INVALID` | Ép trả `400` ở tầng API cho XSS ở `description`. Đổi kỳ vọng sang **`200`** lưu nguyên văn an toàn. |
| **TC32** | `INVALID` | Ép trả `400` ở tầng API cho `javascript:alert(1)` ở `imageUrl`. Đổi kỳ vọng sang **`200`** lưu nguyên văn (và ghi nhận rủi ro cần chặn/escape ở UI). |
| **TC33** | `INCOMPLETE` | Ghi mơ hồ `200 / 400 (không 500)`. Chốt duy nhất **`200`** lưu nguyên văn an toàn qua parameterized query (`SEC-05`), xác minh bảng `products` nguyên vẹn. |
| **TC34** | `INCOMPLETE` | Ghi `200 / 201` ở B1 và chưa kiểm tra **kiểu dữ liệu `number`** của `price` khi gọi `GET /api/products/:id`. Đã chốt `200` và bổ sung assertion `typeof price === 'number'`. |
| **TC35** | `INCOMPLETE` | Ghi 2 mã `200 / 201`. Chốt duy nhất **`200`**. |
| **TC36** | `VALID` | Kiểm tra JSON Schema phản hồi lỗi `400` rõ ràng. Giữ nguyên. |

**Thống kê Audit 36 TC gốc:**
- `VALID`: **12** TC (`TC08`–`TC11`, `TC15`–`TC18`, `TC23`, `TC27`, `TC29`, `TC36`).
- `INCOMPLETE`: **20** TC (`TC01`–`TC07`, `TC12`–`TC14`, `TC19`–`TC22`, `TC24`, `TC26`, `TC28`, `TC33`–`TC35`) → Đã chốt mã HTTP duy nhất, tách riêng `null` vs sai kiểu dữ liệu (`TC12a/b`, `TC19a/b`, `TC24a/b`) và thêm kiểm tra kiểu số cho `price` ở `TC34`.
- `INVALID`: **4** TC (`TC25`, `TC30`–`TC32`) → Đã sửa lại kỳ vọng `200` đúng với đặc tả `SEC-04` và ghi nhận khoảng trống yêu cầu cho `imageUrl`.

---

## 3. Bảng 39 Test Case đã Chỉnh sửa cho `POST /api/products` (`TC01`–`TC36` sau khi tách `a/b`)

> **Lưu ý:** Cột **Kết quả thực tế** được để trống, chờ mở rộng (Bước 3) và chạy thật trên Postman (Bước 4).

| ID | Nhóm | Tên Test Case | Input Body & Header (tóm tắt) | HTTP Mong đợi | Kết quả mong đợi & Assertions | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **TC01** | Hợp lệ | Admin thêm sản phẩm hợp lệ đầy đủ 5 trường | JWT Admin; `{"name":"Laptop Gaming ASUS","price":25000000,"description":"Core i7","imageUrl":"http://example.com/laptop.jpg","category_id":1}` | `200` | Tạo thành công, trả JSON có `message` và `id` nguyên dương | |
| **TC02** | Hợp lệ | Admin thêm sản phẩm với tên & mô tả tiếng Việt Unicode | JWT Admin; `{"name":"Áo Khoác Gió Cao Cấp","price":450000,"description":"Chống nước 100%","imageUrl":"https://example.com/ao.png","category_id":1}` | `200` | Tạo thành công, bảo toàn tiếng Việt Unicode | |
| **TC03** | Hợp lệ | Chỉ truyền 3 trường bắt buộc (`name`, `price`, `category_id`) | JWT Admin; `{"name":"Chuột Không Dây","price":350000,"category_id":1}` | `200` | Tạo thành công khi bỏ qua `description` và `imageUrl` | |
| **TC04** | Hợp lệ | `description` và `imageUrl` là chuỗi rỗng `""` | JWT Admin; `{"name":"Bàn Phím Cơ","price":1200000,"description":"","imageUrl":"","category_id":1}` | `200` | Tạo thành công | |
| **TC05** | Hợp lệ | `imageUrl` dạng `https://` có query string | JWT Admin; `{"name":"Tai Nghe BT","price":890000,"description":"ANC","imageUrl":"https://cdn.example.com/img.png?w=600&q=80","category_id":1}` | `200` | Tạo thành công | |
| **TC06** | Biên `name` | `name` biên dưới đúng 1 ký tự (`"A"`) | JWT Admin; `{"name":"A","price":100000,"category_id":1}` | `200` | Tạo thành công | |
| **TC07** | Biên `name` | `name` đúng biên trên 255 ký tự (`"a"*255`) | JWT Admin; `{"name":"<255 ký tự>","price":100000,"category_id":1}` | `200` | Tạo thành công, lưu trọn vẹn 255 ký tự | |
| **TC08** | Biên `name` | `name` vượt biên trên 256 ký tự (`"a"*256`) | JWT Admin; `{"name":"<256 ký tự>","price":100000,"category_id":1}` | `400` | Từ chối vì vượt giới hạn tối đa 255 ký tự (`FR-15`) | |
| **TC09** | Biên `name` | Thiếu trường `name` trong body | JWT Admin; `{"price":100000,"category_id":1}` | `400` | Từ chối, báo thiếu tên sản phẩm | |
| **TC10** | Biên `name` | `name` là chuỗi rỗng `""` | JWT Admin; `{"name":"","price":100000,"category_id":1}` | `400` | Từ chối, không chấp nhận tên rỗng | |
| **TC11** | Biên `name` | `name` chỉ chứa khoảng trắng `"   "` | JWT Admin; `{"name":"   ","price":100000,"category_id":1}` | `400` | Từ chối, không chấp nhận tên toàn khoảng trắng | |
| **TC12a** | Biên `name` | `name` mang giá trị `null` | JWT Admin; `{"name":null,"price":100000,"category_id":1}` | `400` | Từ chối `400`, không crash `500` | |
| **TC12b** | Biên `name` | `name` sai kiểu dữ liệu số (`12345`) | JWT Admin; `{"name":12345,"price":100000,"category_id":1}` | `400` | Từ chối `400` vì `name` phải là chuỗi `string` | |
| **TC13** | Biên `price` | `price` biên dương nhỏ nhất `1` (`> 0`) | JWT Admin; `{"name":"SP Giá 1đ","price":1,"category_id":1}` | `200` | Tạo thành công (`1 > 0`) | |
| **TC14** | Biên `price` | `price` giá trị lớn hợp lệ (`999,999,999`) | JWT Admin; `{"name":"SP Giá Lớn","price":999999999,"category_id":1}` | `200` | Tạo thành công, không tràn số | |
| **TC15** | Biên `price` | `price` đúng biên không hợp lệ `0` | JWT Admin; `{"name":"SP Giá 0","price":0,"category_id":1}` | `400` | Từ chối vì giá phải là số dương (`> 0`) | |
| **TC16** | Biên `price` | `price` biên âm `-1` | JWT Admin; `{"name":"SP Giá -1","price":-1,"category_id":1}` | `400` | Từ chối vì giá âm | |
| **TC17** | Biên `price` | `price` số âm lớn (`-500,000`) | JWT Admin; `{"name":"SP Giá Âm","price":-500000,"category_id":1}` | `400` | Từ chối vì giá âm | |
| **TC18** | Biên `price` | Thiếu trường `price` trong body | JWT Admin; `{"name":"SP Thiếu Giá","category_id":1}` | `400` | Từ chối, báo thiếu giá sản phẩm | |
| **TC19a** | Biên `price` | `price` sai kiểu dữ liệu chuỗi (`"abc"`) | JWT Admin; `{"name":"SP Sai Kiểu Giá","price":"abc","category_id":1}` | `400` | Từ chối `400`, không lưu `NaN` hay lỗi `500` | |
| **TC19b** | Biên `price` | `price` mang giá trị `null` | JWT Admin; `{"name":"SP Giá Null","price":null,"category_id":1}` | `400` | Từ chối `400`, không crash `500` | |
| **TC20** | Danh mục | `category_id` hợp lệ thuộc danh mục có sẵn (`1`) | JWT Admin; `{"name":"SP DM Hợp Lệ","price":200000,"category_id":1}` | `200` | Tạo thành công, gắn đúng `category_id = 1` | |
| **TC21** | Danh mục | `category_id` không tồn tại trong hệ thống (`99999`) | JWT Admin; `{"name":"SP DM Ảo","price":200000,"category_id":99999}` | `400` | Từ chối với mã `400 Bad Request` vì danh mục không có sẵn (`FR-15`) | |
| **TC22** | Danh mục | `category_id` số âm (`-1`) | JWT Admin; `{"name":"SP DM Âm","price":200000,"category_id":-1}` | `400` | Từ chối `400` vì `category_id` không hợp lệ | |
| **TC23** | Danh mục | Thiếu trường `category_id` trong body | JWT Admin; `{"name":"SP Thiếu DM","price":200000}` | `400` | Từ chối `400`, báo thiếu danh mục bắt buộc (`FR-15`) | |
| **TC24a** | Danh mục | `category_id` sai kiểu dữ liệu chuỗi (`"abc"`) | JWT Admin; `{"name":"SP Sai Kiểu DM","price":200000,"category_id":"abc"}` | `400` | Từ chối `400`, không lỗi `500` | |
| **TC24b** | Danh mục | `category_id` mang giá trị `null` | JWT Admin; `{"name":"SP DM Null","price":200000,"category_id":null}` | `400` | Từ chối `400`, không crash `500` | |
| **TC25** | Mô tả & Ảnh *(Requirement Gap)* | `imageUrl` sai định dạng URL (`"not-a-valid-url"`) | JWT Admin; `{"name":"SP Ảnh Sai","price":100000,"imageUrl":"not-a-valid-url","category_id":1}` | `200` | Ghi nhận là **khoảng trống yêu cầu** (SRS không ràng buộc định dạng URL), API chấp nhận lưu bình thường (`200`) | |
| **TC26** | Mô tả & Ảnh | `description` dài `1000` ký tự hợp lệ | JWT Admin; `{"name":"SP Mô Tả Dài","price":150000,"description":"<1000 ký tự>","category_id":1}` | `200` | Tạo thành công, lưu đầy đủ không lỗi `500` | |
| **TC27** | Bảo mật (`SEC-02`) | Gọi `POST /api/products` **không có** header `Authorization` | Không gửi Bearer token; body hợp lệ | `401` | Từ chối `401 Unauthorized` (`FR-12`, `SEC-02`) | |
| **TC28** | Bảo mật (`SEC-02`) | Gọi với JWT Token sai / giả mạo (`Bearer invalid.jwt.token`) | `Authorization: Bearer invalid.jwt.token`; body hợp lệ | `403` | Từ chối `403 Forbidden` vì token không hợp lệ (`FR-12`, `SEC-02`) | |
| **TC29** | Bảo mật (`SEC-03`) | **Leo thang đặc quyền:** Dùng JWT của **user thường (`role = 'user'`)** gọi `POST /api/products` | `Authorization: Bearer <userToken>`; body hợp lệ | `403` | Từ chối `403 Forbidden` — chỉ tài khoản `role = 'admin'` mới được thêm sản phẩm (`FR-12`, `SEC-03`) | |
| **TC30** | Bảo mật (`SEC-04`) | Stored XSS trong `name` (`<script>alert('xss')</script>`) | JWT Admin; `{"name":"<script>alert('xss')</script>","price":100000,"category_id":1}` | `200` | Lưu nguyên văn an toàn ở tầng API (`200`, `application/json`, không `500`); bảo mật XSS kiểm soát bằng escape ở tầng hiển thị UI | |
| **TC31** | Bảo mật (`SEC-04`) | Stored XSS trong `description` (`<img src=x onerror=alert(1)>`) | JWT Admin; `{"name":"SP XSS Desc","price":100000,"description":"<img src=x onerror=alert(1)>","category_id":1}` | `200` | Lưu nguyên văn an toàn ở tầng API (`200`, `application/json`, không `500`) | |
| **TC32** | Bảo mật (`SEC-04`) | XSS protocol trong `imageUrl` (`javascript:alert(1)`) | JWT Admin; `{"name":"SP XSS Img","price":100000,"imageUrl":"javascript:alert(1)","category_id":1}` | `200` | Lưu nguyên văn ở tầng API (`200`, không `500`); ghi nhận rủi ro cần chặn/escape khi render ảnh ở UI | |
| **TC33** | Bảo mật (`SEC-05`) | SQL Injection trong `name` (`"Laptop'; DROP TABLE products; --"`) | JWT Admin; `{"name":"Laptop'; DROP TABLE products; --","price":100000,"category_id":1}` → gọi `GET /api/products` | `200` | Lưu nguyên văn an toàn qua parameterized query (`200`), không thực thi SQL, bảng `products` vẫn nguyên vẹn (`SEC-05`) | |
| **TC34** | Lưu dữ liệu & Trạng thái | Kiểm tra lưu dữ liệu & kiểu số của `price` sau khi tạo (`POST` → `GET /api/products/:id`) *(lưu ý: kết quả kiểm tra kiểu số có thể phụ thuộc vào `id` chẵn/lẻ; xem thêm `TC39`)* | B1: Admin tạo SP mới (`id = <newId>`); B2: Gọi `GET /api/products/<newId>` | B1: `200`; B2: `200` | `GET /api/products/<newId>` trả về đúng 5 trường (`name`, `price`, `description`, `imageUrl`, `category_id`) **và `typeof price === 'number'`** | |
| **TC35** | Schema JSON | Kiểm tra JSON Schema phản hồi thành công | JWT Admin; body hợp lệ chuẩn | `200` | `Content-Type` chứa `application/json`; JSON object có `message` (string) và `id` (integer > 0) | |
| **TC36** | Schema JSON | Kiểm tra JSON Schema phản hồi lỗi | JWT Admin; body thiếu `name` và `price = -10` | `400` | `Content-Type` chứa `application/json`; JSON object có `error` hoặc `message` (string không rỗng), không trả HTML/stack trace | |


---

## 4. Bước 3 — 11 Test Case Mở rộng do Sinh viên bổ sung (`TC37`–`TC47`)

> **Lưu ý:** Cột **Kết quả thực tế** được để trống, chờ chạy thật trên Postman/Newman ở Bước 4.

| ID | Nhóm | Tên Test Case | Input / Kịch bản thực hiện | HTTP Mong đợi | Kết quả mong đợi & Assertions | Lý do AI bỏ sót | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **TC37** | Bảo mật (`SEC-03`, `FR-12`) | Dùng token user thường tạo sản phẩm rồi gọi `GET /api/products` (tự lọc) kiểm chứng dữ liệu | B1: Gửi `POST /api/products` với `Authorization: Bearer <userToken>` và tên duy nhất `"UserLeak_<runId>"`; B2: Gọi `GET /api/products` (không dùng `?search=`) rồi tự lọc theo `name === "UserLeak_<runId>"` | B1: `403`; B2: `200` (không tìm thấy) | B1 phải bị chặn `403 Forbidden`; B2 xác nhận danh sách sản phẩm **không** chứa `"UserLeak_<runId>"` (chứng minh không chèn dữ liệu trái phép) | `TC29` gốc của AI chỉ kiểm tra mã HTTP của `POST` mà không gọi `GET /api/products` để chứng minh tác động dữ liệu thật khi thiếu kiểm tra role. | |
| **TC38** | Bảo mật (`SEC-02`, `SEC-03`) | Không có token nhưng gửi thừa `"role": "admin"` trong body | Không header `Authorization`; `{"name":"NoAuth Admin","price":100000,"category_id":1,"role":"admin"}` | `401` | Từ chối `401 Unauthorized`; không được tin trường `role` trong body để vượt qua bước xác thực JWT | AI tách riêng kiểm tra thiếu token (`TC27`) mà không thử tấn công kết hợp gửi thừa trường `role: "admin"` trong body. | |
| **TC39** | Lưu dữ liệu & Kiểu số | Tạo 2 sản phẩm liên tiếp rồi đọc lại cả 2 (`GET /api/products/:id`) kiểm tra kiểu `price` | B1: Admin tạo SP 1 (`id1`, `price: 150000`) & SP 2 (`id2`, `price: 250000`); B2: Gọi `GET /api/products/<id1>` và `GET /api/products/<id2>` | `200` cả 4 bước | Cả 2 sản phẩm (cả `id` chẵn lẫn `id` lẻ) đều có `typeof price === 'number'` và giá trị khớp chính xác | `TC34` gốc của AI chỉ tạo & đọc lại 1 sản phẩm duy nhất, có thể bỏ sót lỗi trả sai kiểu dữ liệu `price` theo điều kiện chẵn/lẻ hoặc giữa các bản ghi liên tiếp. | |
| **TC40** | Toàn vẹn danh mục (`FR-15`) | Tạo với `category_id` không tồn tại (`99999`) rồi đối chiếu `GET /api/categories` và `GET /api/products` (tự lọc) | B1: Gọi `GET /api/categories` xác nhận `99999` không tồn tại; B2: Admin gửi `POST /api/products` với `name: "GhostCat_<runId>"`, `category_id: 99999`; B3: Gọi `GET /api/products` (không dùng `?search=`) rồi tự lọc theo `name === "GhostCat_<runId>"` | B2: `400`; B3: `200` (không tìm thấy) | B2 bị từ chối `400` và B3 xác nhận không có sản phẩm mồ côi gắn `category_id = 99999` bị lưu vào CSDL | `TC21` gốc chỉ kiểm mã trạng thái của `POST` mà chưa đối chiếu chéo với `GET /api/categories` và kiểm chứng không phát sinh bản ghi rác trên `GET /api/products`. | |
| **TC41** | Thiếu trường | Gửi body JSON rỗng hoàn toàn `{}` | JWT Admin; `{}` | `400` | Từ chối `400 Bad Request` dạng JSON, không tạo bản ghi rỗng và không crash `500` | AI tách thiếu từng trường riêng (`TC09`, `TC18`, `TC23`) nhưng bỏ sót trường hợp body rỗng hoàn toàn `{}` ở `FR-15`. | |
| **TC42** | Kiểu dữ liệu | Gửi `price` dạng chuỗi số (`"100000"`) | JWT Admin + `Content-Type: application/json`; `{"name":"SP Price Str","price":"100000","category_id":1}` | `400` | Từ chối `400 Bad Request` do sai kiểu dữ liệu (`string` thay vì `number`), tránh lưu chuỗi hoặc ép kiểu ngầm | AI chỉ kiểm chuỗi chữ cái `"abc"` (`TC19a`), bỏ sót chuỗi chứa chữ số `"100000"` dễ bị JavaScript/SQLite ép kiểu ngầm. | |
| **TC43** | Protocol / Header | Thiếu header `Content-Type: application/json` (gửi `text/plain`) | JWT Admin + `Content-Type: text/plain`; raw body `{"name":"Plain SP","price":100000,"category_id":1}` | `400` | Từ chối `400` dạng JSON sạch, không crash `500` lộ HTML stack trace `TypeError` | AI mặc định mọi request đều có `Content-Type: application/json` chuẩn, bỏ sót lỗi middleware Express khi thiếu/sai header. | |
| **TC44** | Protocol / Payload | Gửi body JSON lỗi cú pháp (Malformed JSON) | JWT Admin + `Content-Type: application/json`; raw body `{"name":"Broken SP","price":100000,` | `400` | Trả `400 Bad Request` dạng `application/json`, không trả `text/html` lộ stack trace `SyntaxError` | AI chỉ sinh test ở mức giá trị từng trường, bỏ qua lỗi parse cấu trúc JSON ở tầng middleware. | |
| **TC45** | Biên `price` | Giá số thập phân dương nhỏ (`0.5`) và giá cực lớn (`999999999999999`) | B1: Admin tạo SP với `price: 0.5` rồi gọi `GET /api/products/:id`; B2: Admin tạo SP với `price: 999999999999999` rồi gọi `GET /api/products/:id` | `200` | Tách rõ 2 assertion: (1) **Kiểm tra giá trị:** `Number(data.price) === 0.5` (không bị làm tròn về `0`) và `Number(data.price) === 999999999999999` (không tràn số); (2) **Kiểm tra kiểu số:** `typeof data.price === 'number'` | AI chỉ kiểm biên số nguyên (`1`, `0`, `-1`, `999,999,999`), bỏ sót biên số thập phân `(0, 1)` và biên cực lớn tiệm cận `Number.MAX_SAFE_INTEGER`. | |
| **TC46** | Bảo mật (`SEC-03`, `FR-12`) | Dùng token user thường gọi **`PUT /api/products/:id`** sửa sản phẩm Admin vừa tạo | B1: Admin tạo SP (`id = <pId>`); B2: User thường (`userToken`) gọi `PUT /api/products/<pId>` với `{"name":"Hacked","price":1,"category_id":1}` | B2: `403` | Bị chặn `403 Forbidden` — user thường không được sửa sản phẩm của Admin (`FR-12`, `SEC-03`) | AI chỉ test `POST /api/products`, bỏ sót kiểm tra tính nhất quán phân quyền Admin ở thao tác sửa (`PUT`). | |
| **TC47** | Bảo mật (`SEC-03`, `FR-12`) | Dùng token user thường gọi **`DELETE /api/products/:id`** xóa sản phẩm Admin vừa tạo | Tiếp nối SP Admin vừa tạo (`id = <pId>`); User thường (`userToken`) gọi `DELETE /api/products/<pId>` | `403` | Bị chặn `403 Forbidden` — user thường không được xóa sản phẩm (`FR-12`, `SEC-03`) | AI chỉ test `POST /api/products`, bỏ sót kiểm tra tính nhất quán phân quyền Admin ở thao tác xóa (`DELETE`). | |
