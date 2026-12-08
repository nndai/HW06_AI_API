# API 2 — FR-09: Áp dụng mã giảm giá (`POST /api/apply-coupon`)

> **Nguồn đặc tả:** `eshop-sut/README.md` (FR-09, SEC-02, SEC-05) và `eshop-sut/api_specification.md` (Mục 5.1).  
> **Endpoint:** `POST http://localhost:3000/api/apply-coupon`  
> **Headers:** `Content-Type: application/json`, `Authorization: Bearer <token>` (theo điều kiện C4 & `SEC-02`), `X-Student-Id: {StudentID}`  
> **Trạng thái:** Đã hoàn tất **Bước 1 (Generate: 36 TC)**, **Bước 2 (Human Review vòng 1 & 2: 36 TC)**, **Bước 3 (Extend: +11 TC → 47 TC)**, **Bước 4 (Execute Newman Full + Data-Driven CSV)** và **Bước 5 (Bug Report: 7 nhóm nguyên nhân gốc)**.  
> **Báo cáo Newman:** [newman_fr09_full.html](../reports/newman_fr09_full.html) (`82` requests, `374` assertions, `40` failed assertions) & [newman_fr09_datadriven.html](../reports/newman_fr09_datadriven.html) (`10` iterations, `40` assertions, `7` failed assertions).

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

## 4. Bảng 36 Test Case đã Chỉnh sửa & Kết quả Thực thi (`newman_fr09_full.html`)

**Tóm tắt thực thi Full Suite (47 TC chốt):** **21 Đạt (Passed)** | **26 Lỗi (Failed)** | **7 nhóm nguyên nhân gốc (Bug)** — xem chi tiết tại [Bug_Report.md](../Bug_Report.md).

| ID | Nhóm | Tên Test Case | Input Body & Header (tóm tắt) | HTTP Mong đợi | Kết quả mong đợi & Assertions | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **TC01** | Hợp lệ & Công thức | Áp dụng `SAVE10` (`percent` 10%) hợp lệ | JWT User; `{"code":"SAVE10","total_amount":500000,"user_id":<uid>}` | `200` | `discount_amount === 50000`, `final_amount === 450000` | **LỖI (FAIL)** — HTTP `200` nhưng trả `discount_amount: -4500000`, `final_amount: 5000000` (`BUG-FR09-01`) |
| **TC02** | Hợp lệ & Công thức | Áp dụng `BIGBUY` (`fixed` 50,000) hợp lệ | JWT User; `{"code":"BIGBUY","total_amount":600000,"user_id":<uid>}` | `200` | `discount_amount === 50000`, `final_amount === 550000` | **ĐẠT (PASS)** — HTTP `200`, `discount_amount: 50000`, `final_amount: 550000` (6/6 assertions) |
| **TC03** | Hợp lệ & Công thức | Áp dụng `VIP100` (`fixed` 100,000) hợp lệ lần 1 | JWT User; `{"code":"VIP100","total_amount":400000,"user_id":<uid>}` | `200` | `discount_amount === 100000`, `final_amount === 300000` | **ĐẠT (PASS)** — HTTP `200`, `discount_amount: 100000`, `final_amount: 300000` (6/6 assertions) |
| **TC04** | Hợp lệ & Công thức | Công thức phần trăm số lẻ (`SAVE10`, làm tròn xuống) | JWT User; `{"code":"SAVE10","total_amount":333333,"user_id":<uid>}` | `200` | `discount_amount === 33333`, `final_amount === 300000` | **LỖI (FAIL)** — HTTP `200` nhưng trả `discount_amount: -2999997`, `final_amount: 3333330` (`BUG-FR09-01`) |
| **TC05** | Hợp lệ & Công thức | Áp dụng `SAVE10` với đơn hàng giá trị lớn (`10,000,000`) | JWT User; `{"code":"SAVE10","total_amount":10000000,"user_id":<uid>}` | `200` | `discount_amount === 1000000`, `final_amount === 9000000` | **LỖI (FAIL)** — HTTP `200` nhưng trả `discount_amount: -90000000`, `final_amount: 100000000` (`BUG-FR09-01`) |
| **TC06** | Định dạng mã | Gửi mã chữ thường `"save10"` *(phân biệt hoa/thường)* | JWT User; `{"code":"save10","total_amount":500000,"user_id":<uid>}` | `404` | Từ chối với mã `404 Not Found` | **ĐẠT (PASS)** — HTTP `404`, `"Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa"` (5/5 assertions) |
| **TC07** | Định dạng mã | Mã có khoảng trắng đầu/cuối `" SAVE10 "` | JWT User; `{"code":" SAVE10 ","total_amount":500000,"user_id":<uid>}` | `404` | Từ chối với mã `404 Not Found` | **ĐẠT (PASS)** — HTTP `404`, `"Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa"` (5/5 assertions) |
| **TC08** | Biên ngưỡng tiền (C3) | `SAVE10` đúng biên `total_amount = 300,000` (`== min`) | JWT User; `{"code":"SAVE10","total_amount":300000,"user_id":<uid>}` | `200` | Thỏa `>= 300000`; `discount_amount === 30000`, `final_amount === 270000` | **LỖI (FAIL)** — Trả HTTP `400` `"Đơn hàng chưa đủ giá trị tối thiểu 300.000 ₫..."` thay vì `200` (`BUG-FR09-02`) |
| **TC09** | Biên ngưỡng tiền (C3) | `SAVE10` biên dưới - 1 (`total_amount = 299,999`) | JWT User; `{"code":"SAVE10","total_amount":299999,"user_id":<uid>}` | `400` | Từ chối vì chưa đạt ngưỡng `300,000 ₫` | **ĐẠT (PASS)** — HTTP `400`, `"Đơn hàng chưa đủ giá trị tối thiểu 300.000 ₫..."` (5/5 assertions) |
| **TC10** | Biên ngưỡng tiền (C3) | `SAVE10` biên trên + 1 (`total_amount = 300,001`, làm tròn xuống) | JWT User; `{"code":"SAVE10","total_amount":300001,"user_id":<uid>}` | `200` | `discount_amount === 30000`, `final_amount === 270001` | **LỖI (FAIL)** — HTTP `200` nhưng trả `discount_amount: -2700009`, `final_amount: 3000010` (`BUG-FR09-01`) |
| **TC11** | Biên ngưỡng tiền (C3) | `BIGBUY` đúng biên `total_amount = 500,000` (`== min`) | JWT User; `{"code":"BIGBUY","total_amount":500000,"user_id":<uid>}` | `200` | Thỏa `>= 500000`; `discount_amount === 50000`, `final_amount === 450000` | **LỖI (FAIL)** — Trả HTTP `400` `"Đơn hàng chưa đủ giá trị tối thiểu 500.000 ₫..."` thay vì `200` (`BUG-FR09-02`) |
| **TC12** | Biên ngưỡng tiền (C3) | `BIGBUY` biên dưới - 1 (`total_amount = 499,999`) | JWT User; `{"code":"BIGBUY","total_amount":499999,"user_id":<uid>}` | `400` | Từ chối vì chưa đạt ngưỡng `500,000 ₫` | **ĐẠT (PASS)** — HTTP `400`, `"Đơn hàng chưa đủ giá trị tối thiểu 500.000 ₫..."` (5/5 assertions) |
| **TC13** | Biên ngưỡng tiền (C3) | `VIP100` đúng biên `total_amount = 300,000` (`== min`) | JWT User; `{"code":"VIP100","total_amount":300000,"user_id":<uid>}` | `200` | Thỏa `>= 300000`; `discount_amount === 100000`, `final_amount === 200000` | **LỖI (FAIL)** — Trả HTTP `400` `"Đơn hàng chưa đủ giá trị tối thiểu 300.000 ₫..."` thay vì `200` (`BUG-FR09-02`) |
| **TC14** | Biên ngưỡng tiền (C3) | `total_amount = 0` | JWT User; `{"code":"SAVE10","total_amount":0,"user_id":<uid>}` | `400` | Từ chối đơn hàng bằng `0` | **ĐẠT (PASS)** — HTTP `400`, báo chưa đủ giá trị tối thiểu (5/5 assertions) |
| **TC15** | Biên ngưỡng tiền (C3) | `total_amount = -100,000` (số âm) | JWT User; `{"code":"SAVE10","total_amount":-100000,"user_id":<uid>}` | `400` | Từ chối tổng tiền âm | **ĐẠT (PASS)** — HTTP `400`, báo chưa đủ giá trị tối thiểu (5/5 assertions) |
| **TC16** | Mã tồn tại & Active (C1) | Mã không tồn tại (`NOTEXIST99`) | JWT User; `{"code":"NOTEXIST99","total_amount":500000,"user_id":<uid>}` | `404` | Từ chối `404 Not Found` | **ĐẠT (PASS)** — HTTP `404`, `"Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa"` (5/5 assertions) |
| **TC17** | Mã tồn tại & Active (C1) | Mã bị vô hiệu hóa (`is_active = 0`) *(không tạo được qua API Admin)* | JWT User; `{"code":"INACTIVE0","total_amount":500000,"user_id":<uid>}` | `404` | Từ chối `404 Not Found` | **ĐẠT (PASS)** — HTTP `404`, `"Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa"` *(lưu ý chưa có bản ghi `is_active = 0` qua API Admin)* |
| **TC18** | Mã tồn tại & Active (C1) | Mã vừa bị Admin xóa (`DELETE /api/admin/coupons/:id`) | B1: Admin tạo (`id:5`) & xóa `DELTEST`; B2: User áp dụng `DELTEST` | `404` | Từ chối `404 Not Found` | **ĐẠT (PASS)** — Tạo `200`, xóa `200`, áp dụng lại trả HTTP `404` (5/5 assertions) |
| **TC19** | Mã tồn tại & Active (C1) | `code` là chuỗi rỗng `""` | JWT User; `{"code":"","total_amount":500000,"user_id":<uid>}` | `400` | Từ chối vì mã rỗng | **ĐẠT (PASS)** — HTTP `400`, `"Vui lòng nhập mã giảm giá"` (5/5 assertions) |
| **TC20** | Mã hết hạn (C2) | Mã mẫu hết hạn `EXPIRED` (`2020-01-01`), đủ ngưỡng `200,000` | JWT User; `{"code":"EXPIRED","total_amount":200000,"user_id":<uid>}` | `400` | Từ chối vì hết hạn | **ĐẠT (PASS)** — HTTP `400`, `"Mã giảm giá đã hết hạn"` (5/5 assertions) |
| **TC21** | Tổ hợp ngưỡng & hạn dùng (C2 + C3) | Mã `EXPIRED` đồng thời dưới ngưỡng (`50,000 < 100,000`) | JWT User; `{"code":"EXPIRED","total_amount":50000,"user_id":<uid>}` | `400` | Từ chối (`400`) | **ĐẠT (PASS)** — HTTP `400`, `"Đơn hàng chưa đủ giá trị tối thiểu 100.000 ₫..."` (5/5 assertions) |
| **TC22** | Mã hết hạn (C2) | Mã hết hạn ngày hôm qua (`YEST`, tạo qua Admin) | B1: Admin tạo `YEST` (`id:6`, `2026-12-07`); B2: User áp dụng | `400` | Từ chối vì hết hạn (C2) | **ĐẠT (PASS)** — HTTP `400`, `"Mã giảm giá đã hết hạn"` (5/5 assertions) |
| **TC23** | Giới hạn lượt dùng (C5) | Dùng `SAVE10` (`max = 1`) lần 2 bởi cùng 1 user | Chuẩn bị User sạch; Lần 1 áp dụng `SAVE10`; Lần 2 áp dụng lại `SAVE10` | L1: `200`; L2: `400` | Lần 1 thành công; Lần 2 từ chối `400` | **LỖI (FAIL)** — Lần 1 sai công thức (`-4500000`/`5000000`, `BUG-FR09-01`); Lần 2 vẫn trả HTTP `200` thay vì `400` (`BUG-FR09-04`) |
| **TC24** | Giới hạn lượt dùng (C5) | Dùng `VIP100` (`max = 2`) đúng biên lần 2/2 | Chuẩn bị User sạch; Lần 1 & Lần 2 áp dụng `VIP100` (`400k`) | L1: `200`; L2: `200` | Cả 2 lần thành công (`discount: 100000`, `final: 300000`) | **ĐẠT (PASS)** — Cả Lần 1 & Lần 2 đều HTTP `200`, `discount: 100000`, `final: 300000` (6/6 assertions mỗi lần) |
| **TC25** | Giới hạn lượt dùng (C5) | Dùng `VIP100` (`max = 2`) vượt biên lần 3/2 | Tiếp nối `TC24`, cùng user áp dụng `VIP100` lần thứ 3 | `400` | Từ chối `400` vì vượt quá `max_uses_per_user = 2` | **LỖI (FAIL)** — Vẫn trả HTTP `200` (`discount: 100000`, `final: 300000`) thay vì `400` (`BUG-FR09-04`) |
| **TC26** | Giới hạn lượt dùng (C5) | User B sạch áp dụng `SAVE10` khi User A đã dùng hết lượt | User A áp dụng `SAVE10` (1/1); User B sạch áp dụng `SAVE10` | `200` | User B thành công (`discount: 50000`, `final: 450000`) | **LỖI (FAIL)** — HTTP `200` nhưng cả User A & User B đều sai công thức `SAVE10` (`-4500000`/`5000000`, `BUG-FR09-01`) |
| **TC27** | Xác thực & Bảo mật (C4) | Gọi API **không có** header `Authorization` | Không gửi Bearer token; body hợp lệ | `401` | Từ chối `401 Unauthorized` (C4, `SEC-02`) | **LỖI (FAIL)** — Trả HTTP `200` (`success: true`) thay vì `401` (`BUG-FR09-03`) |
| **TC28** | Xác thực & Bảo mật (C4) | Gửi JWT Token sai / giả mạo (`Bearer invalid.jwt.token`) | `Authorization: Bearer invalid.jwt.token`; body hợp lệ | `401` | Từ chối `401 Unauthorized` (C4, `SEC-02`) | **LỖI (FAIL)** — Trả HTTP `200` (`success: true`) thay vì `401` (`BUG-FR09-03`) |
| **TC29** | Bảo mật (IDOR) | JWT của User A gửi `user_id` của User B *(User B chưa dùng `SAVE10`)* | `Authorization: Bearer <tokenUserA>`; `user_id: <uidB>` | `400` | Từ chối `400 Bad Request` do sai `user_id` so với JWT | **LỖI (FAIL)** — Trả HTTP `200` (`success: true`) thay vì `400` (`BUG-FR09-03`) |
| **TC30** | Bảo mật (`SEC-05`) | SQL Injection trong trường `code` | JWT User; `{"code":"' OR '1'='1' --","total_amount":500000,"user_id":<uid>}` | `404` | Từ chối `404 Not Found`, không `500`/lộ SQLite | **ĐẠT (PASS)** — HTTP `404`, `"Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa"` (5/5 assertions) |
| **TC31** | Thiếu tham số | Thiếu `user_id` trong body khi đã có JWT hợp lệ | JWT User; `{"code":"SAVE10","total_amount":500000}` | `400` | Từ chối `400 Bad Request` do thiếu `user_id` | **LỖI (FAIL)** — Trả HTTP `200` (`success: true`) thay vì `400` (`BUG-FR09-03`) |
| **TC32** | Thiếu trường / Kiểu | Thiếu trường `code` trong body | JWT User; `{"total_amount":500000,"user_id":<uid>}` | `400` | Từ chối `400`, báo thiếu mã giảm giá | **ĐẠT (PASS)** — HTTP `400`, `"Vui lòng nhập mã giảm giá"` (5/5 assertions) |
| **TC33** | Thiếu trường / Kiểu | Thiếu trường `total_amount` trong body | JWT User; `{"code":"SAVE10","user_id":<uid>}` | `400` | Từ chối `400`, báo thiếu tổng đơn hàng | **ĐẠT (PASS)** — HTTP `400`, báo chưa đủ giá trị tối thiểu (5/5 assertions) |
| **TC34** | Thiếu trường / Kiểu | `total_amount` sai kiểu dữ liệu chuỗi chữ (`"abc"`) | JWT User; `{"code":"SAVE10","total_amount":"abc","user_id":<uid>}` | `400` | Từ chối `400`, không `NaN`/`500` | **ĐẠT (PASS)** — HTTP `400`, báo chưa đủ giá trị tối thiểu (5/5 assertions) |
| **TC35** | Schema JSON | Kiểm tra JSON Schema phản hồi thành công (`200 OK`) | JWT User; `{"code":"SAVE10","total_amount":500000,"user_id":<uid>}` | `200` | Có `discount_amount`, `final_amount` khớp công thức | **LỖI (FAIL)** — HTTP `200` đúng cấu trúc JSON nhưng sai công thức (`-4500000`/`5000000`, `BUG-FR09-01`) |
| **TC36** | Schema JSON | Kiểm tra JSON Schema phản hồi lỗi (`400`) | JWT User; `{"code":"EXPIRED","total_amount":500000,"user_id":<uid>}` | `400` | JSON object có `error`/`message`, không HTML/stack trace | **ĐẠT (PASS)** — HTTP `400`, `{"error":"Mã giảm giá đã hết hạn"}` (5/5 assertions) |

---

## 5. Bước 3 — 11 Test Case Mở rộng do Sinh viên bổ sung & Kết quả Thực thi (`TC37`–`TC47`)

| ID | Nhóm | Tên Test Case | Input / Kịch bản thực hiện | HTTP Mong đợi | Kết quả mong đợi & Assertions | Lý do AI bỏ sót | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- | :--- |
| **TC37** | Công thức & Biên giảm giá | Mã giảm phần trăm bằng `0%` (`discount_value = 0`) | Admin tạo `ZERO0` (`id:7`, `percent`, `0`); User áp dụng với `total_amount: 500000` | `200` | `discount_amount === 0`, `final_amount === 500000` | AI chỉ bám 4 mã seed sẵn có, bỏ sót biên `0%` tạo động qua Admin | **LỖI (FAIL)** — HTTP `200` nhưng trả **`discount_amount: 500000`, `final_amount: 0`** (giảm 0% thành miễn phí 100%! `BUG-FR09-01`) |
| **TC38** | Công thức & Biên giảm giá | Mã giảm phần trăm bằng `50%` (`discount_value = 50`) | Admin tạo `HALF50` (`id:8`, `percent`, `50`); User áp dụng với `total_amount: 400000` | `200` | `discount_amount === 200000`, `final_amount === 200000` | AI chỉ dùng `SAVE10` (`10%`), chưa kiểm chứng công thức `%` với mức khác | **LỖI (FAIL)** — HTTP `200` nhưng trả **`discount_amount: -19600000`, `final_amount: 20000000`** (`BUG-FR09-01`) |
| **TC39** | Công thức & Biên giảm giá | Mã giảm cố định (`fixed`) lớn hơn `total_amount` | Admin tạo `OVERFIX` (`id:9`, `fixed`, `500k`, min `100k`); User áp dụng trên đơn `200k` | `200` | `final_amount >= 0`, không trả số âm | AI chỉ test mã mẫu (`50k < 500k`), bỏ sót edge case `discount_value > total_amount` | **LỖI (FAIL)** — HTTP `200` nhưng trả **`final_amount: -300000`** (âm tiền thanh toán! `BUG-FR09-05`) |
| **TC40** | Bảo mật (C4 & C5) | Gọi API **không có token** lẫn **không có `user_id`** | Không header `Authorization`; `{"code":"SAVE10","total_amount":500000}` | `401` | Từ chối `401 Unauthorized` (C4, `SEC-02`) | AI tách riêng thiếu token và thiếu `user_id`, bỏ sót tổ hợp bypass đồng thời C4 + C5 | **LỖI (FAIL)** — Trả HTTP `200` (`success: true`) thay vì `401` (`BUG-FR09-03`) |
| **TC41** | Bảo mật & Lượt dùng (C5) | Gửi `user_id = 0` lặp 2 lần kiểm tra bypass C5 | JWT User; gửi 2 lần `{"code":"SAVE10","total_amount":500000,"user_id":0}` | `400` | Từ chối `400`, không bỏ qua C5 vì `0` là falsy trong JS | AI không dự đoán lỗi đặc thù JS (`0` là falsy trong `if (user_id)`) | **LỖI (FAIL)** — Cả 2 lần đều trả HTTP `200` (`success: true`) thay vì `400` (`BUG-FR09-03`) |
| **TC42** | Bảo mật (IDOR chiều 1) | IDOR chiều 1 — User A hết lượt `SAVE10` mượn `user_id` User B | User A dùng `SAVE10` (1/1); sau đó JWT User A gửi `user_id: <uidB>` | `400` | Từ chối `400`, không cho mượn lượt User B | `TC29` gốc chỉ test đơn lẻ sai `user_id`, chưa dựng kịch bản mượn lượt vượt C5 | **LỖI (FAIL)** — `TC42a` sai công thức `percent`; `TC42b` trả HTTP `200` thay vì `400` (`BUG-FR09-03`) |
| **TC43** | Bảo mật (IDOR chiều 2) | IDOR chiều 2 — User A gửi `user_id` User B để chặn oan User B | B1: JWT User A gửi `user_id: <uidB>`; B2: JWT User B thật áp dụng `SAVE10` | B1: `400`; B2: `200` | B1 bị chặn `400`; B2 thành công `200` | AI không thiết kế kịch bản tấn công 2 chiều kiểm chứng tác động lên nạn nhân | **LỖI (FAIL)** — `TC43a` trả HTTP `200` thay vì `400` (`BUG-FR09-03`); `TC43b` sai công thức `percent` (`BUG-FR09-01`) |
| **TC44** | Tổ hợp ngưỡng & hạn dùng (C2 + C3) | Mã `EXPIRED` nhưng `total_amount` đúng bằng ngưỡng `100,000` | JWT User; `{"code":"EXPIRED","total_amount":100000,"user_id":<uid>}` | `400` | Từ chối `400` **và thông báo lỗi chứa `"hết hạn"` / `"expired"`** | AI bỏ sót điểm biên `100k` kết hợp kiểm tra nội dung thông báo lỗi đúng nguyên nhân C2 | **LỖI (FAIL)** — HTTP `400` nhưng trả `"Đơn hàng chưa đủ giá trị tối thiểu 100.000 ₫..."` thay vì lỗi hết hạn do lỗi biên `<=` (`BUG-FR09-02`) |
| **TC45** | Biên ngày tháng (C2) | Mã có `expired_at` sai định dạng chữ cái (`"not-a-date"`) | Admin tạo `BADDATE` (`id:10`, `expired_at: "not-a-date"`); User áp dụng với `500k` | `400` | Từ chối `400`, không để bẫy `Invalid Date` lọt C2 | AI giả định `expired_at` luôn chuẩn `YYYY-MM-DD`, bỏ qua bẫy `Invalid Date` JS | **LỖI (FAIL)** — Trả HTTP `200` (`success: true`) thay vì `400` (`BUG-FR09-06`) |
| **TC46** | Protocol / Header | Thiếu header `Content-Type: application/json` (`text/plain`) | Header `Content-Type: text/plain` + JWT User; raw body hợp lệ | `400` | Từ chối `400` dạng JSON, không crash `500` HTML | AI mặc định mọi request có header JSON chuẩn | **LỖI (FAIL)** — Crash **HTTP `500`**, trả `text/html` lộ stack trace `TypeError: Cannot destructure property 'code' of 'req.body' as it is undefined.` (`BUG-FR09-07`) |
| **TC47** | Kiểu dữ liệu | Gửi `total_amount` dạng chuỗi số (`"500000"`) | `Content-Type: application/json` + JWT User; `total_amount: "500000"` | `400` | Từ chối `400` do sai kiểu dữ liệu (`string` thay vì `number`) | AI chỉ test `"abc"` (`TC34`), bỏ sót chuỗi chữ số dễ bị JS ép kiểu ngầm | **LỖI (FAIL)** — Trả HTTP `200` (`success: true`) thay vì `400` (`BUG-FR09-07`) |

---

## 6. Tóm tắt Kết quả Chạy Data-Driven 10 dòng CSV (`newman_fr09_datadriven.html`)

Chạy folder `10 - Data-Driven (CSV Runner)` với tệp [fr09_coupon_bva.csv](../postman/fr09_coupon_bva.csv) qua Newman:
- **Tổng số vòng lặp (Iterations):** `10` | **Tổng Assertions:** `40` | **Đạt:** `6/10` dòng (`33/40` assertions) | **Lỗi:** `4/10` dòng (`7/40` assertions).

| Iteration | Case ID | Mô tả trường hợp biên | HTTP Mong đợi | HTTP Thực tế | Phản hồi thực tế | Kết quả | Bug liên quan |
| :---: | :---: | :--- | :---: | :---: | :--- | :---: | :--- |
| 1 | **DD01** | Biên đúng ngưỡng `SAVE10` (`total = 300,000`) | `200` | `400` | `{"error":"Đơn hàng chưa đủ giá trị tối thiểu 300.000 ₫..."}` | **LỖI (FAIL)** | `BUG-FR09-02` |
| 2 | **DD02** | Biên dưới - 1 `SAVE10` (`total = 299,999`) | `400` | `400` | `{"error":"Đơn hàng chưa đủ giá trị tối thiểu 300.000 ₫..."}` | **ĐẠT (PASS)** | — |
| 3 | **DD03** | Biên trên + 1 `SAVE10` (`total = 300,001`) | `200` | `200` | `discount_amount: -2700009`, `final_amount: 3000010` | **LỖI (FAIL)** | `BUG-FR09-01` |
| 4 | **DD04** | Biên đúng ngưỡng `BIGBUY` (`total = 500,000`) | `200` | `400` | `{"error":"Đơn hàng chưa đủ giá trị tối thiểu 500.000 ₫..."}` | **LỖI (FAIL)** | `BUG-FR09-02` |
| 5 | **DD05** | Biên dưới - 1 `BIGBUY` (`total = 499,999`) | `400` | `400` | `{"error":"Đơn hàng chưa đủ giá trị tối thiểu 500.000 ₫..."}` | **ĐẠT (PASS)** | — |
| 6 | **DD06** | Biên đúng ngưỡng `VIP100` (`total = 300,000`) | `200` | `400` | `{"error":"Đơn hàng chưa đủ giá trị tối thiểu 300.000 ₫..."}` | **LỖI (FAIL)** | `BUG-FR09-02` |
| 7 | **DD07** | Biên tổng đơn bằng `0` (`SAVE10`) | `400` | `400` | `{"error":"Đơn hàng chưa đủ giá trị tối thiểu 300.000 ₫..."}` | **ĐẠT (PASS)** | — |
| 8 | **DD08** | Biên tổng đơn âm `-100,000` (`SAVE10`) | `400` | `400` | `{"error":"Đơn hàng chưa đủ giá trị tối thiểu 300.000 ₫..."}` | **ĐẠT (PASS)** | — |
| 9 | **DD09** | `EXPIRED` đúng biên ngưỡng `100,000` | `400` | `400` | `{"error":"Đơn hàng chưa đủ giá trị tối thiểu 100.000 ₫..."}` *(lưu ý: pass mã 400 do lỗi ngưỡng `BUG-FR09-02`, đã bắt rõ ở `TC44`)* | **ĐẠT (PASS)** | *(xem `TC44`)* |
| 10 | **DD10** | Mã không tồn tại `NOTEXIST99` | `404` | `404` | `{"error":"Mã giảm giá không tồn tại hoặc đã bị vô hiệu hóa"}` | **ĐẠT (PASS)** | — |
