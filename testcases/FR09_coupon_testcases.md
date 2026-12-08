# API 2 — FR-09: Áp dụng mã giảm giá (`POST /api/apply-coupon`)

> **Nguồn đặc tả:** `eshop-sut/README.md` (FR-09, SEC-02, SEC-05) và `eshop-sut/api_specification.md` (Mục 5.1).  
> **Endpoint:** `POST http://localhost:3000/api/apply-coupon`  
> **Headers:** `Content-Type: application/json`, `Authorization: Bearer <token>` (theo điều kiện C4 & `SEC-02`), `X-Student-Id: {StudentID}`  
> **Trạng thái:** Bước 1 — Sinh phân tích EP/BVA và 36 test case bằng AI (chưa kiểm duyệt / chưa thực thi).

---

## 1. Tóm tắt Đặc tả, 5 Điều kiện (C1–C5) & Mã mẫu

### 1.1. 5 Điều kiện bắt buộc (tất cả phải thỏa mãn)
| Mã | Điều kiện | Mô tả |
| :---: | :--- | :--- |
| **C1** | **Mã tồn tại & đang hoạt động** | Mã tồn tại trong CSDL và có `is_active = 1` |
| **C2** | **Còn hạn sử dụng** | Ngày hiện tại < `expired_at` |
| **C3** | **Đủ ngưỡng đơn hàng** | `total_amount >= min_order_amount` |
| **C4** | **Đã đăng nhập** | Người dùng phải có JWT Token hợp lệ (`Authorization: Bearer <token>`) |
| **C5** | **Chưa dùng hết lượt** | Số lần user đã dùng mã này < `max_uses_per_user` |

### 1.2. Công thức tính giảm giá
- Loại `percent`: `discount_amount = total_amount × discount_value / 100`
- Loại `fixed`: `discount_amount = discount_value`
- Tổng cuối cùng: `final_amount = total_amount - discount_amount`

### 1.3. Mã giảm giá mẫu (Seed Data)
| Mã (`code`) | Loại (`type`) | Giá trị (`discount_value`) | Ngưỡng tối thiểu (`min_order_amount`) | Hạn dùng (`expired_at`) | Số lần/người (`max_uses_per_user`) |
| :--- | :---: | :---: | :---: | :---: | :---: |
| `SAVE10` | `percent` | `10%` | `300,000 ₫` | `2099-12-31` | `1` |
| `BIGBUY` | `fixed` | `50,000 ₫` | `500,000 ₫` | `2099-12-31` | `1` |
| `VIP100` | `fixed` | `100,000 ₫` | `300,000 ₫` | `2099-12-31` | `2` |
| `EXPIRED` | `percent` | `20%` | `100,000 ₫` | `2020-01-01` | `1` |

---

## 2. Phân tích Phân vùng Tương đương (EP) & Giá trị Biên (BVA)

### 2.1. Tham số `code` (C1, C2)
| Phân vùng | Loại | Mô tả | Giá trị đại diện |
| :--- | :---: | :--- | :--- |
| **EP-C1** | Hợp lệ | Mã tồn tại, `is_active = 1`, còn hạn (`percent` / `fixed`) | `"SAVE10"`, `"BIGBUY"`, `"VIP100"` |
| **EP-C2** | Không hợp lệ | Mã không tồn tại hoặc đã bị admin xóa | `"NOTEXIST99"` |
| **EP-C3** | Không hợp lệ | Mã tồn tại nhưng đã bị tắt (`is_active = 0`) | Mã inactive |
| **EP-C4** | Không hợp lệ | Mã đã hết hạn (`expired_at` trong quá khứ) | `"EXPIRED"` (`2020-01-01`), mã hết hạn hôm qua |
| **EP-C5** | Không hợp lệ | Thiếu trường `code`, rỗng `""`, khoảng trắng, sai hoa/thường hoặc SQLi | *(thiếu)*, `""`, `"   "`, `"save10"`, `"' OR '1'='1' --"` |

### 2.2. Tham số `total_amount` (C3 — Giá trị biên ngưỡng tối thiểu)
| Phân vùng / Biên | Loại | Mô tả | Giá trị đại diện / Biên |
| :--- | :---: | :--- | :--- |
| **BVA-T0** | Không hợp lệ | Giá trị âm hoặc bằng `0` | `-100000`, `0` |
| **BVA-T1** | Không hợp lệ (Biên dưới - 1) | Nhỏ hơn `min_order_amount` đúng 1 đơn vị | `299999` (`SAVE10`/`VIP100`), `499999` (`BIGBUY`) |
| **BVA-T2** | Hợp lệ (Đúng biên) | Bằng chính xác `min_order_amount` (`>=`) | `300000` (`SAVE10`/`VIP100`), `500000` (`BIGBUY`) |
| **BVA-T3** | Hợp lệ (Biên trên + 1) | Lớn hơn `min_order_amount` 1 đơn vị hoặc giá trị lớn / số lẻ | `300001`, `333333`, `10000000` |
| **EP-T4** | Không hợp lệ | Thiếu trường `total_amount` hoặc sai kiểu (`"abc"`, `null`) | *(thiếu)*, `"abc"`, `null` |

### 2.3. Xác thực `Authorization` & `user_id` (C4, C5, IDOR)
| Phân vùng / Biên | Loại | Mô tả | Giá trị đại diện / Biên |
| :--- | :---: | :--- | :--- |
| **EP-A1** | Hợp lệ | JWT hợp lệ, số lần dùng `< max_uses_per_user` | Lần `1/1` (`SAVE10`), Lần `1/2` & `2/2` (`VIP100`) |
| **BVA-U1** | Không hợp lệ (Vượt biên lượt) | Số lần dùng `== max_uses_per_user` (dùng thêm lần nữa) | Lần `2` với `SAVE10`, Lần `3` với `VIP100` |
| **EP-A2** | Không hợp lệ | Không có header `Authorization` hoặc JWT sai/hết hạn | *(thiếu token)*, `Bearer invalid.token` |
| **EP-A3** | Không hợp lệ (IDOR) | JWT của User A nhưng gửi `user_id` của User B trong body | Token User A + `user_id` của User B |

> **Lưu ý đối chiếu SRS vs API Spec:** `api_specification.md` mục 5.1 có trường `user_id` trong body và không ghi chú header `Authorization`, trong khi SRS (`FR-09` C4 & `SEC-02`) yêu cầu JWT hợp lệ — đây là điểm trọng tâm để kiểm thử bảo mật (missing auth & IDOR).

---

## 3. Bộ 36 Test Case cho `POST /api/apply-coupon` (Bước 1 — AI Generated)

| ID | Nhóm | Tên Test Case | Input Body & Header (tóm tắt) | HTTP Mong đợi | Kết quả mong đợi & Assertions | Kết quả thực tế |
| :--- | :--- | :--- | :--- | :---: | :--- | :--- |
| **TC01** | Hợp lệ & Công thức | Áp dụng `SAVE10` (`percent` 10%) hợp lệ | JWT User; `{"code":"SAVE10","total_amount":500000,"user_id":<uid>}` | `200` | `discount_amount === 50000`, `final_amount === 450000` | |
| **TC02** | Hợp lệ & Công thức | Áp dụng `BIGBUY` (`fixed` 50,000) hợp lệ | JWT User; `{"code":"BIGBUY","total_amount":600000,"user_id":<uid>}` | `200` | `discount_amount === 50000`, `final_amount === 550000` | |
| **TC03** | Hợp lệ & Công thức | Áp dụng `VIP100` (`fixed` 100,000) hợp lệ lần 1 | JWT User; `{"code":"VIP100","total_amount":400000,"user_id":<uid>}` | `200` | `discount_amount === 100000`, `final_amount === 300000` | |
| **TC04** | Hợp lệ & Công thức | Công thức phần trăm với tổng tiền số lẻ (`SAVE10`) | JWT User; `{"code":"SAVE10","total_amount":333333,"user_id":<uid>}` | `200` | `discount_amount === 33333.3` (hoặc làm tròn nhất quán), `final_amount === total_amount - discount_amount` | |
| **TC05** | Hợp lệ & Công thức | Áp dụng `SAVE10` với đơn hàng giá trị lớn (`10,000,000`) | JWT User; `{"code":"SAVE10","total_amount":10000000,"user_id":<uid>}` | `200` | `discount_amount === 1000000`, `final_amount === 9000000` | |
| **TC06** | Hợp lệ / Định dạng mã | Gửi mã chữ thường `"save10"` thay vì `"SAVE10"` | JWT User; `{"code":"save10","total_amount":500000,"user_id":<uid>}` | `400` / `404` | Từ chối nếu phân biệt hoa/thường *(hoặc `200` nếu chuẩn hóa uppercase — cần chốt ở bước Audit)* | |
| **TC07** | Định dạng mã | Mã có khoảng trắng đầu/cuối `" SAVE10 "` | JWT User; `{"code":" SAVE10 ","total_amount":500000,"user_id":<uid>}` | `400` / `404` | Từ chối mã không khớp nguyên văn | |
| **TC08** | Biên ngưỡng tiền (C3) | `SAVE10` đúng biên `total_amount = 300,000` (`== min`) | JWT User; `{"code":"SAVE10","total_amount":300000,"user_id":<uid>}` | `200` | Thỏa `>= 300000`; `discount_amount === 30000`, `final_amount === 270000` | |
| **TC09** | Biên ngưỡng tiền (C3) | `SAVE10` biên dưới - 1 (`total_amount = 299,999`) | JWT User; `{"code":"SAVE10","total_amount":299999,"user_id":<uid>}` | `400` | Từ chối vì chưa đạt ngưỡng `300,000 ₫` | |
| **TC10** | Biên ngưỡng tiền (C3) | `SAVE10` biên trên + 1 (`total_amount = 300,001`) | JWT User; `{"code":"SAVE10","total_amount":300001,"user_id":<uid>}` | `200` | Thành công; `discount_amount === 30000.1`, `final_amount === 270000.9` | |
| **TC11** | Biên ngưỡng tiền (C3) | `BIGBUY` đúng biên `total_amount = 500,000` (`== min`) | JWT User; `{"code":"BIGBUY","total_amount":500000,"user_id":<uid>}` | `200` | Thỏa `>= 500000`; `discount_amount === 50000`, `final_amount === 450000` | |
| **TC12** | Biên ngưỡng tiền (C3) | `BIGBUY` biên dưới - 1 (`total_amount = 499,999`) | JWT User; `{"code":"BIGBUY","total_amount":499999,"user_id":<uid>}` | `400` | Từ chối vì chưa đạt ngưỡng `500,000 ₫` | |
| **TC13** | Biên ngưỡng tiền (C3) | `VIP100` đúng biên `total_amount = 300,000` (`== min`) | JWT User; `{"code":"VIP100","total_amount":300000,"user_id":<uid>}` | `200` | Thỏa `>= 300000`; `discount_amount === 100000`, `final_amount === 200000` | |
| **TC14** | Biên ngưỡng tiền (C3) | `total_amount = 0` | JWT User; `{"code":"SAVE10","total_amount":0,"user_id":<uid>}` | `400` | Từ chối đơn hàng bằng `0` | |
| **TC15** | Biên ngưỡng tiền (C3) | `total_amount = -100,000` (số âm) | JWT User; `{"code":"SAVE10","total_amount":-100000,"user_id":<uid>}` | `400` | Từ chối tổng tiền âm, không trả `final_amount` âm | |
| **TC16** | Mã tồn tại & Active (C1) | Mã không tồn tại (`NOTEXIST99`) | JWT User; `{"code":"NOTEXIST99","total_amount":500000,"user_id":<uid>}` | `404` / `400` | Từ chối, thông báo mã giảm giá không tồn tại | |
| **TC17** | Mã tồn tại & Active (C1) | Mã đã bị tắt (`is_active = 0`) | JWT User; áp dụng mã có `is_active = 0` với `total_amount = 500000` | `400` | Từ chối vì mã không còn hoạt động (`is_active = 0`) | |
| **TC18** | Mã tồn tại & Active (C1) | Mã vừa bị Admin xóa (`DELETE /api/admin/coupons/:id`) | B1: Admin tạo & xóa mã `DELTEST`; B2: User áp dụng `DELTEST` | `404` / `400` | Từ chối vì mã không còn tồn tại trong CSDL | |
| **TC19** | Mã tồn tại & Active (C1) | `code` là chuỗi rỗng `""` | JWT User; `{"code":"","total_amount":500000,"user_id":<uid>}` | `400` | Từ chối vì mã rỗng | |
| **TC20** | Mã hết hạn (C2) | Mã mẫu hết hạn `EXPIRED` (`2020-01-01`), đủ ngưỡng `200,000` | JWT User; `{"code":"EXPIRED","total_amount":200000,"user_id":<uid>}` | `400` | Từ chối vì mã đã hết hạn sử dụng (`expired_at < now`) | |
| **TC21** | Mã hết hạn (C2) | Mã `EXPIRED` đồng thời dưới ngưỡng (`50,000 < 100,000`) | JWT User; `{"code":"EXPIRED","total_amount":50000,"user_id":<uid>}` | `400` | Từ chối (`400`), không áp dụng giảm giá | |
| **TC22** | Mã hết hạn (C2) | Mã hết hạn ngày hôm qua (tạo qua Admin) | B1: Admin tạo mã `YESTERDAY` với `expired_at` = hôm qua; B2: User áp dụng | `400` | Từ chối vì vi phạm biên ngày hết hạn (C2) | |
| **TC23** | Giới hạn lượt dùng (C5) | Dùng `SAVE10` (`max = 1`) lần 2 bởi cùng 1 user | B1: User áp dụng `SAVE10` lần 1 (`200`); B2: Cùng user áp dụng `SAVE10` lần 2 | L1: `200`; L2: `400` | Lần 1 thành công; Lần 2 từ chối vì đã dùng hết `1/1` lượt | |
| **TC24** | Giới hạn lượt dùng (C5) | Dùng `VIP100` (`max = 2`) đúng biên lần 2/2 | B1: User áp dụng `VIP100` lần 1 (`200`); B2: Cùng user áp dụng `VIP100` lần 2 | L1: `200`; L2: `200` | Cả 2 lần đều thành công (`discount_amount === 100000`) | |
| **TC25** | Giới hạn lượt dùng (C5) | Dùng `VIP100` (`max = 2`) vượt biên lần 3/2 | Tiếp nối `TC24`, cùng user áp dụng `VIP100` lần thứ 3 | `400` | Từ chối vì đã vượt quá `max_uses_per_user = 2` | |
| **TC26** | Giới hạn lượt dùng (C5) | User khác áp dụng `SAVE10` khi User A đã dùng hết lượt | User A đã dùng `SAVE10` (1/1); User B (JWT User B) áp dụng `SAVE10` lần 1 | `200` | User B vẫn áp dụng thành công (`discount_amount === 50000`) | |
| **TC27** | Xác thực & Bảo mật (C4) | Gọi API **không có** header `Authorization` | Không gửi Bearer token; `{"code":"SAVE10","total_amount":500000,"user_id":1}` | `401` | Từ chối truy cập chưa xác thực (C4, `SEC-02`) | |
| **TC28** | Xác thực & Bảo mật (C4) | Gửi JWT Token sai / giả mạo (`Bearer invalid.jwt.token`) | `Authorization: Bearer invalid.jwt.token`; body hợp lệ | `401` / `403` | Từ chối token không hợp lệ (C4, `SEC-02`) | |
| **TC29** | Bảo mật (IDOR) | JWT của User A nhưng gửi `user_id` của User B trong body | `Authorization: Bearer <tokenUserA>`; `{"code":"SAVE10","total_amount":500000,"user_id":<uidB>}` | `403` / `400` (hoặc tính theo User A) | Không được trừ lượt / kiểm tra lượt theo `user_id` của User B | |
| **TC30** | Bảo mật (`SEC-05`) | SQL Injection trong trường `code` | JWT User; `{"code":"' OR '1'='1' --","total_amount":500000,"user_id":<uid>}` | `400` / `404` | Từ chối an toàn, không áp dụng nhầm mã bất kỳ, không lỗi `500` hay lộ SQLite | |
| **TC31** | Xác thực & Trạng thái | Thiếu `user_id` trong body khi đã có JWT hợp lệ | JWT User; `{"code":"SAVE10","total_amount":500000}` | `200` hoặc `400` | Nếu backend lấy `user_id` từ JWT thì thành công (`200`), ngược lại báo thiếu tham số (`400`) *(cần chốt ở Audit)* | |
| **TC32** | Thiếu trường / Kiểu | Thiếu trường `code` trong body | JWT User; `{"total_amount":500000,"user_id":<uid>}` | `400` | Từ chối, báo thiếu mã giảm giá | |
| **TC33** | Thiếu trường / Kiểu | Thiếu trường `total_amount` trong body | JWT User; `{"code":"SAVE10","user_id":<uid>}` | `400` | Từ chối, báo thiếu tổng đơn hàng | |
| **TC34** | Thiếu trường / Kiểu | `total_amount` sai kiểu dữ liệu (`"abc"` hoặc `null`) | JWT User; `{"code":"SAVE10","total_amount":"abc","user_id":<uid>}` | `400` | Từ chối `400`, không trả `NaN` hay lỗi `500` | |
| **TC35** | Schema JSON | Kiểm tra JSON Schema phản hồi thành công (`200 OK`) | JWT User; `{"code":"SAVE10","total_amount":500000,"user_id":<uid>}` | `200` | `Content-Type` chứa `application/json`; `discount_amount` (number ≥ 0), `final_amount` (number ≥ 0), `final_amount === total_amount - discount_amount` | |
| **TC36** | Schema JSON | Kiểm tra JSON Schema phản hồi lỗi (`400`) | JWT User; `{"code":"EXPIRED","total_amount":500000,"user_id":<uid>}` | `400` | `Content-Type` chứa `application/json`; JSON object có `error` hoặc `message` (string không rỗng), không trả HTML/stack trace | |
