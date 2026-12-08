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