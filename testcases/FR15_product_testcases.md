# API 3 — FR-15 (& FR-12): Admin thêm sản phẩm mới (`POST /api/products`)

> **Nguồn đặc tả:** `eshop-sut/README.md` (FR-12, FR-15, SEC-01–SEC-07) và `eshop-sut/api_specification.md` (Mục 3.3).  
> **Endpoint:** `POST http://localhost:3000/api/products`  
> **Headers:** `Content-Type: application/json`, `Authorization: Bearer <adminToken>`, `X-Student-Id: {StudentID}`  
> **Trạng thái:** Bước 1 — Sinh phân tích EP/BVA và 36 test case bằng AI (chưa kiểm duyệt / chưa thực thi).

---

## 1. Phân tích Phân vùng Tương đương (EP), Giá trị Biên (BVA) & Bảo mật

### 1.1. Tham số `name` (Tên sản phẩm — bắt buộc, tối đa 255 ký tự)
| Phân vùng / Biên | Loại | Mô tả | Giá trị đại diện / Biên |
| :--- | :---: | :--- | :--- |
| **EP-N1** | Hợp lệ | Chuỗi tên sản phẩm chuẩn (ASCII / Tiếng Việt có dấu) | `"Laptop Gaming ASUS"`, `"Áo Khoác Gió Cao Cấp"` |
| **BVA-N1** | Hợp lệ (Biên dưới) | Độ dài đúng `1` ký tự | `"A"` |
| **BVA-N2** | Hợp lệ (Biên trên) | Độ dài đúng `255` ký tự | `"a" * 255` |
| **BVA-N3** | Không hợp lệ (Biên trên + 1) | Độ dài `256` ký tự (`> 255`) | `"a" * 256` |
| **EP-N2** | Không hợp lệ | Thiếu trường `name`, rỗng `""`, toàn khoảng trắng `"   "`, `null`, sai kiểu số | *(thiếu)*, `""`, `"   "`, `null`, `12345` |
| **SEC-N1** | Bảo mật (`SEC-04`, `SEC-05`) | Payload Stored XSS và SQL Injection trong `name` | `"<script>alert('xss')</script>"`, `"Laptop'; DROP TABLE products; --"` |

### 1.2. Tham số `price` (Giá — bắt buộc, số dương `> 0`)
| Phân vùng / Biên | Loại | Mô tả | Giá trị đại diện / Biên |
| :--- | :---: | :--- | :--- |
| **BVA-P1** | Hợp lệ (Biên dương nhỏ nhất) | Số nguyên dương `1` (`> 0`) | `1` |
| **EP-P1** | Hợp lệ | Giá chuẩn & giá lớn hợp lệ | `100000`, `999999999` |
| **BVA-P2** | Không hợp lệ (Đúng biên 0) | `price = 0` (không phải số dương) | `0` |
| **BVA-P3** | Không hợp lệ (Biên âm -1 & âm lớn) | Giá âm `< 0` | `-1`, `-500000` |
| **EP-P2** | Không hợp lệ | Thiếu trường `price`, `null` hoặc sai kiểu chuỗi | *(thiếu)*, `"abc"`, `null` |

### 1.3. Tham số `category_id` (Danh mục — bắt buộc, thuộc danh sách có sẵn)
| Phân vùng | Loại | Mô tả | Giá trị đại diện |
| :--- | :---: | :--- | :--- |
| **EP-C1** | Hợp lệ | ID danh mục đang tồn tại trong `GET /api/categories` | `1` |
| **EP-C2** | Không hợp lệ | ID danh mục không tồn tại trong CSDL | `99999` |
| **EP-C3** | Không hợp lệ | ID bằng `0` hoặc số âm | `0`, `-1` |
| **EP-C4** | Không hợp lệ | Thiếu `category_id`, `null`, hoặc sai kiểu chuỗi | *(thiếu)*, `"abc"`, `null` |

### 1.4. Tham số `description` & `imageUrl` (Tùy chọn & Bảo mật)
| Tham số | Phân vùng | Loại | Giá trị đại diện |
| :--- | :--- | :---: | :--- |
| `description` | Hợp lệ (có nội dung, rỗng, thiếu, dài 1000 ký tự) | Hợp lệ | `"Mô tả chi tiết"`, `""`, *(bỏ qua)*, `"m" * 1000` |
| `description` | Stored XSS (`SEC-04`) | Bảo mật | `"<img src=x onerror=alert(1)>"` |
| `imageUrl` | URL `http://`/`https://` hợp lệ, rỗng, bỏ qua | Hợp lệ | `"https://example.com/img.png?v=1"`, `""`, *(bỏ qua)* |
| `imageUrl` | Sai định dạng URL / XSS `javascript:` (`SEC-04`) | Không hợp lệ | `"not-a-valid-url"`, `"javascript:alert(1)"` |

### 1.5. Xác thực & Phân quyền (`FR-12`, `SEC-02`, `SEC-03`)
- **Hợp lệ:** JWT hợp lệ có `role = 'admin'`.
- **Không hợp lệ:** Không có header `Authorization` (`401`), JWT sai/giả mạo (`401`/`403`), JWT hợp lệ nhưng thuộc tài khoản user thường `role = 'user'` (`403 Forbidden` — chống leo thang đặc quyền `SEC-03`).

---

## 2. Bộ 36 Test Case cho `POST /api/products` (Bước 1 — AI Generated)

> **Lưu ý:** Cột **Kết quả thực tế** được để trống, chờ kiểm duyệt (Audit), mở rộng (Extend) và chạy thật trên Postman.

| ID | Nhóm | Tên Test Case | Input Body & Header (tóm tắt) | HTTP Mong đợi | Kết quả mong đợi & Assertions | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **TC01** | Hợp lệ | Admin thêm sản phẩm hợp lệ đầy đủ 5 trường | JWT Admin; `{"name":"Laptop Gaming ASUS","price":25000000,"description":"Core i7","imageUrl":"http://example.com/laptop.jpg","category_id":1}` | `200` / `201` | Tạo thành công, trả về JSON chứa `message` và `id` nguyên dương | |
| **TC02** | Hợp lệ | Admin thêm sản phẩm với tên & mô tả tiếng Việt Unicode | JWT Admin; `{"name":"Áo Khoác Gió Cao Cấp","price":450000,"description":"Chống nước 100%","imageUrl":"https://example.com/ao.png","category_id":1}` | `200` / `201` | Tạo thành công, bảo toàn tiếng Việt Unicode | |
| **TC03** | Hợp lệ | Chỉ truyền 3 trường bắt buộc (`name`, `price`, `category_id`) | JWT Admin; `{"name":"Chuột Không Dây","price":350000,"category_id":1}` | `200` / `201` | Tạo thành công khi bỏ qua `description` và `imageUrl` | |
| **TC04** | Hợp lệ | `description` và `imageUrl` là chuỗi rỗng `""` | JWT Admin; `{"name":"Bàn Phím Cơ","price":1200000,"description":"","imageUrl":"","category_id":1}` | `200` / `201` | Tạo thành công | |
| **TC05** | Hợp lệ | `imageUrl` dạng `https://` có query string | JWT Admin; `{"name":"Tai Nghe BT","price":890000,"description":"ANC","imageUrl":"https://cdn.example.com/img.png?w=600&q=80","category_id":1}` | `200` / `201` | Tạo thành công | |
| **TC06** | Biên `name` | `name` biên dưới đúng 1 ký tự (`"A"`) | JWT Admin; `{"name":"A","price":100000,"category_id":1}` | `200` / `201` | Tạo thành công | |
| **TC07** | Biên `name` | `name` đúng biên trên 255 ký tự (`"a"*255`) | JWT Admin; `{"name":"<255 ký tự>","price":100000,"category_id":1}` | `200` / `201` | Tạo thành công, lưu trọn vẹn 255 ký tự | |
| **TC08** | Biên `name` | `name` vượt biên trên 256 ký tự (`"a"*256`) | JWT Admin; `{"name":"<256 ký tự>","price":100000,"category_id":1}` | `400` | Từ chối vì vượt giới hạn tối đa 255 ký tự (`FR-15`) | |
| **TC09** | Biên `name` | Thiếu trường `name` trong body | JWT Admin; `{"price":100000,"category_id":1}` | `400` | Từ chối, báo thiếu tên sản phẩm | |
| **TC10** | Biên `name` | `name` là chuỗi rỗng `""` | JWT Admin; `{"name":"","price":100000,"category_id":1}` | `400` | Từ chối, không chấp nhận tên rỗng | |
| **TC11** | Biên `name` | `name` chỉ chứa khoảng trắng `"   "` | JWT Admin; `{"name":"   ","price":100000,"category_id":1}` | `400` | Từ chối, không chấp nhận tên toàn khoảng trắng | |
| **TC12** | Biên `name` | `name` là `null` hoặc sai kiểu số (`12345`) | JWT Admin; `{"name":null,"price":100000,"category_id":1}` | `400` | Từ chối `400`, không crash `500` | |
| **TC13** | Biên `price` | `price` biên dương nhỏ nhất `1` (`> 0`) | JWT Admin; `{"name":"SP Giá 1đ","price":1,"category_id":1}` | `200` / `201` | Tạo thành công (`1 > 0`) | |
| **TC14** | Biên `price` | `price` giá trị lớn hợp lệ (`999,999,999`) | JWT Admin; `{"name":"SP Giá Lớn","price":999999999,"category_id":1}` | `200` / `201` | Tạo thành công, không tràn số | |
| **TC15** | Biên `price` | `price` đúng biên không hợp lệ `0` | JWT Admin; `{"name":"SP Giá 0","price":0,"category_id":1}` | `400` | Từ chối vì giá phải là số dương (`> 0`) | |
| **TC16** | Biên `price` | `price` biên âm `-1` | JWT Admin; `{"name":"SP Giá -1","price":-1,"category_id":1}` | `400` | Từ chối vì giá âm | |
| **TC17** | Biên `price` | `price` số âm lớn (`-500,000`) | JWT Admin; `{"name":"SP Giá Âm","price":-500000,"category_id":1}` | `400` | Từ chối vì giá âm | |
| **TC18** | Biên `price` | Thiếu trường `price` trong body | JWT Admin; `{"name":"SP Thiếu Giá","category_id":1}` | `400` | Từ chối, báo thiếu giá sản phẩm | |
| **TC19** | Biên `price` | `price` sai kiểu dữ liệu (`"abc"` hoặc `null`) | JWT Admin; `{"name":"SP Sai Kiểu Giá","price":"abc","category_id":1}` | `400` | Từ chối `400`, không lưu `NaN` hay lỗi `500` | |
| **TC20** | Danh mục | `category_id` hợp lệ thuộc danh mục có sẵn (`1`) | JWT Admin; `{"name":"SP DM Hợp Lệ","price":200000,"category_id":1}` | `200` / `201` | Tạo thành công, gắn đúng `category_id = 1` | |
| **TC21** | Danh mục | `category_id` không tồn tại trong hệ thống (`99999`) | JWT Admin; `{"name":"SP DM Ảo","price":200000,"category_id":99999}` | `400` / `404` | Từ chối vì danh mục không có sẵn (`FR-15`) | |
| **TC22** | Danh mục | `category_id` bằng `0` hoặc số âm (`-1`) | JWT Admin; `{"name":"SP DM Âm","price":200000,"category_id":-1}` | `400` | Từ chối vì `category_id` không hợp lệ | |
| **TC23** | Danh mục | Thiếu trường `category_id` trong body | JWT Admin; `{"name":"SP Thiếu DM","price":200000}` | `400` | Từ chối, báo thiếu danh mục bắt buộc (`FR-15`) | |
| **TC24** | Danh mục | `category_id` sai kiểu dữ liệu (`"abc"` hoặc `null`) | JWT Admin; `{"name":"SP Sai Kiểu DM","price":200000,"category_id":"abc"}` | `400` | Từ chối `400`, không lỗi `500` | |
| **TC25** | Mô tả & Ảnh | `imageUrl` sai định dạng URL (`"not-a-valid-url"`) | JWT Admin; `{"name":"SP Ảnh Sai","price":100000,"imageUrl":"not-a-valid-url","category_id":1}` | `400` | Từ chối URL không hợp lệ *(hoặc ghi nhận giả định ở bước Audit nếu spec không ép định dạng URL)* | |
| **TC26** | Mô tả & Ảnh | `description` dài `1000` ký tự hợp lệ | JWT Admin; `{"name":"SP Mô Tả Dài","price":150000,"description":"<1000 ký tự>","category_id":1}` | `200` / `201` | Tạo thành công, lưu đầy đủ không lỗi `500` | |
| **TC27** | Bảo mật (`SEC-02`) | Gọi `POST /api/products` **không có** header `Authorization` | Không gửi Bearer token; body hợp lệ | `401` | Từ chối `401 Unauthorized` (`FR-12`, `SEC-02`) | |
| **TC28** | Bảo mật (`SEC-02`) | Gọi với JWT Token sai / giả mạo (`Bearer invalid.jwt.token`) | `Authorization: Bearer invalid.jwt.token`; body hợp lệ | `401` / `403` | Từ chối token không hợp lệ (`FR-12`, `SEC-02`) | |
| **TC29** | Bảo mật (`SEC-03`) | **Leo thang đặc quyền:** Dùng JWT của **user thường (`role = 'user'`)** gọi `POST /api/products` | `Authorization: Bearer <userToken>`; body hợp lệ | `403` | Từ chối `403 Forbidden` — chỉ tài khoản `role = 'admin'` mới được thêm sản phẩm (`FR-12`, `SEC-03`) | |
| **TC30** | Bảo mật (`SEC-04`) | Stored XSS trong `name` (`<script>alert('xss')</script>`) | JWT Admin; `{"name":"<script>alert('xss')</script>","price":100000,"category_id":1}` | `400` | Từ chối hoặc sanitize an toàn, không trả `text/html` | |
| **TC31** | Bảo mật (`SEC-04`) | Stored XSS trong `description` (`<img src=x onerror=alert(1)>`) | JWT Admin; `{"name":"SP XSS Desc","price":100000,"description":"<img src=x onerror=alert(1)>","category_id":1}` | `400` | Từ chối hoặc sanitize an toàn | |
| **TC32** | Bảo mật (`SEC-04`) | XSS protocol trong `imageUrl` (`javascript:alert(1)`) | JWT Admin; `{"name":"SP XSS Img","price":100000,"imageUrl":"javascript:alert(1)","category_id":1}` | `400` | Từ chối scheme `javascript:` nguy hiểm | |
| **TC33** | Bảo mật (`SEC-05`) | SQL Injection trong `name` (`"Laptop'; DROP TABLE products; --"`) | JWT Admin; `{"name":"Laptop'; DROP TABLE products; --","price":100000,"category_id":1}` → gọi `GET /api/products` | `200` / `400` (không `500`) | Không thực thi SQL, bảng `products` vẫn nguyên vẹn, không lộ lỗi SQLite (`SEC-05`) | |
| **TC34** | Lưu dữ liệu & Trạng thái | Kiểm tra lưu dữ liệu bền vững sau khi tạo (`POST` → `GET /api/products/:id`) | B1: Admin tạo SP mới (`id = <newId>`); B2: Gọi `GET /api/products/<newId>` | B1: `200`/`201`; B2: `200` | `GET /api/products/<newId>` trả về đúng `name`, `price`, `description`, `imageUrl`, `category_id` vừa tạo | |
| **TC35** | Schema JSON | Kiểm tra JSON Schema phản hồi thành công | JWT Admin; body hợp lệ chuẩn | `200` / `201` | `Content-Type` chứa `application/json`; JSON object có `message` (string) và `id` (integer > 0) | |
| **TC36** | Schema JSON | Kiểm tra JSON Schema phản hồi lỗi | JWT Admin; body thiếu `name` và `price = -10` | `400` | `Content-Type` chứa `application/json`; JSON object có `error` hoặc `message` (string không rỗng), không trả HTML/stack trace | |
