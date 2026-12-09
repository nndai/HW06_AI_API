# Báo cáo Kiểm thử API (HW06-AI) — Hệ thống EShop

## 1. Giới thiệu, Phạm vi & Tóm tắt Kết quả Kiểm thử
- **Sinh viên thực hiện:** Nguyễn Ngọc Đại — **MSSV:** `23120226`
- **Kho lưu trữ GitHub công khai:** https://github.com/nndai/HW06_AI_API
- **SUT:** EShop Backend API (`http://localhost:3000`, Node.js + Express + SQLite)
- **Tài liệu đặc tả tham chiếu:** `eshop-sut/README.md` (SRS) và `eshop-sut/api_specification.md` (API Specification), bao gồm các yêu cầu bảo mật `SEC-01`–`SEC-07`.
- **3 API được chọn (đảm bảo 1 API mỗi Pool A, B, C):**
  1. **Pool A — FR-01:** Đăng ký tài khoản — `POST /api/register`
  2. **Pool B — FR-09:** Áp dụng mã giảm giá — `POST /api/apply-coupon`
  3. **Pool C — FR-15 (& FR-12):** Admin thêm sản phẩm mới — `POST /api/products`

### Bảng tổng hợp kết quả kiểm thử 3 API (đồng bộ từ [HW06_API_TestCases_Summary.xlsx](./testcases/HW06_API_TestCases_Summary.xlsx))

| API / Feature | Pool | Endpoint | AI sinh (sau Audit) | Mở rộng (Extend) | Tổng thực thi | Passed | Failed | Tỷ lệ Pass | Số Bug gốc |
| :--- | :---: | :--- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **API 1 — FR-01** | Pool A | `POST /api/register` | 36 | 10 | 46 | 10 | 36 | 21.7% | 5 ([#1](https://github.com/nndai/HW06_AI_API/issues/1)–[#5](https://github.com/nndai/HW06_AI_API/issues/5)) |
| **API 2 — FR-09** | Pool B | `POST /api/apply-coupon` | 36 | 11 | 47 | 21 | 26 | 44.7% | 7 ([#6](https://github.com/nndai/HW06_AI_API/issues/6)–[#12](https://github.com/nndai/HW06_AI_API/issues/12)) |
| **API 3 — FR-15** | Pool C | `POST /api/products` | 39 *(36 gốc tách a/b)* | 11 | 50 | 17 | 33 | 34.0% | 5 ([#13](https://github.com/nndai/HW06_AI_API/issues/13)–[#17](https://github.com/nndai/HW06_AI_API/issues/17)) |
| **Tổng cộng (3 API)** | **A+B+C** | **3 Endpoints** | **111** | **32** | **143** | **48** | **95** | **33.6%** | **17** |

### Bảng tổng hợp chạy Data-Driven CSV (30 dòng biên)

| API | File CSV | Số dòng (Iterations) | Passed | Failed | Báo cáo Newman HTML |
| :--- | :--- | :---: | :---: | :---: | :--- |
| **API 1 — FR-01** | [fr01_register_bva.csv](./postman/fr01_register_bva.csv) | 10 | 4 | 6 | [newman_fr01_datadriven.html](./reports/newman_fr01_datadriven.html) |
| **API 2 — FR-09** | [fr09_coupon_bva.csv](./postman/fr09_coupon_bva.csv) | 10 | 6 | 4 | [newman_fr09_datadriven.html](./reports/newman_fr09_datadriven.html) |
| **API 3 — FR-15** | [fr15_product_bva.csv](./postman/fr15_product_bva.csv) | 10 | 4 | 6 | [newman_fr15_datadriven.html](./reports/newman_fr15_datadriven.html) |
| **Tổng cộng CSV** | **3 file CSV** | **30** | **14** | **16** | **3 báo cáo HTML** |

---

## 2. API 1 — Đăng ký tài khoản (`FR-01` — `POST /api/register`)

### 2.1. Phân tích đặc tả, phân vùng tương đương & giá trị biên
- Đã hoàn tất phân tích EP & BVA cho 3 tham số `name`, `email`, `password` theo `FR-01` và `SEC-01`–`SEC-07`. Chi tiết tại [FR01_register_testcases.md](./testcases/FR01_register_testcases.md).

### 2.2. Bộ test case do AI sinh (Bước 1 — Generate)
- Đã sinh **36 test case** (`TC01`–`TC36`) chia thành 7 nhóm: Hợp lệ (6), Thiếu trường/rỗng/null (7), Sai định dạng email (6), Phân vùng & biên mật khẩu (9), Trùng email (3), Trạng thái sau đăng ký & bảo mật (3), Kiểm tra cấu trúc JSON trả về (2).
- Chi tiết bảng test case đầy đủ tại [FR01_register_testcases.md](./testcases/FR01_register_testcases.md).

### 2.3. Kiểm duyệt bởi con người (Bước 2 — Audit: VALID / INVALID / INCOMPLETE)
- Kết quả kiểm duyệt 36 test case gốc: **25 `VALID`**, **10 `INCOMPLETE`** (`TC03, TC11–TC13, TC23, TC29–TC31, TC33, TC36`), **1 `INVALID`** (`TC34`).
- Các chỉnh sửa chính đã chốt:
  - Chốt mã **`409 Conflict`** duy nhất cho các trường hợp trùng email (`TC29`–`TC31`).
  - Chốt mã **`200 OK`** kèm `user.role === "user"` khi truyền thừa `"role": "admin"` (`TC33`).
  - Tách lỗi sai định dạng email khỏi SQL Injection (`TC34`) và bổ sung SQLi trên trường `name` (`TC38`).
  - Tách riêng nhóm **Thiếu trường** (`TC07`–`TC10`) với nhóm **Rỗng / Null** (`TC11`–`TC13`).
  - Ghi chú rõ giả định độ dài `name` (≥ 1 ký tự) và `password` (hỗ trợ ≥ 64 ký tự); giữ nhất quán 3 trường theo `api_specification.md` (không thêm TC thiếu `confirmPassword` trả `400`).

### 2.4. Mở rộng test case (Bước 3 — Extend: +10 TC)
- Đã bổ sung **10 test case mở rộng** (`TC37`–`TC46`) đúng phạm vi `POST /api/register` kèm giải thích lý do AI bỏ sót: kiểm tra lưu mật khẩu không plaintext qua login & profile (`SEC-01`), SQLi ở `name` (`SEC-05`), XSS ở `name` (`SEC-04`), thiếu `Content-Type`, JSON lỗi cú pháp, sai kiểu số, sai kiểu mảng/object, mật khẩu chứa khoảng trắng, đọc lại hồ sơ sau đăng ký (`register → login → users/me`), và race condition gửi 2 request song song cùng email.
- **Tổng số test case chốt cho FR-01:** **46 test case** (đã thực thi đầy đủ trên Postman + Newman). Chi tiết tại [FR01_register_testcases.md](./testcases/FR01_register_testcases.md).

### 2.5. Thực thi & Kết quả Newman (Bước 4 — Execute)
- Tài nguyên thực thi:
  - Collection: [FR01_Register.postman_collection.json](./postman/FR01_Register.postman_collection.json)
  - Environment local (`http://localhost:3000`, `studentId`): [EShop_Local.postman_environment.json](./postman/EShop_Local.postman_environment.json)
  - Dữ liệu Data-Driven CSV (10 dòng biên): [fr01_register_bva.csv](./postman/fr01_register_bva.csv)
- Kết quả chạy **Full Suite** ([newman_fr01_full.html](./reports/newman_fr01_full.html)):
  - Thực thi **46 test case chốt** (56 requests tổng cộng, 370 assertions, 49 failed assertions, thời gian chạy `5.2s`, trung bình `10ms/request`).
  - Kết quả theo test case: **10 Đạt (Passed)** (`TC01`–`TC06`, `TC22`, `TC23`, `TC35`, `TC38`) | **36 Lỗi (Failed)**.
- Kết quả chạy **Data-Driven CSV 10 dòng biên** ([newman_fr01_datadriven.html](./reports/newman_fr01_datadriven.html)):
  - `10` iterations, `40` assertions, **4/10 dòng Đạt** (`DD01`–`DD04`), **6/10 dòng Lỗi** (`DD05`–`DD10`), thời gian chạy `1003ms` (trung bình `14ms/request`).

### 2.6. Lỗi phát hiện (Bước 5 — Bugs)
- Đã tổng hợp toàn bộ kết quả lỗi của API 1 thành **5 nhóm nguyên nhân gốc (root causes)** tại [Bug_Report.md](./Bug_Report.md):
  1. **`BUG-FR01-01` (Critical — `SEC-01`):** Lưu mật khẩu dạng plaintext và rò rỉ trực tiếp trong phản hồi `/api/login` và `/api/users/me` *(tự mở rộng phát hiện)*.
  2. **`BUG-FR01-02` (High — `FR-01`):** Hoàn toàn thiếu input validation trên `POST /api/register` (thiếu trường, rỗng/null, sai email, mật khẩu yếu, sai kiểu dữ liệu).
  3. **`BUG-FR01-03` (High — `FR-01`):** Không kiểm tra trùng lặp Email và thiếu ràng buộc `UNIQUE` (tuần tự, khác hoa/thường và song song `TC46`).
  4. **`BUG-FR01-04` (High — `SEC-04`):** Chấp nhận và lưu trực tiếp payload Stored XSS (`<script>`) trong trường `name` *(tự mở rộng phát hiện)*.
  5. **`BUG-FR01-05` (Medium):** Thiếu xử lý `Content-Type` (`text/plain` → `500`) và Malformed JSON (`400` trả HTML stack trace) *(tự mở rộng phát hiện)*.

---

## 3. API 2 — Áp dụng mã giảm giá (`FR-09` — `POST /api/apply-coupon`)

### 3.1. Phân tích đặc tả, 5 điều kiện (C1–C5), EP & BVA
- Đã hoàn tất phân tích 5 điều kiện bắt buộc (`C1` mã tồn tại/`is_active`, `C2` hạn sử dụng, `C3` ngưỡng `total_amount >= min_order_amount`, `C4` JWT hợp lệ, `C5` số lần dùng `< max_uses_per_user`), 4 mã mẫu (`SAVE10`, `BIGBUY`, `VIP100`, `EXPIRED`) và công thức tính giảm giá (`percent`/`fixed`). Chi tiết tại [FR09_coupon_testcases.md](./testcases/FR09_coupon_testcases.md).

### 3.2. Bộ test case do AI sinh (Bước 1 — Generate)
- Đã sinh **36 test case** (`TC01`–`TC36`) chia thành 8 nhóm: Hợp lệ & công thức tính tiền giảm (7), Biên tổng tiền tối thiểu C3 (8), Mã tồn tại & trạng thái `is_active` C1 (4), Hạn sử dụng C2 (3), Giới hạn số lần dùng C5 (4), Xác thực & bảo mật C4/IDOR/SQLi (5), Thiếu trường & sai kiểu dữ liệu (3), Kiểm tra cấu trúc JSON trả về (2).
- Chi tiết bảng test case đầy đủ tại [FR09_coupon_testcases.md](./testcases/FR09_coupon_testcases.md).

### 3.3. Kiểm duyệt (Bước 2 — Human Review / Audit) & Mở rộng (Bước 3 — Extend)
- **Kết quả kiểm duyệt 36 test case gốc (sau 2 vòng Human Review):** **19 `VALID`**, **17 `INCOMPLETE`**, **0 `INVALID`**.
- **Các chỉnh sửa & giả định đã chốt qua 2 vòng Human Review:**
  - *Vòng 1:* Chốt giả định mã giảm giá **phân biệt hoa/thường**, làm tròn xuống (`Math.floor`) ở `TC04` & `TC10`; chốt mã HTTP duy nhất `404` (`TC06`–`TC07`, `TC16`, `TC18`, `TC30`), `401` (`TC27`–`TC28`), `400` (`TC23`, `TC25`, `TC29`, `TC31`, `TC34`); ghi chú `TC17` (`is_active = 0`) không tạo/tắt được qua API Admin.
  - *Vòng 2 (7 điểm siết chặt bổ sung):*
    1. `TC44` kiểm tra rõ thông báo lỗi chứa từ `"hết hạn"` / `"expired"` (không chỉ kiểm mã `400`) để tránh pass nhầm sang lỗi ngưỡng tiền.
    2. Chuyển `TC21` sang nhóm **Tổ hợp ngưỡng & hạn dùng (C2 + C3)** cho đồng nhất với `TC44`.
    3. Chốt mã **`404`** cho `TC17` (`is_active = 0`) và bổ sung giả định **danh tính lấy từ JWT Token, không tin `user_id` trong body**.
    4. Ghi rõ điều kiện tiên quyết ở `TC29`: **User B chưa từng dùng mã `SAVE10`**.
    5. Bổ sung bước chuẩn bị gọi API ghi nhận lượt dùng (`coupon_usage`) cho nhóm test hết lượt & IDOR (`TC23`–`TC26`, `TC42`–`TC43`).
    6. Tách `TC46` thành 2 test case độc lập: `TC46` (thiếu `Content-Type: application/json`) và `TC47` (gửi `total_amount` dạng chuỗi `"500000"`) để không gộp hai lỗi.
    7. Chốt duy nhất mã **`200`** kèm `discount_amount === 0` cho `TC37`.
- **Mở rộng (Bước 3 — Extend: +11 TC):** `TC37`–`TC47` kèm lý do AI bỏ sót. **Tổng số test case chốt cho FR-09: 47 TC** (đã thực thi đầy đủ trên Postman + Newman). Chi tiết tại [FR09_coupon_testcases.md](./testcases/FR09_coupon_testcases.md).

### 3.4. Thực thi (Bước 4 — Execute) & Lỗi phát hiện (Bước 5 — Bugs)
- Tài nguyên thực thi:
  - Collection: [FR09_ApplyCoupon.postman_collection.json](./postman/FR09_ApplyCoupon.postman_collection.json)
  - Environment dùng chung: [EShop_Local.postman_environment.json](./postman/EShop_Local.postman_environment.json)
  - Dữ liệu Data-Driven CSV (10 dòng biên): [fr09_coupon_bva.csv](./postman/fr09_coupon_bva.csv)
- Kết quả chạy **Full Suite** ([newman_fr09_full.html](./reports/newman_fr09_full.html)):
  - Thực thi **47 test case chốt** (`82` requests tổng cộng, `374` assertions, `40` failed assertions).
  - Kết quả theo test case: **21 Đạt (Passed)** | **26 Lỗi (Failed)**.
- Kết quả chạy **Data-Driven CSV 10 dòng biên** ([newman_fr09_datadriven.html](./reports/newman_fr09_datadriven.html)):
  - `10` iterations, `40` assertions, **6/10 dòng Đạt**, **4/10 dòng Lỗi** (`DD01`, `DD03`, `DD04`, `DD06`, `7` failed assertions).
- **Lỗi phát hiện (7 nhóm nguyên nhân gốc tại [Bug_Report.md](./Bug_Report.md)):**
  1. **`BUG-FR09-01` (Critical):** Sai nghiêm trọng công thức `percent` (không chia `100`, `SAVE10` cho `discount = -4,500,000` / `final = 5,000,000`, `0%` thành miễn phí `final = 0`).
  2. **`BUG-FR09-02` (High):** Lỗi biên off-by-one ngưỡng tối thiểu (`<=` thay vì `<`, từ chối `total_amount == min_order_amount` ở `TC08`, `TC11`, `TC13`, `TC44`, `DD01/04/06`).
  3. **`BUG-FR09-03` (Critical):** Thiếu xác thực JWT (C4 / `SEC-02`) và lỗ hổng IDOR tin `user_id` trong body (`TC27`–`TC29`, `TC31`, `TC40`–`TC43`).
  4. **`BUG-FR09-04` (High):** Không giới hạn `max_uses_per_user` (C5 — `TC23b`, `TC25`).
  5. **`BUG-FR09-05` (High):** Không chặn âm `final_amount` (`-300,000`) khi `fixed > total_amount` *(tự mở rộng `TC39`)*.
  6. **`BUG-FR09-06` (Medium):** Bỏ lọt `expired_at` sai định dạng chữ cái (`Invalid Date` — *tự mở rộng `TC45`*).
  7. **`BUG-FR09-07` (Medium):** Crash `500` HTML khi thiếu `Content-Type: application/json` (`TC46`) và chấp nhận `total_amount` dạng chuỗi (`TC47`) *(tự mở rộng)*.

---

## 4. API 3 — Admin thêm sản phẩm mới (`FR-15` & `FR-12` — `POST /api/products`)

### 4.1. Phân tích đặc tả, phân vùng tương đương, giá trị biên & bảo mật
- Đã hoàn tất phân tích EP/BVA cho 5 tham số (`name` tối đa 255 ký tự, `price > 0`, `category_id` thuộc danh mục có sẵn, `description`, `imageUrl`) và các yêu cầu bảo mật `FR-12`, `SEC-01`–`SEC-07` (thiếu token, token sai, user thường gọi API admin, XSS, SQLi). Chi tiết tại [FR15_product_testcases.md](./testcases/FR15_product_testcases.md).

### 4.2. Bộ test case do AI sinh (Bước 1 — Generate)
- Đã sinh **36 test case** (`TC01`–`TC36`) chia thành 9 nhóm: Hợp lệ (5), Biên `name` (7), Biên `price` (7), Danh mục `category_id` (5), `description` & `imageUrl` (2), Bảo mật `SEC-02`/`SEC-03` (3), Bảo mật XSS/SQLi `SEC-04`/`SEC-05` (4), Lưu dữ liệu sau tạo (1), và JSON Schema Validation (2).
- Chi tiết bảng test case đầy đủ tại [FR15_product_testcases.md](./testcases/FR15_product_testcases.md).

### 4.3. Kiểm duyệt (Bước 2 — Human Review / Audit) & Mở rộng (Bước 3 — Extend)
- **Kết quả kiểm duyệt 36 test case gốc:** **12 `VALID`**, **20 `INCOMPLETE`**, **4 `INVALID`** (`TC25`, `TC30`–`TC32`).
- **Các chỉnh sửa & giả định đã chốt:**
  - Chốt duy nhất mã **`200 OK`** cho các trường hợp tạo thành công (thay vì `200 / 201`), **`400`** cho danh mục không tồn tại (`TC21`), **`401`** cho thiếu token (`TC27`), **`403`** cho token sai (`TC28`) và user thường gọi API Admin (`TC29`).
  - Đổi kỳ vọng các TC XSS (`TC30`–`TC32`) và SQLi (`TC33`) ở tầng API sang **`200 OK`** lưu nguyên văn an toàn (XSS xử lý escape ở tầng hiển thị UI theo `SEC-04`, SQL dùng parameterized query theo `SEC-05`).
  - Ghi nhận `imageUrl` sai định dạng (`TC25`) là **khoảng trống yêu cầu (requirement gap)**, không ép trả `400` mà kỳ vọng `200`.
  - Tách riêng các TC gộp `null` và sai kiểu dữ liệu (`TC12a/b`, `TC19a/b`, `TC24a/b` → **39 TC sạch** sau Audit).
  - Bổ sung kiểm tra kiểu số (`typeof price === 'number'`) cho trường `price` khi gọi `GET /api/products/:id` ở `TC34` *(kèm ghi chú có thể phụ thuộc `id` chẵn/lẻ)*.
  - *Rà soát bổ sung vòng 2 (5 điểm):* thu hẹp Giả định số 3 chỉ áp dụng cho `POST /api/products` (không suy rộng cho `GET /api/products?search=`); chốt mã `200` và tách assertion giá trị vs kiểu số cho `TC45`; đổi bước xác minh `TC37` & `TC40` sang gọi `GET /api/products` (không dùng `?search=`) rồi tự lọc; tách `TC46` thành `TC46` (`PUT`) và `TC47` (`DELETE`).
- **Mở rộng (Bước 3 — Extend: +11 TC):** `TC37`–`TC47` kèm lý do AI bỏ sót. **Tổng số test case chốt cho FR-15: 50 TC** (39 TC sau Audit + 11 TC Mở rộng). Chi tiết tại [FR15_product_testcases.md](./testcases/FR15_product_testcases.md).

### 4.4. Thực thi (Bước 4 — Execute) & Lỗi phát hiện (Bước 5 — Bugs)
- Tài nguyên thực thi:
  - Collection: [FR15_CreateProduct.postman_collection.json](./postman/FR15_CreateProduct.postman_collection.json)
  - Environment dùng chung: [EShop_Local.postman_environment.json](./postman/EShop_Local.postman_environment.json)
  - Dữ liệu Data-Driven CSV (10 dòng biên): [fr15_product_bva.csv](./postman/fr15_product_bva.csv)
- Kết quả chạy **Full Suite** ([newman_fr15_full.html](./reports/newman_fr15_full.html)):
  - Thực thi **50 test case chốt** (`66` requests tổng cộng, `314` assertions, `38` failed assertions).
  - Kết quả theo test case: **17 Đạt (Passed)** | **33 Lỗi (Failed)**.
- Kết quả chạy **Data-Driven CSV 10 dòng biên** ([newman_fr15_datadriven.html](./reports/newman_fr15_datadriven.html)):
  - `10` iterations, `40` assertions, **4/10 dòng Đạt** (`DD01`, `DD02`, `DD05`, `DD08`), **6/10 dòng Lỗi** (`DD03`, `DD04`, `DD06`, `DD07`, `DD09`, `DD10`).
- **Lỗi phát hiện (5 nhóm nguyên nhân gốc tại [Bug_Report.md](./Bug_Report.md)):**
  1. **`BUG-FR15-01` (Critical — `FR-12`, `SEC-02`, `SEC-03`):** Thiếu hoàn toàn xác thực JWT và phân quyền Admin trên cả 3 thao tác `POST`, `PUT`, `DELETE /api/products` (`TC27`–`TC29`, `TC37`–`TC38`, `TC46`–`TC47`).
  2. **`BUG-FR15-02` (High — `FR-15`):** Thiếu hoàn toàn validation cho `name` (≤ 255 ký tự) và `price` (> 0, kiểu số) (`TC08`–`TC12b`, `TC15`–`TC19b`, `TC36`, `TC41`–`TC42`, `DD03`–`DD04`, `DD06`–`DD07`).
  3. **`BUG-FR15-03` (High — `FR-15`):** Không kiểm tra tồn tại & ràng buộc khóa ngoại `category_id`, cho phép lưu sản phẩm mồ côi (`TC21`–`TC24b`, `TC40`, `DD09`–`DD10`).
  4. **`BUG-FR15-04` (High):** Trả sai kiểu dữ liệu trường `price` (`string` thay vì `number`) trên `GET /api/products/:id` đối với mọi sản phẩm có `id` chẵn (`TC34`, `TC39`, `TC45` — *phát hiện nhờ Human Review & tự mở rộng*).
  5. **`BUG-FR15-05` (Medium):** Crash `500` trả HTML stack trace khi gửi `Content-Type: text/plain` (`TC43`) và trả HTML `SyntaxError` khi gửi Malformed JSON (`TC44`) *(tự mở rộng)*.

---

## 5. Các tính năng Postman đã sử dụng & Bằng chứng `X-Student-Id`
1. **Workspaces:** Quản lý tập trung toàn bộ Collection & Environment trong workspace cá nhân (`Đại Nguyễn Ngọc's Workspace`).
2. **Collections & Folders:** Tổ chức 4 Collection độc lập (`FR01_Register`, `FR09_ApplyCoupon`, `FR15_CreateProduct`, `CI_API_Gate`) chia folder rõ ràng theo nhóm kiểm thử (Setup, Valid, EP/BVA, Security, Schema, Extended, Data-Driven).
3. **Environments & Variables:** Dùng chung file môi trường local [EShop_Local.postman_environment.json](./postman/EShop_Local.postman_environment.json) (`baseUrl = http://localhost:3000`, `studentId = 23120226`, `adminToken`, `userAToken`, `userBToken`, `fr15UserToken`, các biến động `runId`/`couponRunId`/`prodRunId` và ID thực thể tạo động).
4. **Collection-level Pre-request Scripts & Postman Console:** Tự động tạo mã chạy duy nhất chống trùng dữ liệu, tự động `upsert` header `X-Student-Id: 23120226` từ biến môi trường và ghi log ra **Postman Console** làm bằng chứng thực thi.
5. **Request-level Pre-request Scripts (`pm.sendRequest`):** Gửi request song song tạo race condition (`FR-01 TC46`), tự đăng ký/đăng nhập user sạch để cách ly giới hạn lượt dùng (`FR-09`), và tự đăng nhập Admin khi chạy Data-Driven độc lập (`FR-15`).
6. **Test Scripts & Assertions (Chai BDD):** Kiểm tra mã HTTP, thời gian phản hồi `< 2000ms`, header `Content-Type`, JSON Schema, công thức nghiệp vụ, kiểm tra kiểu dữ liệu (`typeof price === 'number'`), kiểm tra không lộ `password` và lưu token trước assertion trong `try/catch` để tránh lỗi `401` dây chuyền.
7. **Data-Driven Testing (Collection Runner / Newman `-d` với CSV):** 3 file CSV 10 dòng biên (`fr01_register_bva.csv`, `fr09_coupon_bva.csv`, `fr15_product_bva.csv` — tổng 30 iterations) sử dụng `pm.iterationData`.
8. **Newman CLI & `newman-reporter-htmlextra`:** Xuất 6 báo cáo HTML trực quan trong thư mục `reports/` và tích hợp chạy tự động trong GitHub Actions CI/CD.
9. **Tổng hợp Excel:** Xuất toàn bộ **143 test case**, 30 dòng CSV và 17 nhóm Bug tại [HW06_API_TestCases_Summary.xlsx](./testcases/HW06_API_TestCases_Summary.xlsx).

### Bằng chứng Pre-request Script gắn header `X-Student-Id: 23120226` (Postman Console)
![Bằng chứng header X-Student-Id trong Postman Console](./screenshots/postman.png)

---

## 6. Tích hợp CI/CD

![HW06 API Testing Pipeline](https://github.com/nndai/HW06_AI_API/actions/workflows/api-tests.yml/badge.svg)

- **Workflow:** [.github/workflows/api-tests.yml](./.github/workflows/api-tests.yml) — GitHub Actions tự `checkout` bài làm, clone & khởi động EShop SUT tại `http://localhost:3000`, chạy **CI API Gate** (quyết định Pass/Fail) + 3 bộ full 143 TC, rồi upload toàn bộ báo cáo HTML làm **Artifact** (`if: always()`, giữ 14 ngày).
- **2 lần chạy mẫu (đã chạy thật bằng `git push`):**

| Mẫu | Commit | Workflow Run | Kết quả |
| :--- | :--- | :---: | :--- |
| **All-Passing** | [`1cf19e2`](https://github.com/nndai/HW06_AI_API/commit/1cf19e2) | [Run #4](https://github.com/nndai/HW06_AI_API/actions/runs/48136654563) | ✅ Success — 15/15 assertion pass, artifact 204 KB |
| **1 Test Case Failing** | [`d61c37e`](https://github.com/nndai/HW06_AI_API/commit/d61c37e) | [Run #3](https://github.com/nndai/HW06_AI_API/actions/runs/48134482891) | ❌ Failure — đúng 1 assertion fail (`SAVE10`: `expected -4500000 to deeply equal 50000` → bug [#6](https://github.com/nndai/HW06_AI_API/issues/6)) |

**Run #4 — All Passing ✅** (5 request · 10 test-script · 15/15 assertion pass · 31s · artifact `newman-html-reports` 204 KB)

![CI/CD Run #4 — Success](screenshots/cicd/run_passing_summary.png)

![CI/CD Run #4 — toàn bộ step xanh (checkout → clone SUT → start backend → Newman gate → full suites → upload artifact)](screenshots/cicd/run_passing_steps.png)

**Run #3 — 1 test case failing ❌** (thêm `CI-06`: 6 request · 18 assertion · 1 failed · `exit code 1` · artifact 205 KB vẫn được upload)

![CI/CD Run #3 — Failure](screenshots/cicd/run_failing_full.png)

![CI/CD Run #3 — Log Newman: expected -4500000 to deeply equal 50000](screenshots/cicd/run_failing_newman_log.png)

- Chi tiết cấu hình từng bước, log Newman của run đỏ và danh sách artifact: xem [CICD_Report.md](./CICD_Report.md).

---

## 7. Thiết kế Trình sinh Test API bằng AI (Agent Skill — Bloom G9.5)

**Mục tiêu:** biến quy trình thủ công "đọc spec → nghĩ test → chạy → ghi bug" thành **một skill tái sử dụng được** cho bất kỳ endpoint nào, có phân định rõ **AI làm gì** và **con người quyết định gì**.

Sơ đồ quy trình do sinh viên tự thiết kế và vẽ bằng Mermaid: [`agent_skill/diagram.md`](./agent_skill/diagram.md).

**Video demo Agent Skill (YouTube, chế độ Unlisted):** https://youtu.be/vqRuOjWYV10 — quay cảnh áp dụng skill `api-test-suite-generator` trên một nhóm endpoint hoàn chỉnh: từ đặc tả → bảng phân vùng/giá trị biên → bộ test case → dựng Postman Collection (có cổng audit + khoá kỳ vọng) → chạy Newman → gom lỗi theo nguyên nhân gốc (đề §7 khuyến khích kèm video minh họa).

**Bộ file của skill:**

| File | Nội dung |
| :--- | :--- |
| [`agent_skill/SKILL.md`](./agent_skill/SKILL.md) | Định nghĩa skill: khi nào dùng, input/output, quy trình 7 bước (Bước 0–6) kèm prompt mẫu, guardrail, Definition of Done |
| [`agent_skill/pseudocode.md`](./agent_skill/pseudocode.md) | Mã giả `GenerateAPITestSuite` + hàm phụ + bảng sai lầm AI hay mắc → guardrail |
| [`agent_skill/scripts/build_collection_from_csv.js`](./agent_skill/scripts/build_collection_from_csv.js) | Script chạy thật: CSV đã audit → Postman Collection v2.1; **cổng audit** (chỉ nhận `VALID`/`EXTEND`), **khoá kỳ vọng** `--lock`, lưu token trước assertion, `checks` (`no_password`, `eq`, `type`, `msg~`) |
| [`agent_skill/scripts/example_cases.csv`](./agent_skill/scripts/example_cases.csv) | 8 case mẫu; chạy qua Newman trên SUT local: 37 assertion, 5 fail khớp bug đã ghi |
| [`agent_skill/diagram.md`](./agent_skill/diagram.md) | Sơ đồ Mermaid do sinh viên tự thiết kế và vẽ |

**Ba làn trách nhiệm (điểm cốt lõi của thiết kế):**
1. **Công cụ tất định** — phân vùng tương đương / giá trị biên, sinh collection, chạy Newman: kết quả phải lặp lại được, không phụ thuộc "trí nhớ" của AI.
2. **AI** — chỉ *soạn nháp* 36 case/API theo quota phân vùng; không được tự duyệt, không được sửa kỳ vọng.
3. **Con người** — audit `VALID/INVALID/INCOMPLETE`, **khoá HTTP code trước khi chạy**, mở rộng +10–11 case vào 4 lỗ hổng AI hay bỏ sót, và quyết định bug/mức độ.

**Kết quả áp dụng cho 3 API:** 108 case AI sinh → audit 111 case (tách `a/b`) → mở rộng +32 → **143 case thực thi** → **17 bug nguyên nhân gốc** thành 17 GitHub Issue. Ví dụ điển hình: AI bỏ sót chuỗi `register → login → /users/me` (lộ mật khẩu plaintext), bỏ sót `text/plain` gây `500`, bỏ sót phân quyền Admin, và tin công thức `percent` trong đề mà không kiểm chứng số học — cả 4 lỗ hổng này đều được xử lý ở bước Audit/Extend và trở thành bug có bằng chứng.

---

## 8. Phụ lục: Báo cáo Kiểm toán AI & Phê bình AI
- Tuyên bố & Nhật ký AI: xem [AI_Audit_Report.md](./AI_Audit_Report.md) và [prompt_log.md](./prompt_log.md).
- Bài phê bình AI (200–300 từ): xem [AI_Critique.md](./AI_Critique.md).
- Biểu mẫu Khai báo Sử dụng AI: xem [AI_Disclosure.md](./AI_Disclosure.md).
- Bảng Kiểm Quyền Riêng Tư & Sử dụng AI Có Trách nhiệm: xem [AI_Privacy_Checklist.md](./AI_Privacy_Checklist.md).

---

## 9. Bug Tracking trên GitHub Issues
- Toàn bộ **17 bug** (nguyên nhân gốc) đã được tạo thành GitHub Issue, mỗi issue có label `bug` + mức độ, đầy đủ bước tái hiện / kết quả mong đợi / hướng khắc phục và **ảnh bằng chứng 1920×1080** chụp từ Newman Report: https://github.com/nndai/HW06_AI_API/issues?q=is%3Aissue

| # | Bug ID | GitHub Issue |
| :---: | :--- | :--- |
| 1 | BUG-FR01-01 | [#1](https://github.com/nndai/HW06_AI_API/issues/1) |
| 2 | BUG-FR01-02 | [#2](https://github.com/nndai/HW06_AI_API/issues/2) |
| 3 | BUG-FR01-03 | [#3](https://github.com/nndai/HW06_AI_API/issues/3) |
| 4 | BUG-FR01-04 | [#4](https://github.com/nndai/HW06_AI_API/issues/4) |
| 5 | BUG-FR01-05 | [#5](https://github.com/nndai/HW06_AI_API/issues/5) |
| 6 | BUG-FR09-01 | [#6](https://github.com/nndai/HW06_AI_API/issues/6) |
| 7 | BUG-FR09-02 | [#7](https://github.com/nndai/HW06_AI_API/issues/7) |
| 8 | BUG-FR09-03 | [#8](https://github.com/nndai/HW06_AI_API/issues/8) |
| 9 | BUG-FR09-04 | [#9](https://github.com/nndai/HW06_AI_API/issues/9) |
| 10 | BUG-FR09-05 | [#10](https://github.com/nndai/HW06_AI_API/issues/10) |
| 11 | BUG-FR09-06 | [#11](https://github.com/nndai/HW06_AI_API/issues/11) |
| 12 | BUG-FR09-07 | [#12](https://github.com/nndai/HW06_AI_API/issues/12) |
| 13 | BUG-FR15-01 | [#13](https://github.com/nndai/HW06_AI_API/issues/13) |
| 14 | BUG-FR15-02 | [#14](https://github.com/nndai/HW06_AI_API/issues/14) |
| 15 | BUG-FR15-03 | [#15](https://github.com/nndai/HW06_AI_API/issues/15) |
| 16 | BUG-FR15-04 | [#16](https://github.com/nndai/HW06_AI_API/issues/16) |
| 17 | BUG-FR15-05 | [#17](https://github.com/nndai/HW06_AI_API/issues/17) |

![Danh sách 17 GitHub Issues](./screenshots/github_issues.png)


## 10. Phần còn sót & hạng mục cần review trước khi nộp

Bảng này ghi lại những gì **đã rà soát phát hiện nhưng chưa đưa vào bộ 143 test case đã thực thi**, để không bỏ sót và để thầy giáo thấy rõ giới hạn của bài nộp này.

### 10.1. Tóm tắt

| # | Hạng mục | Mức độ | Trạng thái |
| :---: | :--- | :---: | :--- |
| 1 | SQL injection công khai tại `GET /api/products?search=` | **Critical** | Chưa có test case, chưa có GitHub Issue |
| 2 | Cơ chế ghi lượt dùng (C5) của FR-09 chưa được kiểm chứng | High | Đã nêu trong AI Audit Report, chưa có test case |
| 3 | `FR-01/TC44` là **fail nhầm** (kỳ vọng sai theo FR-01) | Trung bình | Đang được dùng làm bằng chứng cho `BUG-FR01-02` |
| 4 | Cổng CI chưa chặn tài khoản `role != admin` | High | Đã nêu trong AI Audit Report, chưa có test case |

### 10.2. Chi tiết và khuyến nghị

**1. SQL injection công khai tại `GET /api/products?search=`** — `server.js` nối chuỗi trực tiếp: `WHERE name LIKE '%${searchQuery}%'`.

- Bằng chứng tái hiện trên SUT local ngày 09/12/2026:
  - `?search=' OR '1'='1'--` → **80 dòng = toàn bộ bảng sản phẩm** (đang có 80 sản phẩm).
  - `?search=' UNION SELECT id,name,email,length(password),role,login_attempts FROM users--` → **408 dòng** → đọc được bảng `users`.
  - `?search=%27` → **HTTP 500 + HTML `Database Error`** → lộ thông báo lỗi SQLite.
- Khuyến nghị: bổ sung `TC48`–`TC52` (boolean, `UNION`, error-HTML, `GET /api/products/:id` với id không tồn tại → mong đợi `404`, trùng tên sản phẩm) rồi tạo GitHub Issue #18 kèm ảnh chụp màn hình.

**2. Cơ chế ghi lượt dùng (C5) của FR-09 chưa được kiểm chứng** — collection `FR09_ApplyCoupon` không có request `POST /api/coupon-usage`, nên `usage_count` luôn bằng `0`.

- `TC23b` / `TC25` chứng minh được *đã vượt lượt* nhưng **không** chứng minh được cơ chế đếm lượt của SUT.
- Đã nêu ở [AI_Audit_Report.md](./AI_Audit_Report.md) §3 (Artifact #8, #10).
- Khuyến nghị: thêm 1 request ghi `coupon_usage` vào setup của `TC23`–`TC26`, `TC42`–`TC43`, rồi chạy lại.

**3. `FR-01/TC44` là fail nhầm** — mật khẩu chứa khoảng trắng (`"Abcd 123!"`) **thoả** điều kiện mật khẩu mạnh theo FR-01 (tối thiểu 8 ký tự, có hoa, thường, số, và `!` thuộc tập `@$!%*?&`), nên kỳ vọng đúng là `200`; SUT trả `200` là **đúng**.

- Khuyến nghị: sửa kỳ vọng `TC44` thành `200` **rồi chạy lại** để số liệu §1 khớp; nếu giữ nguyên thì gỡ `TC44` khỏi danh sách bằng chứng của `BUG-FR01-02`.

**4. Cổng CI chưa chặn tài khoản thường** — `CI_API_Gate` chỉ kiểm tra status của các endpoint công khai, nên pipeline có thể *xanh* trong khi `POST /api/products` vẫn cho phép tài khoản `role='user'` tạo sản phẩm.

- Đã nêu ở [AI_Audit_Report.md](./AI_Audit_Report.md) §3 (Artifact #15).
- Khuyến nghị: bổ sung 1 request dùng token `role='user'` kỳ vọng `403` vào `CI_API_Gate.postman_collection.json`.

> **Cách đọc mục này:** mục 1–2 là phát hiện **sau** lần chạy Newman đã lưu nên **chưa** có trong 143 test case / 17 GitHub Issue và **không** có bằng chứng Newman cho các mục này — số liệu tổng kết ở §1 giữ nguyên theo đúng bộ đã thực thi. Mục 3–4 là hạng mục cần sửa hoặc chốt trước khi nộp bản cuối.
