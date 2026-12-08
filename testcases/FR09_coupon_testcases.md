# API 2 — FR-09: Áp dụng mã giảm giá (`POST /api/apply-coupon`)

> **Nguồn đặc tả:** `eshop-sut/README.md` (FR-09, SEC-02, SEC-05) và `eshop-sut/api_specification.md` (Mục 5.1).  
> **Endpoint:** `POST http://localhost:3000/api/apply-coupon`  
> **Headers:** `Content-Type: application/json`, `Authorization: Bearer <token>` (theo điều kiện C4 & `SEC-02`), `X-Student-Id: {StudentID}`  
> **Trạng thái:** Đã hoàn tất **Bước 1 (Generate: 36 TC)**, **Bước 2 (Human Review / Audit vòng 1 & vòng 2: 36 TC)** và **Bước 3 (Extend: +11 TC → Tổng 47 TC chốt)**. Chờ Bước 4 (Thực thi trên Postman + Newman).

---

## 1. Giả định Thiết kế (Assumptions) & Tóm tắt Đặc tả

### 1.1. Giả định kiểm thử (Assumptions)
1. **Phân biệt chữ hoa/thường ở mã giảm giá:** Mã giảm giá (`code`) được đối chiếu **phân biệt chữ hoa/thường (case-sensitive)** và khớp nguyên văn (không tự trim khoảng trắng). Do đó `"save10"` (`TC06`) và `" SAVE10 "` (`TC07`) đều không khớp `"SAVE10"` và trả về **`404 Not Found`**.
2. **Quy tắc làm tròn số tiền giảm:** Khi tính giảm giá theo phần trăm (`type = "percent"`) ra số thập phân, `discount_amount` được **làm tròn xuống (`Math.floor`)** về đơn vị đồng (`₫`), và `final_amount = total_amount - discount_amount`.
   - Ví dụ `TC04` (`333,333 × 10% = 33,333.3`): `discount_amount = 33,333`, `final_amount = 300,000`.
   - Ví dụ `TC10` (`300,001 × 10% = 30,000.1`): `discount_amount = 30,000`, `final_amount = 270,001`.
3. **Danh tính lấy từ JWT Token (không tin `user_id` trong body):** Backend phải xác định danh tính người dùng từ JWT Token trong header `Authorization: Bearer <token>` và **không tin tưởng `user_id` do client tự truyền trong body**. Nếu `user_id` trong body không khớp danh tính trong JWT (hoặc thiếu), yêu cầu phải bị từ chối (`400 Bad Request`) và tuyệt đối không được đọc/ghi lượt dùng của người dùng khác.
4. **Chốt mã trạng thái HTTP duy nhất theo nhóm lỗi:**
   - **`404 Not Found`:** Mã không tồn tại (`TC16`), mã bị vô hiệu hóa `is_active = 0` (`TC17`), mã sai chữ hoa/thường (`TC06`), mã có khoảng trắng (`TC07`), mã đã bị xóa (`TC18`), và payload SQL Injection ở `code` (`TC30`).
   - **`401 Unauthorized`:** Thiếu header `Authorization` (`TC27`, `TC40`) hoặc JWT sai/giả mạo (`TC28`) theo yêu cầu bảo mật **C4** & `SEC-02`.
   - **`400 Bad Request`:** Vi phạm ngưỡng tối thiểu (`C3`), mã hết hạn (`C2`), dùng quá số lần cho phép (`C5`), sai `user_id` của người dùng khác (`TC29`, `TC42`, `TC43`), thiếu `user_id` (`TC31`), `user_id = 0` (`TC41`), thiếu trường bắt buộc, thiếu `Content-Type: application/json` (`TC46`) hoặc sai kiểu dữ liệu (`TC32`–`TC34`, `TC47`).
5. **Giới hạn tiền điều kiện với mã bị vô hiệu hóa (`is_active = 0` — `TC17`):** API Admin hiện có (`POST /api/admin/coupons`, `DELETE /api/admin/coupons/:id`) **không hỗ trợ tạo mã ở trạng thái `is_active = 0` hoặc cập nhật tắt mã**. Do đó, `TC17` cần thiết lập dữ liệu trực tiếp trong CSDL SQLite trước khi chạy hoặc ghi nhận giới hạn môi trường nếu chỉ kiểm thử qua API công khai.

### 1.2. 5 Điều kiện bắt buộc (C1–C5) & 4 Mã mẫu
- **C1:** Mã tồn tại trong CSDL và đang hoạt động (`is_active = 1`).
- **C2:** Còn hạn sử dụng (ngày hiện tại < `expired_at`).
- **C3:** Đủ ngưỡng đơn hàng (`total_amount >= min_order_amount`).
- **C4:** Đã đăng nhập (JWT Token hợp lệ).
- **C5:** Chưa dùng hết lượt (số lần đã dùng của user < `max_uses_per_user`).
- **Mã mẫu:** `SAVE10` (`percent`, `10%`, min `300,000 ₫`, hạn `2099-12-31`, `1` lần) | `BIGBUY` (`fixed`, `50,000 ₫`, min `500,000 ₫`, `1` lần) | `VIP100` (`fixed`, `100,000 ₫`, min `300,000 ₫`, `2` lần) | `EXPIRED` (`percent`, `20%`, min `100,000 ₫`, hạn `2020-01-01`, `1` lần).

---

## 2. Phân tích Phân vùng Tương đương (EP) & Giá trị Biên (BVA)

- **`code` (C1, C2):** Hợp lệ (`SAVE10`, `BIGBUY`, `VIP100`) | Không hợp lệ (`NOTEXIST99`, mã bị xóa, `is_active = 0`, `EXPIRED`, hết hạn hôm qua, `""`, `" SAVE10 "`, `"save10"`, thiếu trường, SQLi).
- **`total_amount` (C3):** Không hợp lệ (`-100,000`, `0`, `299,999` cho `SAVE10`/`VIP100`, `499,999` cho `BIGBUY`, thiếu trường, `"abc"`) | Hợp lệ (`300,000`, `300,001`, `333,333`, `500,000`, `10,000,000`).
- **`Authorization` & `user_id` (C4, C5, IDOR):** Hợp lệ (JWT đúng + lượt `< max`, độc lập giữa User A và User B) | Không hợp lệ (thiếu JWT, JWT sai, sai `user_id` của user khác, thiếu `user_id`, vượt `max_uses_per_user`).

---

## 3. Bước 2 — Đánh giá Human Review (Audit) cho 36 Test Case gốc (`TC01`–`TC36`)

| ID | Đánh giá Audit | Lý do đánh giá & Hành động chỉnh sửa |
| :--- | :---: | :--- |
| **TC01** | `VALID` | Đúng kịch bản happy path `percent` (`SAVE10`) với công thức tính rõ ràng. Giữ nguyên. |
| **TC02** | `VALID` | Đúng kịch bản happy path `fixed` (`BIGBUY`). Giữ nguyên. |
| **TC03** | `VALID` | Đúng kịch bản happy path `fixed` (`VIP100` lần 1). Giữ nguyên. |
| **TC04** | `INCOMPLETE` | Trước đây ghi mơ hồ "hoặc làm tròn nhất quán". Chốt theo giả định **làm tròn xuống**: `discount_amount = 33333`, `final_amount = 300000`. |
| **TC05** | `VALID` | Kiểm tra đơn hàng giá trị lớn với `SAVE10` rõ ràng. Giữ nguyên. |
| **TC06** | `INCOMPLETE` | Trước đây ghi 2 mã lỗi `400 / 404` và chưa chốt giả định hoa/thường. Đã thêm giả định phân biệt hoa/thường và chốt mã duy nhất **`404`**. |
| **TC07** | `INCOMPLETE` | Trước đây ghi 2 mã lỗi `400 / 404`. Chốt mã duy nhất **`404`** vì chuỗi `" SAVE10 "` không khớp mã nào trong CSDL. |
| **TC08** | `VALID` | Đúng giá trị biên `total_amount == min_order_amount` (`300,000`) cho `SAVE10`. Giữ nguyên. |
| **TC09** | `VALID` | Đúng giá trị biên dưới - 1 (`299,999 < 300,000`) cho `SAVE10`. Giữ nguyên. |
| **TC10** | `INCOMPLETE` | Trước đây ghi số thập phân `30000.1` / `270000.9` chưa thống nhất quy tắc làm tròn. Chốt theo giả định **làm tròn xuống**: `discount_amount = 30000`, `final_amount = 270001`. |
| **TC11** | `VALID` | Đúng giá trị biên `500,000 == min_order_amount` cho `BIGBUY`. Giữ nguyên. |
| **TC12** | `VALID` | Đúng giá trị biên dưới - 1 (`499,999`) cho `BIGBUY`. Giữ nguyên. |
| **TC13** | `VALID` | Đúng giá trị biên `300,000 == min_order_amount` cho `VIP100`. Giữ nguyên. |
| **TC14** | `VALID` | Kiểm tra biên `total_amount = 0` rõ ràng. Giữ nguyên. |
| **TC15** | `VALID` | Kiểm tra giá trị âm `total_amount = -100,000` rõ ràng. Giữ nguyên. |
| **TC16** | `INCOMPLETE` | Trước đây ghi 2 mã lỗi `404 / 400`. Chốt đúng một mã duy nhất **`404`** cho mã không tồn tại. |
| **TC17** | `INCOMPLETE` | Thiếu ghi chú rằng mã `is_active = 0` **không tạo/tắt được qua API Admin** và cần chốt mã lỗi **`404`** (mã không còn khả dụng); đã cập nhật. |
| **TC18** | `INCOMPLETE` | Trước đây ghi 2 mã lỗi `404 / 400`. Chốt đúng một mã duy nhất **`404`** cho mã đã bị xóa khỏi CSDL. |
| **TC19** | `VALID` | Mã rỗng `""` trả `400` rõ ràng. Giữ nguyên. |
| **TC20** | `VALID` | Kiểm tra đúng mã mẫu hết hạn `EXPIRED` khi đủ ngưỡng (`200,000`). Giữ nguyên. |
| **TC21** | `INCOMPLETE` | Kiểm tra đồng thời hết hạn (`C2`) và dưới ngưỡng (`C3`); chuyển sang nhóm riêng **Tổ hợp ngưỡng & hạn dùng (C2 + C3)** cho nhất quán với `TC44`. |
| **TC22** | `VALID` | Kiểm tra biên ngày hết hạn (hôm qua) bằng mã tạo qua Admin. Giữ nguyên. |
| **TC23** | `INCOMPLETE` | Cần ghi rõ bước chuẩn bị gọi API ghi nhận lượt dùng (`coupon_usage`) ở lần 1 trước khi kiểm tra vượt lượt ở lần 2 (`400`). Đã bổ sung. |
| **TC24** | `INCOMPLETE` | Cần ghi rõ bước chuẩn bị gọi API ghi nhận lượt dùng (`coupon_usage`) lần 1 và lần 2 trên tài khoản mới sạch để kiểm tra đúng biên `2/2`. Đã bổ sung. |
| **TC25** | `INCOMPLETE` | Cần ghi rõ bước chuẩn bị gọi API ghi nhận 2 lượt dùng (`coupon_usage`) trước khi kiểm tra vượt biên lần 3 (`400`). Đã bổ sung. |
| **TC26** | `INCOMPLETE` | Cần ghi rõ bước chuẩn bị gọi API ghi nhận lượt dùng `SAVE10` (`1/1`) cho User A trước khi User B (tài khoản mới chưa dùng) áp dụng. Đã bổ sung. |
| **TC27** | `VALID` | Thiếu header `Authorization` trả **`401`** theo yêu cầu bảo mật C4. Giữ nguyên. |
| **TC28** | `INCOMPLETE` | Trước đây ghi 2 mã lỗi `401 / 403`. Chốt đúng một mã **`401`** cho token sai/giả mạo theo C4. |
| **TC29** | `INCOMPLETE` | Trước đây ghi mơ hồ `403 / 400 (hoặc tính theo User A)` và thiếu tiền điều kiện User B chưa từng dùng mã. Chốt mã **`400`** và ghi rõ điều kiện **User B chưa từng dùng `SAVE10`**. |
| **TC30** | `INCOMPLETE` | Trước đây ghi 2 mã lỗi `400 / 404`. Chốt đúng một mã **`404`** cho payload SQL Injection trong `code` (không khớp mã hợp lệ, không `500`/lộ SQLite). |
| **TC31** | `INCOMPLETE` | Trước đây ghi mơ hồ `200 hoặc 400`. Chốt đúng một mã **`400`** cho trường hợp thiếu `user_id` trong body. |
| **TC32** | `VALID` | Thiếu trường `code` trả `400` rõ ràng. Giữ nguyên. |
| **TC33** | `VALID` | Thiếu trường `total_amount` trả `400` rõ ràng. Giữ nguyên. |
| **TC34** | `INCOMPLETE` | Trước đây gộp `"abc"` hoặc `null` trong cùng 1 TC. Chốt rõ 1 input cụ thể `total_amount: "abc"` trả `400` (không `NaN`/`500`). |
| **TC35** | `VALID` | Kiểm tra JSON Schema phản hồi `200 OK` rõ ràng. Giữ nguyên. |
| **TC36** | `VALID` | Kiểm tra JSON Schema phản hồi lỗi `400` rõ ràng. Giữ nguyên. |

**Thống kê Audit 36 TC gốc (sau 2 vòng rà soát):**
- `VALID`: **19** TC (`TC01`–`TC03`, `TC05`, `TC08`–`TC09`, `TC11`–`TC15`, `TC19`–`TC20`, `TC22`, `TC27`, `TC32`–`TC33`, `TC35`–`TC36`).
- `INCOMPLETE`: **17** TC (`TC04`, `TC06`–`TC07`, `TC10`, `TC16`–`TC18`, `TC21`, `TC23`–`TC26`, `TC28`–`TC31`, `TC34`) → Đã chốt mã HTTP duy nhất, giả định làm tròn/hoa-thường/JWT identity, tách nhóm tổ hợp và bổ sung bước chuẩn bị `coupon_usage`.
- `INVALID`: **0** TC.

---

## 4. Bảng 36 Test Case đã Chỉnh sửa cho `POST /api/apply-coupon` (`TC01`–`TC36`)

> **Lưu ý:** Cột **Kết quả thực tế** được để trống, chờ chạy thật trên Postman ở Bước 4.

| ID | Nhóm | Tên Test Case | Input Body & Header (tóm tắt) | HTTP Mong đợi | Kết quả mong đợi & Assertions | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **TC01** | Hợp lệ & Công thức | Áp dụng `SAVE10` (`percent` 10%) hợp lệ | JWT User; `{"code":"SAVE10","total_amount":500000,"user_id":<uid>}` | `200` | `discount_amount === 50000`, `final_amount === 450000` | |
| **TC02** | Hợp lệ & Công thức | Áp dụng `BIGBUY` (`fixed` 50,000) hợp lệ | JWT User; `{"code":"BIGBUY","total_amount":600000,"user_id":<uid>}` | `200` | `discount_amount === 50000`, `final_amount === 550000` | |
| **TC03** | Hợp lệ & Công thức | Áp dụng `VIP100` (`fixed` 100,000) hợp lệ lần 1 | JWT User; `{"code":"VIP100","total_amount":400000,"user_id":<uid>}` | `200` | `discount_amount === 100000`, `final_amount === 300000` | |
| **TC04** | Hợp lệ & Công thức | Công thức phần trăm số lẻ (`SAVE10`, làm tròn xuống) | JWT User; `{"code":"SAVE10","total_amount":333333,"user_id":<uid>}` | `200` | `discount_amount === 33333` (`Math.floor(33333.3)`), `final_amount === 300000` | |
| **TC05** | Hợp lệ & Công thức | Áp dụng `SAVE10` với đơn hàng giá trị lớn (`10,000,000`) | JWT User; `{"code":"SAVE10","total_amount":10000000,"user_id":<uid>}` | `200` | `discount_amount === 1000000`, `final_amount === 9000000` | |
| **TC06** | Định dạng mã | Gửi mã chữ thường `"save10"` *(giả định phân biệt hoa/thường)* | JWT User; `{"code":"save10","total_amount":500000,"user_id":<uid>}` | `404` | Từ chối với mã `404 Not Found` vì mã phân biệt hoa/thường | |
| **TC07** | Định dạng mã | Mã có khoảng trắng đầu/cuối `" SAVE10 "` | JWT User; `{"code":" SAVE10 ","total_amount":500000,"user_id":<uid>}` | `404` | Từ chối với mã `404 Not Found` vì không khớp mã tồn tại | |
| **TC08** | Biên ngưỡng tiền (C3) | `SAVE10` đúng biên `total_amount = 300,000` (`== min`) | JWT User; `{"code":"SAVE10","total_amount":300000,"user_id":<uid>}` | `200` | Thỏa `>= 300000`; `discount_amount === 30000`, `final_amount === 270000` | |
| **TC09** | Biên ngưỡng tiền (C3) | `SAVE10` biên dưới - 1 (`total_amount = 299,999`) | JWT User; `{"code":"SAVE10","total_amount":299999,"user_id":<uid>}` | `400` | Từ chối vì chưa đạt ngưỡng `300,000 ₫` | |
| **TC10** | Biên ngưỡng tiền (C3) | `SAVE10` biên trên + 1 (`total_amount = 300,001`, làm tròn xuống) | JWT User; `{"code":"SAVE10","total_amount":300001,"user_id":<uid>}` | `200` | `discount_amount === 30000` (`Math.floor(30000.1)`), `final_amount === 270001` | |
| **TC11** | Biên ngưỡng tiền (C3) | `BIGBUY` đúng biên `total_amount = 500,000` (`== min`) | JWT User; `{"code":"BIGBUY","total_amount":500000,"user_id":<uid>}` | `200` | Thỏa `>= 500000`; `discount_amount === 50000`, `final_amount === 450000` | |
| **TC12** | Biên ngưỡng tiền (C3) | `BIGBUY` biên dưới - 1 (`total_amount = 499,999`) | JWT User; `{"code":"BIGBUY","total_amount":499999,"user_id":<uid>}` | `400` | Từ chối vì chưa đạt ngưỡng `500,000 ₫` | |
| **TC13** | Biên ngưỡng tiền (C3) | `VIP100` đúng biên `total_amount = 300,000` (`== min`) | JWT User; `{"code":"VIP100","total_amount":300000,"user_id":<uid>}` | `200` | Thỏa `>= 300000`; `discount_amount === 100000`, `final_amount === 200000` | |
| **TC14** | Biên ngưỡng tiền (C3) | `total_amount = 0` | JWT User; `{"code":"SAVE10","total_amount":0,"user_id":<uid>}` | `400` | Từ chối đơn hàng bằng `0` | |
| **TC15** | Biên ngưỡng tiền (C3) | `total_amount = -100,000` (số âm) | JWT User; `{"code":"SAVE10","total_amount":-100000,"user_id":<uid>}` | `400` | Từ chối tổng tiền âm, không trả `final_amount` âm | |
| **TC16** | Mã tồn tại & Active (C1) | Mã không tồn tại (`NOTEXIST99`) | JWT User; `{"code":"NOTEXIST99","total_amount":500000,"user_id":<uid>}` | `404` | Từ chối với mã `404 Not Found`, báo mã không tồn tại | |
| **TC17** | Mã tồn tại & Active (C1) | Mã đã bị vô hiệu hóa (`is_active = 0`) *(Ghi chú: không tạo/tắt được qua API Admin, cần chuẩn bị trực tiếp trong DB)* | JWT User; áp dụng mã có `is_active = 0` với `total_amount = 500000` | `404` | Từ chối với mã `404 Not Found` vì mã không còn hoạt động (`is_active = 0`) | |
| **TC18** | Mã tồn tại & Active (C1) | Mã vừa bị Admin xóa (`DELETE /api/admin/coupons/:id`) | B1: Admin tạo & xóa mã `DELTEST`; B2: User áp dụng `DELTEST` | `404` | Từ chối với mã `404 Not Found` vì mã đã bị xóa | |
| **TC19** | Mã tồn tại & Active (C1) | `code` là chuỗi rỗng `""` | JWT User; `{"code":"","total_amount":500000,"user_id":<uid>}` | `400` | Từ chối vì mã rỗng | |
| **TC20** | Mã hết hạn (C2) | Mã mẫu hết hạn `EXPIRED` (`2020-01-01`), đủ ngưỡng `200,000` | JWT User; `{"code":"EXPIRED","total_amount":200000,"user_id":<uid>}` | `400` | Từ chối vì mã đã hết hạn sử dụng (`expired_at < now`) | |
| **TC21** | Tổ hợp ngưỡng & hạn dùng (C2 + C3) | Mã `EXPIRED` đồng thời dưới ngưỡng (`50,000 < 100,000`) | JWT User; `{"code":"EXPIRED","total_amount":50000,"user_id":<uid>}` | `400` | Từ chối (`400`), không áp dụng giảm giá | |
| **TC22** | Mã hết hạn (C2) | Mã hết hạn ngày hôm qua (tạo qua Admin) | B1: Admin tạo mã `YESTERDAY` với `expired_at` = hôm qua; B2: User áp dụng | `400` | Từ chối vì vi phạm biên ngày hết hạn (C2) | |
| **TC23** | Giới hạn lượt dùng (C5) | Dùng `SAVE10` (`max = 1`) lần 2 bởi cùng 1 user | **Chuẩn bị:** Tạo User sạch, gọi API áp dụng `SAVE10` lần 1 (`200`) & ghi nhận lượt dùng (`coupon_usage` = 1); **Thực thi:** Cùng user gọi lại `POST /api/apply-coupon` với `SAVE10` lần 2 | L1: `200`; L2: `400` | Lần 1 thành công & ghi `coupon_usage`; Lần 2 từ chối `400` vì đã dùng hết `1/1` lượt | |
| **TC24** | Giới hạn lượt dùng (C5) | Dùng `VIP100` (`max = 2`) đúng biên lần 2/2 | **Chuẩn bị:** Tạo User sạch, gọi API áp dụng `VIP100` lần 1 (`200`) & ghi nhận lượt dùng (`coupon_usage` = 1); **Thực thi:** Cùng user áp dụng `VIP100` lần 2 | L1: `200`; L2: `200` | Cả 2 lần đều thành công (`discount_amount === 100000`), đạt đúng biên `2/2` | |
| **TC25** | Giới hạn lượt dùng (C5) | Dùng `VIP100` (`max = 2`) vượt biên lần 3/2 | **Chuẩn bị:** Tiếp nối `TC24` (đã gọi API ghi nhận `coupon_usage` = 2 cho `VIP100`); **Thực thi:** Cùng user áp dụng `VIP100` lần thứ 3 | `400` | Từ chối `400` vì đã vượt quá `max_uses_per_user = 2` | |
| **TC26** | Giới hạn lượt dùng (C5) | User khác áp dụng `SAVE10` khi User A đã dùng hết lượt | **Chuẩn bị:** Gọi API ghi nhận lượt dùng `SAVE10` (`coupon_usage` = 1/1) cho User A; tạo User B sạch (chưa dùng); **Thực thi:** User B (JWT User B) áp dụng `SAVE10` lần 1 | `200` | User B vẫn áp dụng thành công (`discount_amount === 50000`) | |
| **TC27** | Xác thực & Bảo mật (C4) | Gọi API **không có** header `Authorization` | Không gửi Bearer token; `{"code":"SAVE10","total_amount":500000,"user_id":1}` | `401` | Từ chối `401 Unauthorized` theo yêu cầu bảo mật C4 (`SEC-02`) | |
| **TC28** | Xác thực & Bảo mật (C4) | Gửi JWT Token sai / giả mạo (`Bearer invalid.jwt.token`) | `Authorization: Bearer invalid.jwt.token`; body hợp lệ | `401` | Từ chối `401 Unauthorized` vì token không hợp lệ theo C4 (`SEC-02`) | |
| **TC29** | Bảo mật (IDOR) | JWT của User A nhưng gửi `user_id` của User B trong body | **Điều kiện:** User B chưa từng dùng mã `SAVE10`. Gửi `Authorization: Bearer <tokenUserA>`; `{"code":"SAVE10","total_amount":500000,"user_id":<uidB>}` | `400` | Từ chối `400 Bad Request` do sai `user_id` so với danh tính trong JWT (không tin `user_id` trong body, không trừ lượt của User B) | |
| **TC30** | Bảo mật (`SEC-05`) | SQL Injection trong trường `code` | JWT User; `{"code":"' OR '1'='1' --","total_amount":500000,"user_id":<uid>}` | `404` | Từ chối `404 Not Found` (không khớp mã nào), không lỗi `500` hay lộ lỗi SQLite | |
| **TC31** | Thiếu tham số | Thiếu `user_id` trong body khi đã có JWT hợp lệ | JWT User; `{"code":"SAVE10","total_amount":500000}` | `400` | Từ chối `400 Bad Request` do thiếu `user_id` bắt buộc theo API spec | |
| **TC32** | Thiếu trường / Kiểu | Thiếu trường `code` trong body | JWT User; `{"total_amount":500000,"user_id":<uid>}` | `400` | Từ chối `400`, báo thiếu mã giảm giá | |
| **TC33** | Thiếu trường / Kiểu | Thiếu trường `total_amount` trong body | JWT User; `{"code":"SAVE10","user_id":<uid>}` | `400` | Từ chối `400`, báo thiếu tổng đơn hàng | |
| **TC34** | Thiếu trường / Kiểu | `total_amount` sai kiểu dữ liệu chuỗi (`"abc"`) | JWT User; `{"code":"SAVE10","total_amount":"abc","user_id":<uid>}` | `400` | Từ chối `400`, không trả `NaN` hay lỗi `500` | |
| **TC35** | Schema JSON | Kiểm tra JSON Schema phản hồi thành công (`200 OK`) | JWT User; `{"code":"SAVE10","total_amount":500000,"user_id":<uid>}` | `200` | `Content-Type` chứa `application/json`; `discount_amount` (number ≥ 0), `final_amount` (number ≥ 0), `final_amount === total_amount - discount_amount` | |
| **TC36** | Schema JSON | Kiểm tra JSON Schema phản hồi lỗi (`400`) | JWT User; `{"code":"EXPIRED","total_amount":500000,"user_id":<uid>}` | `400` | `Content-Type` chứa `application/json`; JSON object có `error` hoặc `message` (string không rỗng), không trả HTML/stack trace | |


---

## 5. Bước 3 — 11 Test Case Mở rộng do Sinh viên bổ sung (`TC37`–`TC47`)

> **Lưu ý:** Cột **Kết quả thực tế** được để trống, chờ chạy thật trên Postman/Newman ở Bước 4.

| ID | Nhóm | Tên Test Case | Input / Kịch bản thực hiện | HTTP Mong đợi | Kết quả mong đợi & Assertions | Lý do AI bỏ sót | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **TC37** | Công thức & Biên giảm giá | Mã giảm phần trăm bằng `0%` (`discount_value = 0`) | B1: Admin tạo mã `ZERO0` (`type: "percent"`, `discount_value: 0`, `min_order_amount: 100000`, `expired_at: "2099-12-31"`, `max_uses_per_user: 2`); B2: User áp dụng `ZERO0` với `total_amount: 500000` | `200` | `discount_amount === 0`, `final_amount === 500000` (không lỗi `NaN`/giảm sai) | AI chỉ bám theo 4 mã seed sẵn có (`10%`, `20%`, `50k`, `100k`), bỏ sót giá trị biên `discount_value = 0%` cần tạo động qua Admin. | |
| **TC38** | Công thức & Biên giảm giá | Mã giảm phần trăm bằng `50%` (`discount_value = 50`) | B1: Admin tạo mã `HALF50` (`type: "percent"`, `discount_value: 50`, `min_order_amount: 200000`, `expired_at: "2099-12-31"`, `max_uses_per_user: 2`); B2: User áp dụng `HALF50` với `total_amount: 400000` | `200` | `discount_amount === 200000`, `final_amount === 200000` (kiểm chứng công thức `percent` tổng quát, không bị hardcode 10%) | AI chỉ dùng `SAVE10` (`10%`) cho mọi test case `percent`, không tạo mã mức phần trăm khác (`50%`) để loại trừ lỗi hardcode. | |
| **TC39** | Công thức & Biên giảm giá | Mã giảm cố định (`fixed`) có giá trị lớn hơn `total_amount` | B1: Admin tạo mã `OVERFIX` (`type: "fixed"`, `discount_value: 500000`, `min_order_amount: 100000`, `expired_at: "2099-12-31"`, `max_uses_per_user: 2`); B2: User áp dụng `OVERFIX` với `total_amount: 200000` | `200` | `final_amount >= 0` (`final_amount === 0`, `discount_amount <= 200000`) — **tuyệt đối không trả `final_amount` âm (`-300000`)** | AI chỉ kiểm tra công thức tuyến tính `final = total - discount` với các mã mẫu (`50k < 500k`, `100k < 300k`), bỏ sót edge case `discount_value > total_amount` gây âm tiền thanh toán. | |
| **TC40** | Bảo mật (C4 & C5) | Gọi API **không có token** lẫn **không có `user_id`** | Không header `Authorization`; `{"code":"SAVE10","total_amount":500000}` | `401` | Từ chối `401 Unauthorized` (C4, `SEC-02`), không được lọt qua cả bước xác thực lẫn kiểm tra lượt dùng | AI tách riêng TC thiếu token (`TC27`, vẫn có `user_id`) và TC thiếu `user_id` (`TC31`, vẫn có token), bỏ sót tổ hợp thiếu cả 2 để phát hiện lỗi bypass đồng thời C4 + C5. | |
| **TC41** | Bảo mật & Lượt dùng (C5) | Gửi `user_id = 0` (hoặc `""`) để kiểm tra có bỏ qua kiểm tra lượt dùng không | JWT User; gửi lặp 2 lần `{"code":"SAVE10","total_amount":500000,"user_id":0}` | `400` | Từ chối `400 Bad Request`; tuyệt đối không coi `user_id = 0` (falsy trong JS: `if (user_id)`) để bỏ qua kiểm tra `max_uses_per_user` | AI không dự đoán lỗi đặc thù ngôn ngữ JavaScript (`0` và `""` là falsy trong `if (user_id)` khiến điều kiện C5 bị bỏ qua hoàn toàn). | |
| **TC42** | Bảo mật (IDOR chiều 1) | IDOR chiều 1 — User A đã hết lượt `SAVE10` dùng `user_id` của User B để **mượn lượt** | **Chuẩn bị:** Gọi API ghi nhận lượt dùng `SAVE10` (`coupon_usage` = 1/1) cho User A; User B chưa từng dùng `SAVE10`; **Thực thi:** User A (JWT User A) gọi `POST /api/apply-coupon` với `code: "SAVE10"`, `user_id: <uidB>` | `400` | Từ chối `400`, không cho User A vượt giới hạn `max_uses_per_user` bằng cách mượn `user_id` của User B | `TC29` gốc của AI chỉ kiểm tra đơn lẻ sai `user_id`, chưa dựng kịch bản thực tế User A đã hết lượt cố tình mượn lượt User B để qua mặt C5. | |
| **TC43** | Bảo mật (IDOR chiều 2) | IDOR chiều 2 — User A dùng `user_id` của User B để **làm chặn oan (DoS lượt)** User B | **Chuẩn bị:** Tạo User A & User B sạch (chưa dùng `SAVE10`); **B1:** User A (JWT User A) gọi `POST /api/apply-coupon` ghi nhận `coupon_usage` với `user_id: <uidB>` và `code: "SAVE10"`; **B2:** User B thật sự đăng nhập (JWT User B) áp dụng `SAVE10` với `user_id: <uidB>` | B1: `400`; B2: `200` | B1 bị chặn `400` (không ghi `coupon_usage` cho User B); B2 của User B vẫn thành công `200` (không bị báo hết lượt oan) | AI không thiết kế kịch bản tấn công 2 chiều (chứng minh tác động chéo lên tài khoản nạn nhân sau khi attacker gửi IDOR request). | |
| **TC44** | Tổ hợp ngưỡng & hạn dùng (C2 + C3) | Mã hết hạn (`EXPIRED`) nhưng `total_amount` **đúng bằng** ngưỡng tối thiểu (`100,000`) | JWT User; `{"code":"EXPIRED","total_amount":100000,"user_id":<uid>}` | `400` | Từ chối `400 Bad Request` **và nội dung thông báo lỗi phải chứa từ `"hết hạn"` hoặc `"expired"`** (tránh pass nhầm sang lỗi ngưỡng tiền `min_order_amount`) | AI chỉ test `EXPIRED` ở mức trên ngưỡng (`200k`) và dưới ngưỡng (`50k`), bỏ sót điểm biên chính xác `100,000` kèm kiểm tra nội dung thông báo lỗi đúng nguyên nhân C2. | |
| **TC45** | Biên ngày tháng (C2) | Mã có `expired_at` sai định dạng chữ cái (`"not-a-date"`) | B1: Admin tạo mã `BADDATE` với `expired_at: "not-a-date"`, `min_order_amount: 100000`; B2: User áp dụng `BADDATE` với `total_amount: 500000` | `400` | Từ chối `400` (hoặc không cho phép áp dụng); tránh lỗi JS `new Date("not-a-date") < new Date()` luôn trả `false` làm lọt kiểm tra hạn dùng C2 | AI giả định `expired_at` trong CSDL luôn có định dạng `YYYY-MM-DD` hợp lệ, bỏ qua bẫy so sánh `Invalid Date` đặc thù của JavaScript. | |
| **TC46** | Protocol / Header | Thiếu header `Content-Type: application/json` (gửi `text/plain`) | Header `Content-Type: text/plain` + JWT User; raw body `{"code":"SAVE10","total_amount":500000,"user_id":<uid>}` | `400` | Từ chối `400` dạng JSON (không crash `500` trả HTML stack trace `TypeError` như đã gặp ở `FR-01`) | AI mặc định mọi request đều có `Content-Type: application/json` chuẩn, bỏ sót lỗi middleware parse body khi client gửi sai `Content-Type`. | |
| **TC47** | Kiểu dữ liệu | Gửi `total_amount` dạng chuỗi số (`"500000"`) với `Content-Type: application/json` | Header `Content-Type: application/json` + JWT User; `{"code":"SAVE10","total_amount":"500000","user_id":<uid>}` | `400` | Từ chối `400 Bad Request` do sai kiểu dữ liệu (`string` thay vì `number`), tránh ép kiểu ngầm hoặc tính toán sai chuỗi trong JS | AI chỉ kiểm tra chuỗi không phải số (`"abc"` ở `TC34`), bỏ sót chuỗi chứa chữ số (`"500000"`) dễ bị JavaScript tự ép kiểu ngầm khi so sánh/tính toán. | |
