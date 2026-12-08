# Prompt log

## Lượt 1

Tool: Antigravity

Thời gian: 08/12/2026 12:49:04 (UTC+07:00)

### Prompt

```text
đọc giúp tôi 2 file đặc tả hệ thống eshop, các file yêu cầu HW06, tóm tắt nhanh 3 api là đăng ký tài khoản FR-01, áp dụng mã giảm giá FR-09 và admin thêm sản phẩm mới FR-15 , chưa cần tạo test case vội, đọc file prompt_log.md, nó có một example cho việc log lại các prompt, tôi cần bạn tự động log tất cả các prompt vào đó.
```

### Output

```text
Đã đọc 2 file đặc tả EShop (eshop-sut/README.md, eshop-sut/api_specification.md), các file yêu cầu HW06 (2026.HW06.API Testing_Vi.md, 2026.HW06.API Testing_En.md, ___2026.Homework.Policies.md) và file prompt_log.md.

1. Bối cảnh yêu cầu HW06 (tóm tắt):
- Bộ 3 API đã chọn hợp lệ theo 3 Pool: Pool A (FR-01), Pool B (FR-09), Pool C (FR-15).
- Quy trình mỗi API: Sinh test case theo từng bước (≥ 35 TC/API, phủ domain partitions, state transitions, security SEC-01–SEC-07, schema validation) -> Audit (VALID/INVALID/INCOMPLETE) -> Mở rộng (≥ 5 TC tự thêm) -> Thực thi Postman + Newman (header X-Student-Id: {StudentID}) -> Báo cáo bug (Markdown + GitHub Issues + ảnh chụp).
- Yêu cầu bổ sung: dùng nhiều tính năng Postman, CI/CD (2 commit: 1 pass all, 1 fail 1 TC), thiết kế AI-driven API test generator (sơ đồ tự vẽ + mã giả), AI Audit Report + AI Critique (200–300 từ), Git commit log từng bước.

2. Tóm tắt nhanh 3 API (Base URL: http://localhost:3000):

- API 1 — Đăng ký tài khoản (FR-01, Pool A):
  - Endpoint: POST /api/register (public).
  - Body (JSON): name, email, password.
  - Phản hồi thành công (200 OK): {"message": "User registered successfully", "id": 1}.
  - Quy tắc & bảo mật: Bắt buộc đủ Họ Tên, Email, Mật khẩu; Email đúng định dạng (user@domain.com) và duy nhất; Mật khẩu mạnh (>= 8 ký tự, >= 1 hoa, 1 thường, 1 số, 1 ký tự đặc biệt trong @ $ ! % * ? &); SRS còn yêu cầu xác nhận mật khẩu trên form; SEC-01 (không lưu plaintext), SEC-05 (Parameterized Query).

- API 2 — Áp dụng mã giảm giá (FR-09, Pool B):
  - Endpoint: POST /api/apply-coupon.
  - Auth: FR-09 (C4) & SEC-02 yêu cầu JWT Token hợp lệ (Authorization: Bearer <token>); lưu ý api_specification.md mục 5.1 có truyền user_id trong body và chưa ghi chú header Bearer (điểm cần kiểm tra về auth/IDOR).
  - Body (JSON): code, total_amount, user_id.
  - Phản hồi thành công: JSON chứa discount_amount và final_amount.
  - 5 điều kiện bắt buộc (C1–C5): C1 mã tồn tại & is_active = 1; C2 còn hạn (< expired_at); C3 total_amount >= min_order_amount; C4 đã đăng nhập (JWT hợp lệ); C5 số lần đã dùng của user < max_uses_per_user.
  - Công thức: percent -> total * discount_value / 100; fixed -> discount_value; final_amount = total - discount_amount.
  - Mã mẫu: SAVE10 (10%, min 300k, 1 lần), BIGBUY (50k, min 500k, 1 lần), VIP100 (100k, min 300k, 2 lần), EXPIRED (20%, min 100k, hạn 2020-01-01, 1 lần).

- API 3 — Admin thêm sản phẩm mới (FR-15 & FR-12, Pool C):
  - Endpoint: POST /api/products.
  - Auth: Bắt buộc Authorization: Bearer <token> hợp lệ và role = 'admin' (FR-12, SEC-02, SEC-03).
  - Body (JSON): name, price, description, imageUrl, category_id.
  - Ràng buộc đầu vào: name bắt buộc, tối đa 255 ký tự; price bắt buộc, số dương (> 0); category_id bắt buộc, phải thuộc danh mục có sẵn.
  - Bảo mật liên quan: SEC-02, SEC-03 (chặn user thường/leo thang đặc quyền), SEC-04 (escape/XSS), SEC-05 (SQLi).

Chưa tạo test case theo yêu cầu. Đã tự động ghi log Lượt 1 vào prompt_log.md và sẽ tiếp tục ghi log cho các lượt tiếp theo.
```


## Lượt 2

Tool: Antigravity

Thời gian: 08/12/2026 13:02:49 (UTC+07:00)

### Prompt

```text
tạo thêm các file cần thiết như gitignore, Report.md README.md,... cho bài nộp, commit, làm api đăng ký tài khoản trước, phân tích phân vùng và giá trị biên cho tên, email và mật khẩu, rồi tạo khoảng 35 test case dạng bảng phủ các trường hợp hợp lệ, thiếu trường, sai định dạng, biên mật khẩu, trùng email, trạng thái sau đăng ký và kiểm tra cấu trúc json trả về
```

### Output

```text
1. Đã khởi tạo bộ file cấu trúc bài nộp HW06 và tạo commit khởi tạo (48fcefb):
- .gitignore, README.md (bảng tóm tắt kiểm thử & bảng tự đánh giá), Report.md, Bug_Report.md, CICD_Report.md, AI_Critique.md, AI_Audit_Report.md, prompt_log.md.

2. Đã phân tích Phân vùng Tương đương (EP) & Giá trị Biên (BVA) cho API 1 — FR-01 (POST /api/register):
- name: hợp lệ (ASCII/tiếng Việt, biên dưới 1 ký tự) vs không hợp lệ (thiếu, rỗng "", toàn khoảng trắng, null/sai kiểu).
- email: hợp lệ (chuẩn, có ./+/subdomain) vs không hợp lệ (thiếu/rỗng/null, thiếu @, thiếu local, thiếu domain/TLD, có khoảng trắng, nhiều @, trùng email seed/vừa tạo/khác hoa-thường).
- password: biên độ dài (0, 7 [invalid], 8 [valid], 9 [valid], 64 [valid]) và phân vùng độ mạnh (thiếu chữ hoa, thiếu chữ thường, thiếu chữ số, thiếu ký tự đặc biệt, ký tự đặc biệt ngoài tập @$!%*?&).

3. Đã sinh 36 test case (TC01–TC36) dạng bảng cho POST /api/register lưu tại testcases/FR01_register_testcases.md (cập nhật Report.md và README.md):
- Hợp lệ: TC01–TC06 (6 TC)
- Thiếu trường / rỗng / null: TC07–TC13 (7 TC)
- Sai định dạng email: TC14–TC19 (6 TC)
- Phân vùng & giá trị biên mật khẩu: TC20–TC28 (9 TC)
- Trùng email: TC29–TC31 (3 TC)
- Trạng thái sau đăng ký & bảo mật cơ bản: TC32–TC34 (3 TC)
- Kiểm tra cấu trúc JSON trả về (Schema Validation): TC35–TC36 (2 TC)

Đã ghi log Lượt 2 vào prompt_log.md và commit bước sinh test case cho FR-01.
```