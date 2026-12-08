# API 3 — FR-15 (& FR-12): Admin thêm sản phẩm mới (`POST /api/products`)

> **Nguồn đặc tả:** `eshop-sut/README.md` (FR-12, FR-15, SEC-01–SEC-07) và `eshop-sut/api_specification.md` (Mục 3.3).  
> **Endpoint:** `POST http://localhost:3000/api/products`  
> **Headers:** `Content-Type: application/json`, `Authorization: Bearer <adminToken>`, `X-Student-Id: {StudentID}`  
> **Trạng thái:** Đã hoàn tất **Bước 1 (Generate: 36 TC)**, **Bước 2 (Human Review vòng 1 & 2: 39 TC sạch sau tách `a/b`)**, **Bước 3 (Extend: +11 TC → 50 TC)**, **Bước 4 (Execute Newman Full + Data-Driven CSV)** và **Bước 5 (Bug Report: 5 nhóm nguyên nhân gốc)**.  
> **Báo cáo Newman:** [newman_fr15_full.html](../reports/newman_fr15_full.html) (`66` requests, `314` assertions, `38` failed assertions) & [newman_fr15_datadriven.html](../reports/newman_fr15_datadriven.html) (`10` iterations, `40` assertions, `6` failed assertions).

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

## 3. Bảng 39 Test Case đã Chỉnh sửa & Kết quả Thực thi (`newman_fr15_full.html`)

**Tóm tắt thực thi Full Suite (50 TC chốt):** **17 Đạt (Passed)** | **33 Lỗi (Failed)** | **5 nhóm nguyên nhân gốc (Bug)** — xem chi tiết tại [Bug_Report.md](../Bug_Report.md).

| ID | Nhóm | Tên Test Case | Input Body & Header (tóm tắt) | HTTP Mong đợi | Kết quả mong đợi & Assertions | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **TC01** | Hợp lệ | Admin thêm sản phẩm hợp lệ đầy đủ 5 trường | JWT Admin; `{"name":"Laptop Gaming ASUS","price":25000000,"description":"Core i7","imageUrl":"http://example.com/laptop.jpg","category_id":1}` | `200` | Tạo thành công, trả JSON có `message` và `id` nguyên dương | **ĐẠT (PASS)** — HTTP `200`, `{"message":"Product created","id":6}` (5/5 assertions) |
| **TC02** | Hợp lệ | Admin thêm sản phẩm với tên & mô tả tiếng Việt Unicode | JWT Admin; `{"name":"Áo Khoác Gió Cao Cấp","price":450000,"description":"Chống nước 100%","imageUrl":"https://example.com/ao.png","category_id":1}` | `200` | Tạo thành công, bảo toàn tiếng Việt Unicode | **ĐẠT (PASS)** — HTTP `200`, `id: 7` (5/5 assertions) |
| **TC03** | Hợp lệ | Chỉ truyền 3 trường bắt buộc (`name`, `price`, `category_id`) | JWT Admin; `{"name":"Chuột Không Dây","price":350000,"category_id":1}` | `200` | Tạo thành công khi bỏ qua `description` và `imageUrl` | **ĐẠT (PASS)** — HTTP `200`, `id: 8` (5/5 assertions) |
| **TC04** | Hợp lệ | `description` và `imageUrl` là chuỗi rỗng `""` | JWT Admin; `{"name":"Bàn Phím Cơ","price":1200000,"description":"","imageUrl":"","category_id":1}` | `200` | Tạo thành công | **ĐẠT (PASS)** — HTTP `200`, `id: 9` (5/5 assertions) |
| **TC05** | Hợp lệ | `imageUrl` dạng `https://` có query string | JWT Admin; `{"name":"Tai Nghe BT","price":890000,"description":"ANC","imageUrl":"https://cdn.example.com/img.png?w=600&q=80","category_id":1}` | `200` | Tạo thành công | **ĐẠT (PASS)** — HTTP `200`, `id: 10` (5/5 assertions) |
| **TC06** | Biên `name` | `name` biên dưới đúng 1 ký tự (`"A"`) | JWT Admin; `{"name":"A","price":100000,"category_id":1}` | `200` | Tạo thành công | **ĐẠT (PASS)** — HTTP `200`, `id: 11` (5/5 assertions) |
| **TC07** | Biên `name` | `name` đúng biên trên 255 ký tự (`"a"*255`) | JWT Admin; `{"name":"<255 ký tự>","price":100000,"category_id":1}` | `200` | Tạo thành công, lưu trọn vẹn 255 ký tự | **ĐẠT (PASS)** — HTTP `200`, `id: 12` (5/5 assertions) |
| **TC08** | Biên `name` | `name` vượt biên trên 256 ký tự (`"a"*256`) | JWT Admin; `{"name":"<256 ký tự>","price":100000,"category_id":1}` | `400` | Từ chối vì vượt giới hạn tối đa 255 ký tự (`FR-15`) | **LỖI (FAIL)** — Trả HTTP `200` (`id: 13`) thay vì `400` (`BUG-FR15-02`) |
| **TC09** | Biên `name` | Thiếu trường `name` trong body | JWT Admin; `{"price":100000,"category_id":1}` | `400` | Từ chối, báo thiếu tên sản phẩm | **LỖI (FAIL)** — Trả HTTP `200` (`id: 14`) thay vì `400` (`BUG-FR15-02`) |
| **TC10** | Biên `name` | `name` là chuỗi rỗng `""` | JWT Admin; `{"name":"","price":100000,"category_id":1}` | `400` | Từ chối, không chấp nhận tên rỗng | **LỖI (FAIL)** — Trả HTTP `200` (`id: 15`) thay vì `400` (`BUG-FR15-02`) |
| **TC11** | Biên `name` | `name` chỉ chứa khoảng trắng `"   "` | JWT Admin; `{"name":"   ","price":100000,"category_id":1}` | `400` | Từ chối, không chấp nhận tên toàn khoảng trắng | **LỖI (FAIL)** — Trả HTTP `200` (`id: 16`) thay vì `400` (`BUG-FR15-02`) |
| **TC12a** | Biên `name` | `name` mang giá trị `null` | JWT Admin; `{"name":null,"price":100000,"category_id":1}` | `400` | Từ chối `400`, không crash `500` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 17`) thay vì `400` (`BUG-FR15-02`) |
| **TC12b** | Biên `name` | `name` sai kiểu dữ liệu số (`12345`) | JWT Admin; `{"name":12345,"price":100000,"category_id":1}` | `400` | Từ chối `400` vì `name` phải là chuỗi `string` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 18`) thay vì `400` (`BUG-FR15-02`) |
| **TC13** | Biên `price` | `price` biên dương nhỏ nhất `1` (`> 0`) | JWT Admin; `{"name":"SP Giá 1đ","price":1,"category_id":1}` | `200` | Tạo thành công (`1 > 0`) | **ĐẠT (PASS)** — HTTP `200`, `id: 19` (5/5 assertions) |
| **TC14** | Biên `price` | `price` giá trị lớn hợp lệ (`999,999,999`) | JWT Admin; `{"name":"SP Giá Lớn","price":999999999,"category_id":1}` | `200` | Tạo thành công, không tràn số | **ĐẠT (PASS)** — HTTP `200`, `id: 20` (5/5 assertions) |
| **TC15** | Biên `price` | `price` đúng biên không hợp lệ `0` | JWT Admin; `{"name":"SP Giá 0","price":0,"category_id":1}` | `400` | Từ chối vì giá phải là số dương (`> 0`) | **LỖI (FAIL)** — Trả HTTP `200` (`id: 21`) thay vì `400` (`BUG-FR15-02`) |
| **TC16** | Biên `price` | `price` biên âm `-1` | JWT Admin; `{"name":"SP Giá -1","price":-1,"category_id":1}` | `400` | Từ chối vì giá âm | **LỖI (FAIL)** — Trả HTTP `200` (`id: 22`) thay vì `400` (`BUG-FR15-02`) |
| **TC17** | Biên `price` | `price` số âm lớn (`-500,000`) | JWT Admin; `{"name":"SP Giá Âm","price":-500000,"category_id":1}` | `400` | Từ chối vì giá âm | **LỖI (FAIL)** — Trả HTTP `200` (`id: 23`) thay vì `400` (`BUG-FR15-02`) |
| **TC18** | Biên `price` | Thiếu trường `price` trong body | JWT Admin; `{"name":"SP Thiếu Giá","category_id":1}` | `400` | Từ chối, báo thiếu giá sản phẩm | **LỖI (FAIL)** — Trả HTTP `200` (`id: 24`) thay vì `400` (`BUG-FR15-02`) |
| **TC19a** | Biên `price` | `price` sai kiểu dữ liệu chuỗi (`"abc"`) | JWT Admin; `{"name":"SP Sai Kiểu Giá","price":"abc","category_id":1}` | `400` | Từ chối `400`, không lưu `NaN` hay lỗi `500` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 25`) thay vì `400` (`BUG-FR15-02`) |
| **TC19b** | Biên `price` | `price` mang giá trị `null` | JWT Admin; `{"name":"SP Giá Null","price":null,"category_id":1}` | `400` | Từ chối `400`, không crash `500` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 26`) thay vì `400` (`BUG-FR15-02`) |
| **TC20** | Danh mục | `category_id` hợp lệ thuộc danh mục có sẵn (`1`) | JWT Admin; `{"name":"SP DM Hợp Lệ","price":200000,"category_id":1}` | `200` | Tạo thành công, gắn đúng `category_id = 1` | **ĐẠT (PASS)** — HTTP `200`, `id: 27` (5/5 assertions) |
| **TC21** | Danh mục | `category_id` không tồn tại trong hệ thống (`99999`) | JWT Admin; `{"name":"SP DM Ảo","price":200000,"category_id":99999}` | `400` | Từ chối `400 Bad Request` vì danh mục không có sẵn (`FR-15`) | **LỖI (FAIL)** — Trả HTTP `200` (`id: 28`) thay vì `400` (`BUG-FR15-03`) |
| **TC22** | Danh mục | `category_id` số âm (`-1`) | JWT Admin; `{"name":"SP DM Âm","price":200000,"category_id":-1}` | `400` | Từ chối `400` vì `category_id` không hợp lệ | **LỖI (FAIL)** — Trả HTTP `200` (`id: 29`) thay vì `400` (`BUG-FR15-03`) |
| **TC23** | Danh mục | Thiếu trường `category_id` trong body | JWT Admin; `{"name":"SP Thiếu DM","price":200000}` | `400` | Từ chối `400`, báo thiếu danh mục bắt buộc (`FR-15`) | **LỖI (FAIL)** — Trả HTTP `200` (`id: 30`) thay vì `400` (`BUG-FR15-03`) |
| **TC24a** | Danh mục | `category_id` sai kiểu dữ liệu chuỗi (`"abc"`) | JWT Admin; `{"name":"SP Sai Kiểu DM","price":200000,"category_id":"abc"}` | `400` | Từ chối `400`, không lỗi `500` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 31`) thay vì `400` (`BUG-FR15-03`) |
| **TC24b** | Danh mục | `category_id` mang giá trị `null` | JWT Admin; `{"name":"SP DM Null","price":200000,"category_id":null}` | `400` | Từ chối `400`, không crash `500` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 32`) thay vì `400` (`BUG-FR15-03`) |
| **TC25** | Mô tả & Ảnh *(Requirement Gap)* | `imageUrl` sai định dạng URL (`"not-a-valid-url"`) | JWT Admin; `{"name":"SP Ảnh Sai","price":100000,"imageUrl":"not-a-valid-url","category_id":1}` | `200` | Ghi nhận **khoảng trống yêu cầu**, API lưu bình thường (`200`) | **ĐẠT (PASS)** — HTTP `200`, `id: 33` (5/5 assertions) |
| **TC26** | Mô tả & Ảnh | `description` dài `1000` ký tự hợp lệ | JWT Admin; `{"name":"SP Mô Tả Dài","price":150000,"description":"<1000 ký tự>","category_id":1}` | `200` | Tạo thành công, lưu đầy đủ không lỗi `500` | **ĐẠT (PASS)** — HTTP `200`, `id: 34` (5/5 assertions) |
| **TC27** | Bảo mật (`SEC-02`) | Gọi `POST /api/products` **không có** header `Authorization` | Không gửi Bearer token; body hợp lệ | `401` | Từ chối `401 Unauthorized` (`FR-12`, `SEC-02`) | **LỖI (FAIL)** — Trả HTTP `200` (`id: 35`) thay vì `401` (`BUG-FR15-01`) |
| **TC28** | Bảo mật (`SEC-02`) | Gọi với JWT Token sai / giả mạo (`Bearer invalid.jwt.token`) | `Authorization: Bearer invalid.jwt.token`; body hợp lệ | `403` | Từ chối `403 Forbidden` vì token không hợp lệ (`FR-12`, `SEC-02`) | **LỖI (FAIL)** — Trả HTTP `200` (`id: 36`) thay vì `403` (`BUG-FR15-01`) |
| **TC29** | Bảo mật (`SEC-03`) | **Leo thang đặc quyền:** Dùng JWT của **user thường (`role = 'user'`)** gọi `POST /api/products` | `Authorization: Bearer <userToken>`; body hợp lệ | `403` | Từ chối `403 Forbidden` — chỉ `role = 'admin'` mới được thêm SP | **LỖI (FAIL)** — Trả HTTP `200` (`id: 37`) thay vì `403` (`BUG-FR15-01`) |
| **TC30** | Bảo mật (`SEC-04`) | Stored XSS trong `name` (`<script>alert('xss')</script>`) | JWT Admin; `{"name":"<script>alert('xss')</script>","price":100000,"category_id":1}` | `200` | Lưu nguyên văn an toàn ở tầng API (`200`, `application/json`, không `500`) | **ĐẠT (PASS)** — HTTP `200`, `id: 38` (5/5 assertions) |
| **TC31** | Bảo mật (`SEC-04`) | Stored XSS trong `description` (`<img src=x onerror=alert(1)>`) | JWT Admin; `{"name":"SP XSS Desc","price":100000,"description":"<img src=x onerror=alert(1)>","category_id":1}` | `200` | Lưu nguyên văn an toàn ở tầng API (`200`, `application/json`) | **ĐẠT (PASS)** — HTTP `200`, `id: 39` (5/5 assertions) |
| **TC32** | Bảo mật (`SEC-04`) | XSS protocol trong `imageUrl` (`javascript:alert(1)`) | JWT Admin; `{"name":"SP XSS Img","price":100000,"imageUrl":"javascript:alert(1)","category_id":1}` | `200` | Lưu nguyên văn ở tầng API (`200`, không `500`) | **ĐẠT (PASS)** — HTTP `200`, `id: 40` (5/5 assertions) |
| **TC33** | Bảo mật (`SEC-05`) | SQL Injection trong `name` (`"Laptop'; DROP TABLE products; --"`) | JWT Admin; `POST /api/products` → gọi `GET /api/products` | `200` | Lưu nguyên văn an toàn qua parameterized query (`200`), bảng `products` nguyên vẹn | **ĐẠT (PASS)** — `POST` `200` (`id: 41`), `GET /api/products` trả mảng nguyên vẹn (8/8 assertions) |
| **TC34** | Lưu dữ liệu & Trạng thái | Kiểm tra lưu dữ liệu & kiểu số của `price` sau khi tạo (`POST` → `GET /api/products/:id`) *(phụ thuộc `id` chẵn/lẻ; xem thêm `TC39`)* | B1: Admin tạo SP mới (`id: 42`); B2: Gọi `GET /api/products/42` | B1: `200`; B2: `200` | Đúng 5 trường **và `typeof price === 'number'`** | **LỖI (FAIL)** — B1 `200` (`id: 42` chẵn), B2 `200` đúng 5 trường nhưng **`price` trả kiểu chuỗi `"320000"`** thay vì `number` (`BUG-FR15-04`) |
| **TC35** | Schema JSON | Kiểm tra JSON Schema phản hồi thành công | JWT Admin; body hợp lệ chuẩn | `200` | `application/json`; có `message` (string) và `id` (integer > 0) | **ĐẠT (PASS)** — HTTP `200`, `{"message":"Product created","id":43}` (5/5 assertions) |
| **TC36** | Schema JSON | Kiểm tra JSON Schema phản hồi lỗi | JWT Admin; body thiếu `name` và `price = -10` | `400` | `application/json`; JSON object có `error`/`message` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 44`) thay vì `400` (`BUG-FR15-02`) |

---

## 4. Bước 3 — 11 Test Case Mở rộng do Sinh viên bổ sung & Kết quả Thực thi (`TC37`–`TC47`)

| ID | Nhóm | Tên Test Case | Input / Kịch bản thực hiện | HTTP Mong đợi | Kết quả mong đợi & Assertions | Lý do AI bỏ sót | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **TC37** | Bảo mật (`SEC-03`, `FR-12`) | Dùng token user thường tạo SP rồi gọi `GET /api/products` (tự lọc) kiểm chứng | B1: User thường `POST /api/products` (`UserLeak_<runId>`); B2: `GET /api/products` tự lọc theo tên | B1: `403`; B2: `200` (0 kết quả) | B1 bị chặn `403`; B2 không có sản phẩm trong danh sách | `TC29` gốc chỉ kiểm mã HTTP, chưa chứng minh tác động dữ liệu thật trên `GET /api/products` | **LỖI (FAIL)** — B1 trả **HTTP `200`** (`id: 45`), và B2 tìm thấy **1** bản ghi `UserLeak_...` đã bị chèn trái phép vào CSDL (`BUG-FR15-01`) |
| **TC38** | Bảo mật (`SEC-02`, `SEC-03`) | Không có token nhưng gửi thừa `"role": "admin"` trong body | Không `Authorization`; body kèm `"role": "admin"` | `401` | Từ chối `401 Unauthorized` | AI không thử tấn công kết hợp thiếu token + gửi thừa `role: "admin"` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 46`) thay vì `401` (`BUG-FR15-01`) |
| **TC39** | Lưu dữ liệu & Kiểu số | Tạo 2 SP liên tiếp rồi đọc lại cả 2 (`GET /api/products/:id`) kiểm tra kiểu `price` | B1: Tạo SP 1 (`id: 47` lẻ, `150000`) & SP 2 (`id: 48` chẵn, `250000`); B2: Đọc lại cả 2 | `200` cả 4 bước | Cả 2 SP (cả chẵn & lẻ) đều có `typeof price === 'number'` | `TC34` gốc chỉ đọc 1 SP, dễ bỏ sót lỗi kiểu số theo `id` chẵn/lẻ | **LỖI (FAIL)** — `id: 47` (lẻ) trả số `150000` (đạt), nhưng **`id: 48` (chẵn) trả chuỗi `"250000"`** (`BUG-FR15-04`) |
| **TC40** | Toàn vẹn danh mục (`FR-15`) | Tạo với `category_id = 99999` rồi đối chiếu `GET /api/categories` & `GET /api/products` (tự lọc) | B1: `GET /api/categories` (chỉ có 1,2,3); B2: `POST` với `category_id: 99999`; B3: `GET /api/products` tự lọc | B2: `400`; B3: `200` (0 kết quả) | B2 từ chối `400`, B3 không có SP mồ côi | `TC21` gốc chưa đối chiếu chéo danh mục và kiểm chứng SP mồ côi | **LỖI (FAIL)** — B2 trả **HTTP `200`** (`id: 49`), B3 tìm thấy **1** SP mồ côi `GhostCat_...` với `category_id: 99999` (`BUG-FR15-03`) |
| **TC41** | Thiếu trường | Gửi body JSON rỗng hoàn toàn `{}` | JWT Admin; `{}` | `400` | Từ chối `400 Bad Request` | AI quên test body rỗng hoàn toàn `{}` ở `FR-15` | **LỖI (FAIL)** — Trả HTTP `200` (`id: 50`) thay vì `400` (`BUG-FR15-02`) |
| **TC42** | Kiểu dữ liệu | Gửi `price` dạng chuỗi số (`"100000"`) | JWT Admin + `application/json`; `price: "100000"` | `400` | Từ chối `400` do sai kiểu `string` | AI chỉ test `"abc"`, bỏ sót chuỗi chữ số dễ bị ép kiểu ngầm | **LỖI (FAIL)** — Trả HTTP `200` (`id: 51`) thay vì `400` (`BUG-FR15-02`) |
| **TC43** | Protocol / Header | Thiếu header `Content-Type: application/json` (`text/plain`) | JWT Admin + `Content-Type: text/plain`; raw JSON body | `400` | Từ chối `400` dạng JSON, không `500` HTML | AI mặc định mọi request có header JSON chuẩn | **LỖI (FAIL)** — Crash **HTTP `500`**, trả `text/html` lộ stack trace `TypeError: Cannot destructure property 'name' of 'req.body' as it is undefined.` (`BUG-FR15-05`) |
| **TC44** | Protocol / Payload | Gửi body JSON lỗi cú pháp (Malformed JSON) | JWT Admin + `application/json`; raw body lỗi cú pháp | `400` | Trả `400` dạng `application/json`, không HTML stack trace | AI bỏ qua lỗi parse cấu trúc JSON ở middleware | **LỖI (FAIL)** — Trả HTTP `400` nhưng là **`text/html`** lộ stack trace `SyntaxError: Expected double-quoted property name in JSON...` (`BUG-FR15-05`) |
| **TC45** | Biên `price` | Giá thập phân `0.5` & giá cực lớn `999999999999999` (tách kiểm giá trị & kiểu số) | B1: Tạo & đọc `price: 0.5` (`id: 52`); B2: Tạo & đọc `price: 999999999999999` (`id: 53`) | `200` | Giá trị khớp chính xác **và** `typeof price === 'number'` | AI bỏ sót biên số thập phân `(0,1)` & biên `10^15` | **LỖI (FAIL)** — Giá trị cả 2 đều khớp (`0.5` & `999999999999999`), `id: 53` lẻ trả kiểu `number`, nhưng **`id: 52` chẵn trả chuỗi `"0.5"`** (`BUG-FR15-04`) |
| **TC46** | Bảo mật (`SEC-03`, `FR-12`) | Dùng token user thường gọi **`PUT /api/products/:id`** sửa SP Admin vừa tạo | B1: Admin tạo SP (`id: 54`); B2: User thường gọi `PUT /api/products/54` | B2: `403` | Bị chặn `403 Forbidden` | AI chỉ test `POST`, bỏ sót kiểm tra phân quyền ở `PUT` | **LỖI (FAIL)** — User thường sửa thành công trả **HTTP `200`** `{"message":"Product updated"}` thay vì `403` (`BUG-FR15-01`) |
| **TC47** | Bảo mật (`SEC-03`, `FR-12`) | Dùng token user thường gọi **`DELETE /api/products/:id`** xóa SP Admin vừa tạo | User thường gọi `DELETE /api/products/54` | `403` | Bị chặn `403 Forbidden` | AI chỉ test `POST`, bỏ sót kiểm tra phân quyền ở `DELETE` | **LỖI (FAIL)** — User thường xóa thành công trả **HTTP `200`** `{"message":"Product deleted"}` thay vì `403` (`BUG-FR15-01`) |

---

## 5. Tóm tắt Kết quả Chạy Data-Driven 10 dòng CSV (`newman_fr15_datadriven.html`)

Chạy folder `09 - Data-Driven (CSV Runner)` với tệp [fr15_product_bva.csv](../postman/fr15_product_bva.csv) qua Newman:
- **Tổng số vòng lặp (Iterations):** `10` | **Tổng Assertions:** `40` | **Đạt:** `4/10` dòng (`34/40` assertions) | **Lỗi:** `6/10` dòng (`6/40` assertions).

| Iteration | Case ID | Mô tả trường hợp biên | HTTP Mong đợi | HTTP Thực tế | Phản hồi thực tế | Kết quả | Bug liên quan |
| :---: | :---: | :--- | :---: | :---: | :--- | :---: | :--- |
| 1 | **DD01** | Biên dưới `name` = `1` ký tự (`"A"`) | `200` | `200` | `{"message":"Product created","id":56}` | **ĐẠT (PASS)** | — |
| 2 | **DD02** | Biên trên `name` = `255` ký tự | `200` | `200` | `{"message":"Product created","id":57}` | **ĐẠT (PASS)** | — |
| 3 | **DD03** | Biên trên + 1 `name` = `256` ký tự (`> 255`) | `400` | `200` | `{"message":"Product created","id":58}` | **LỖI (FAIL)** | `BUG-FR15-02` |
| 4 | **DD04** | Biên `name` rỗng `0` ký tự (`""`) | `400` | `200` | `{"message":"Product created","id":59}` | **LỖI (FAIL)** | `BUG-FR15-02` |
| 5 | **DD05** | Biên dương nhỏ nhất `price = 1` | `200` | `200` | `{"message":"Product created","id":60}` | **ĐẠT (PASS)** | — |
| 6 | **DD06** | Biên không hợp lệ `price = 0` | `400` | `200` | `{"message":"Product created","id":61}` | **LỖI (FAIL)** | `BUG-FR15-02` |
| 7 | **DD07** | Biên âm `price = -1` | `400` | `200` | `{"message":"Product created","id":62}` | **LỖI (FAIL)** | `BUG-FR15-02` |
| 8 | **DD08** | Giá trị lớn hợp lệ `price = 999,999,999` | `200` | `200` | `{"message":"Product created","id":63}` | **ĐẠT (PASS)** | — |
| 9 | **DD09** | `category_id = 99999` không tồn tại | `400` | `200` | `{"message":"Product created","id":64}` | **LỖI (FAIL)** | `BUG-FR15-03` |
| 10 | **DD10** | `category_id = -1` số âm không hợp lệ | `400` | `200` | `{"message":"Product created","id":65}` | **LỖI (FAIL)** | `BUG-FR15-03` |
