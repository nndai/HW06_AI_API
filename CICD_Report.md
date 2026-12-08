# Báo cáo Tích hợp CI/CD (CI/CD Report) — HW06

## 1. Cấu hình Pipeline (GitHub Actions + Newman)
- **Tệp cấu hình:** [.github/workflows/api-tests.yml](./.github/workflows/api-tests.yml)
- **Sự kiện kích hoạt (`on`):** `push` / `pull_request` vào nhánh `main` hoặc `master`, và `workflow_dispatch` (chạy thủ công trên GitHub).
- **Quy trình các bước trong job `api-tests` (`ubuntu-latest`, Node.js 20):**
  1. Checkout kho mã nguồn bài làm HW06 (`actions/checkout@v4`).
  2. Clone kho mã nguồn EShop SUT (`https://github.com/ttbhanh/eshop-sut.git`), cài đặt thư viện trong `eshop-sut/backend`.
  3. Khởi chạy backend EShop trên nền (`node server.js`) tại `http://localhost:3000` và kiểm tra health-check (`curl -sf http://localhost:3000/api/products`, tối đa 30 giây).
  4. Cài đặt `newman` và `newman-reporter-htmlextra`.
  5. Chạy **CI API Gate Suite** ([CI_API_Gate.postman_collection.json](./postman/CI_API_Gate.postman_collection.json)) phủ đủ 3 API (`FR-01`, `FR-09`, `FR-15`) với header `X-Student-Id: 23120226` và xuất báo cáo `reports/ci/newman_ci_gate.html` (bước quyết định trạng thái Pass/Fail của pipeline).
  6. Chạy bổ sung cả 3 bộ kiểm thử đầy đủ (`FR01`, `FR09`, `FR15`) để xuất báo cáo HTML đầy đủ (`reports/ci/newman_fr01_full.html`, `newman_fr09_full.html`, `newman_fr15_full.html`).
  7. Lưu toàn bộ báo cáo Newman HTML và log server làm **GitHub Actions Artifact** (`newman-html-reports`, `actions/upload-artifact@v4`, `if: always()`, lưu giữ 14 ngày).

---

## 2. Hai lần chạy Pipeline mẫu (2 Sample Commits)

### 2.1. Commit 1 — Tất cả test case API đều đạt (All Passing ✅)
- **Bộ kiểm thử Gate:** `postman/CI_API_Gate.postman_collection.json` (5 requests phủ `FR-01`, `FR-09`, `FR-15` đều đạt 100%).
- **Commit hash / link:** *(Cập nhật sau khi push lên GitHub)*
- **Workflow Run link:** *(Cập nhật link GitHub Actions run màu xanh)*
- **Ảnh chụp màn hình:** *(Đính kèm ảnh chụp Actions run + Artifact `newman-html-reports`)*

### 2.2. Commit 2 — Một test case bị lỗi (One Failing ❌)
- **Cách tái hiện:** Bật/thêm 1 test case bắt lỗi thực tế của SUT (ví dụ `FR-09` áp dụng `SAVE10` kiểm tra `discount_amount === 50000` hoặc `FR-15` user thường gọi `POST /api/products` kỳ vọng `403`) vào `CI_API_Gate.postman_collection.json` rồi push commit thứ 2 để pipeline báo đỏ đúng 1 test case lỗi.
- **Commit hash / link:** *(Cập nhật sau khi push commit thứ 2)*
- **Workflow Run link:** *(Cập nhật link GitHub Actions run màu đỏ)*
- **Ảnh chụp màn hình:** *(Đính kèm ảnh chụp bước Newman fail 1 test case + Artifact HTML)*
