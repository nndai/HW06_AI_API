# Phê bình AI (AI Critique)

**1. AI sai và thiếu ở đâu?**
AI sinh đủ 36 test case mỗi API và phủ phân vùng/biên khá tốt, nhưng sai ở những điểm hệ thống. Thứ nhất, AI coi mỗi endpoint là độc lập, không xâu chuỗi `register → login → /api/users/me`, nên bỏ sót việc API trả về **mật khẩu plaintext** (`BUG-FR01-01`). Thứ hai, AI mặc định request luôn đúng `Content-Type` và luôn chạy tuần tự, vì vậy không nghĩ tới `text/plain` gây `500` kèm stack trace (`BUG-FR01-05`, `BUG-FR09-07`) hay race condition đăng ký trùng email (`TC46`). Thứ ba, AI đọc `SEC-01`/`SEC-04`/`SEC-07` như ghi chú thay vì biến thành assertion, dẫn tới bỏ sót lỗi thiếu JWT/IDOR ở `apply-coupon` và thiếu phân quyền Admin ở `products` (`BUG-FR09-03`, `BUG-FR15-01`). Thứ tư, AI tin công thức trong đề mà không kiểm chứng số học, nên không phát hiện mã `percent` nhân sai dấu (`BUG-FR09-01`).

**2. Tại sao AI bỏ sót?**
Vì AI suy luận theo *mẫu phổ biến* của một API CRUD lý tưởng, không theo đúng mã nguồn SUT: nó giả định hệ thống đã chuẩn hoá input, đã có middleware xác thực và đã ràng buộc `UNIQUE`. AI cũng yếu ở kiểm tra cần *trạng thái* (chuỗi nhiều bước) và *đồng thời* (hai request song song) — những thứ không xuất hiện trong một prompt đơn lẻ.

**3. Nguyên tắc cộng tác rút ra.**
Coi AI là người *soạn nháp*, không phải người *quyết định*: audit từng case, buộc AI nêu giả định, chủ động bổ sung lớp bảo mật – trạng thái – đồng thời, và chỉ tin kết quả khi Newman chạy thật trên SUT. Mỗi bất thường phải thành bug có bằng chứng (ảnh + issue), không dừng ở nhận xét cảm tính.
