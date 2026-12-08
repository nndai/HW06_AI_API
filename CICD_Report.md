# Báo cáo Tích hợp CI/CD (CI/CD Report) — HW06

> **Pipeline thật trên GitHub Actions**, chạy Newman trực tiếp lên EShop SUT (`http://localhost:3000`) được clone và khởi động ngay trong runner.
> Repository: **[nndai/HW06_AI_API](https://github.com/nndai/HW06_AI_API)** · Workflow file: [`.github/workflows/api-tests.yml`](./.github/workflows/api-tests.yml) ([xem trên GitHub](https://github.com/nndai/HW06_AI_API/blob/main/.github/workflows/api-tests.yml)) · [Tab Actions](https://github.com/nndai/HW06_AI_API/actions/workflows/api-tests.yml) · [Danh sách 17 Issues](https://github.com/nndai/HW06_AI_API/issues?q=is%3Aissue) · SUT: [ttbhanh/eshop-sut](https://github.com/ttbhanh/eshop-sut)
>
> ![HW06 API Testing Pipeline](https://github.com/nndai/HW06_AI_API/actions/workflows/api-tests.yml/badge.svg)

---

## 1. Tổng quan & bằng chứng 2 lần chạy mẫu

Pipeline đã được **kích hoạt thật bằng `git push`** (không phải mô phỏng). Tổng cộng **5 workflow run** tính đến commit [`e4aabcb`](https://github.com/nndai/HW06_AI_API/commit/e4aabcb) — 4 xanh, 1 đỏ (mọi commit tài liệu sau đó cũng tự kích hoạt pipeline và đều xanh):

| # | Commit | Nội dung commit | Workflow Run | Kết quả |
| :---: | :--- | :--- | :---: | :--- |
| 1 | [`2f2af4a`](https://github.com/nndai/HW06_AI_API/commit/2f2af4a) | Thêm 17 ảnh bằng chứng bug vào repo | [Run #1](https://github.com/nndai/HW06_AI_API/actions/runs/48128003872) | ✅ **Success** |
| 2 | [`bebc315`](https://github.com/nndai/HW06_AI_API/commit/bebc315) | Link 17 GitHub Issues + ảnh danh sách issue | [Run #2](https://github.com/nndai/HW06_AI_API/actions/runs/48129787642) | ✅ **Success** |
| 3 | [`d61c37e`](https://github.com/nndai/HW06_AI_API/commit/d61c37e) | **Thêm test case `CI-06` SAVE10 vào gate** → phát hiện `BUG-FR09-01` | [Run #3](https://github.com/nndai/HW06_AI_API/actions/runs/48134482891) | ❌ **Failure — đúng 1 test case** |
| 4 | [`1cf19e2`](https://github.com/nndai/HW06_AI_API/commit/1cf19e2) | Revert `CI-06` sau khi đã chụp bằng chứng (bug vẫn được track ở Issue [#6](https://github.com/nndai/HW06_AI_API/issues/6)) | [Run #4](https://github.com/nndai/HW06_AI_API/actions/runs/48136654563) | ✅ **Success** |
| 5 | [`e4aabcb`](https://github.com/nndai/HW06_AI_API/commit/e4aabcb) | Hoàn thiện báo cáo CI/CD + ảnh bằng chứng Actions | [Run #5](https://github.com/nndai/HW06_AI_API/actions/runs/48137816133) | ✅ **Success** |

**2 lần chạy mẫu theo yêu cầu đề bài:**

| Mẫu | Commit | Link workflow run | Ảnh bằng chứng |
| :--- | :--- | :--- | :--- |
| **All-Passing ✅** | [`1cf19e2`](https://github.com/nndai/HW06_AI_API/commit/1cf19e2) *(và [`e4aabcb`](https://github.com/nndai/HW06_AI_API/commit/e4aabcb) — `main` hiện tại, cũng xanh)* | [Run #4](https://github.com/nndai/HW06_AI_API/actions/runs/48136654563) | [`run_passing_summary.png`](./screenshots/cicd/run_passing_summary.png), [`run_passing_steps.png`](./screenshots/cicd/run_passing_steps.png) |
| **1-Failing ❌** | [`d61c37e`](https://github.com/nndai/HW06_AI_API/commit/d61c37e) | [Run #3](https://github.com/nndai/HW06_AI_API/actions/runs/48134482891) | [`run_failing_full.png`](./screenshots/cicd/run_failing_full.png), [`run_failing_newman_log.png`](./screenshots/cicd/run_failing_newman_log.png) |

---

## 2. Cấu hình Pipeline (GitHub Actions + Newman)

- **Tệp cấu hình:** [`.github/workflows/api-tests.yml`](./.github/workflows/api-tests.yml)
- **Sự kiện kích hoạt (`on`):** `push` / `pull_request` vào nhánh `main` hoặc `master`, và `workflow_dispatch` (chạy thủ công).
- **Runner:** `ubuntu-latest` · **Node.js:** 20 (qua `actions/setup-node@v4`).
- **Các bước trong job `api-tests`:**

| Bước | Nội dung | Vai trò |
| :---: | :--- | :--- |
| 1 | `actions/checkout@v4` | Lấy mã nguồn bài làm HW06 |
| 2 | `actions/setup-node@v4` (Node 20) | Chuẩn bị môi trường Node |
| 3 | `git clone --depth 1 https://github.com/ttbhanh/eshop-sut.git` | Lấy SUT thật ([repo SUT](https://github.com/ttbhanh/eshop-sut)) |
| 4 | `npm install` trong `eshop-sut/backend` | Cài dependencies backend |
| 5 | `nohup node server.js` + health-check `curl` (tối đa 30s) | Khởi động API tại `http://localhost:3000` |
| 6 | `npm install -g newman newman-reporter-htmlextra` | Cài Newman + reporter HTML |
| 7 | `newman run postman/CI_API_Gate.postman_collection.json ...` | **Gate bắt buộc** — quyết định Pass/Fail của pipeline |
| 8 | `newman run FR01 / FR09 / FR15 ... \|\| true` (`if: always()`) | Chạy 3 bộ full (143 TC) để xuất báo cáo HTML đầy đủ, không chặn pipeline |
| 9 | `actions/upload-artifact@v4` (`if: always()`) | Lưu `reports/ci/*.html` + `backend_server.log` (giữ 14 ngày) |

- **Header bắt buộc:** mọi request trong cả 4 collection ([FR01](./postman/FR01_Register.postman_collection.json), [FR09](./postman/FR09_ApplyCoupon.postman_collection.json), [FR15](./postman/FR15_CreateProduct.postman_collection.json), [CI Gate](./postman/CI_API_Gate.postman_collection.json)) đều tự gắn `X-Student-Id: 23120226` bằng collection-level pre-request script (biến `studentId` trong [`EShop_Local.postman_environment.json`](./postman/EShop_Local.postman_environment.json); ảnh Console: [`postman.png`](./screenshots/postman.png)).
- **Gate suite:** [`postman/CI_API_Gate.postman_collection.json`](./postman/CI_API_Gate.postman_collection.json) — 5 request phủ đủ 3 API (`FR-01` register → `FR-09` BIGBUY/EXPIRED → `FR-15` create product), mỗi request có thêm 2 assertion chung (response time `< 2000ms`, header `X-Student-Id`).

---

## 3. Run mẫu 1 — **All Passing** ✅

- **Commit:** [`1cf19e2`](https://github.com/nndai/HW06_AI_API/commit/1cf19e2) — *"ci: restore green gate after capturing 1-failing run"*
- **Workflow run:** [Run #4](https://github.com/nndai/HW06_AI_API/actions/runs/48136654563) — `Success`, tổng thời gian **31s** (job `api-tests`: 26s)
- **Kết quả gate:** 5 requests · 10 test-scripts · **15/15 assertion PASS** · 0 failed
- **Artifact:** `newman-html-reports` (**204 KB**) — tải tại [Run #4 → Artifacts](https://github.com/nndai/HW06_AI_API/actions/runs/48136654563#artifacts)
- **Ảnh bằng chứng:** [`run_passing_summary.png`](./screenshots/cicd/run_passing_summary.png), [`run_passing_steps.png`](./screenshots/cicd/run_passing_steps.png)

![Run #4 — Success](screenshots/cicd/run_passing_summary.png)

![Run #4 — tất cả các step đều xanh](screenshots/cicd/run_passing_steps.png)

---

## 4. Run mẫu 2 — **1 Test Case Failing** ❌

- **Commit:** [`d61c37e`](https://github.com/nndai/HW06_AI_API/commit/d61c37e) — *"test(ci): add FR-09 SAVE10 percent formula assertion to gate (reproduces BUG-FR09-01)"*
- **Workflow run:** [Run #3](https://github.com/nndai/HW06_AI_API/actions/runs/48134482891) — `Failure`, annotate **"Process completed with exit code 1"**
- **Thay đổi:** thêm request `CI-06` kiểm tra công thức mã `SAVE10` (`percent 10%`, đơn `500,000`):
  `discount_amount === 50000` và `final_amount === 450000` (đúng theo SRS `FR-09`).
- **Kết quả thực tế của SUT:** trả `discount_amount = -4500000`, `final_amount = 5000000` → **fail đúng 1 assertion** (18 executed / **1 failed**), 6 request đều HTTP 200, không có lỗi network → pipeline đỏ chính xác vì bug nghiệp vụ.
- **Bug tương ứng:** [`BUG-FR09-01` — Issue #6](https://github.com/nndai/HW06_AI_API/issues/6) (Critical) — chi tiết tại [Bug_Report.md](./Bug_Report.md), ảnh bằng chứng [`BUG-FR09-01.png`](./screenshots/issues/BUG-FR09-01.png).
- **Artifact:** `newman-html-reports` (**205 KB**) — [Run #3 → Artifacts](https://github.com/nndai/HW06_AI_API/actions/runs/48134482891#artifacts)
- **Ảnh bằng chứng:** [`run_failing_full.png`](./screenshots/cicd/run_failing_full.png), [`run_failing_newman_log.png`](./screenshots/cicd/run_failing_newman_log.png)

![Run #3 — Failure, annotation exit code 1, artifact vẫn được upload](screenshots/cicd/run_failing_full.png)

**Log Newman CLI của step gate (trích nguyên văn từ log thật của GitHub Actions):**

![Log Newman — 18 assertions / 1 failed, expected -4500000 to deeply equal 50000](screenshots/cicd/run_failing_newman_log.png)

> Sau khi đã lưu đủ bằng chứng, commit [`1cf19e2`](https://github.com/nndai/HW06_AI_API/commit/1cf19e2) revert lại assertion này để nhánh `main` về trạng thái xanh. Bug `BUG-FR09-01` **không bị mất dấu**: nó vẫn được kiểm tra trong bộ [`FR09_ApplyCoupon`](./postman/FR09_ApplyCoupon.postman_collection.json) (chạy ở bước 8, báo cáo [`newman_fr09_full.html`](./reports/newman_fr09_full.html)) và được theo dõi tại [Issue #6](https://github.com/nndai/HW06_AI_API/issues/6).

---

## 5. Artifacts & báo cáo HTML

Mỗi run (kể cả run đỏ) đều upload artifact `newman-html-reports` nhờ `if: always()`:

| Run | Artifact | Dung lượng | Nội dung |
| :--- | :--- | :---: | :--- |
| [#4 (Success)](https://github.com/nndai/HW06_AI_API/actions/runs/48136654563#artifacts) | `newman-html-reports` | 204 KB | `reports/ci/newman_ci_gate.html`, `newman_fr01_full.html`, `newman_fr09_full.html`, `newman_fr15_full.html`, `backend_server.log` |
| [#3 (Failure)](https://github.com/nndai/HW06_AI_API/actions/runs/48134482891#artifacts) | `newman-html-reports` | 205 KB | như trên (gate HTML ghi nhận 1 assertion fail) |
| [#5 (Success)](https://github.com/nndai/HW06_AI_API/actions/runs/48137816133#artifacts) | `newman-html-reports` | 204 KB | như trên (xanh, trước commit tài liệu) |

Tải tại: [**Actions**](https://github.com/nndai/HW06_AI_API/actions/workflows/api-tests.yml) → chọn run → mục Artifacts → `newman-html-reports`. Bản báo cáo HTML chạy cục bộ đã lưu trong repo: [FR01 full](./reports/newman_fr01_full.html) · [FR01 data-driven](./reports/newman_fr01_datadriven.html) · [FR09 full](./reports/newman_fr09_full.html) · [FR09 data-driven](./reports/newman_fr09_datadriven.html) · [FR15 full](./reports/newman_fr15_full.html) · [FR15 data-driven](./reports/newman_fr15_datadriven.html).

---

## 6. Chạy lại pipeline ở máy cục bộ (reproduce)

```bash
# 1) Lấy SUT và khởi động backend
git clone --depth 1 https://github.com/ttbhanh/eshop-sut.git
cd eshop-sut/backend && npm install && node server.js

# 2) Cài Newman + reporter
npm install -g newman newman-reporter-htmlextra

# 3) Chạy đúng bộ gate như CI (quyết định Pass/Fail)
cd "<repo HW06>"
newman run postman/CI_API_Gate.postman_collection.json \
  -e postman/EShop_Local.postman_environment.json \
  --reporters cli,htmlextra \
  --reporter-htmlextra-export reports/ci/newman_ci_gate.html \
  --reporter-htmlextra-title "HW06 CI/CD Gate - FR01, FR09, FR15"
```

Chạy lại 3 bộ full để tái tạo toàn bộ artifact HTML: [`FR01_Register`](./postman/FR01_Register.postman_collection.json), [`FR09_ApplyCoupon`](./postman/FR09_ApplyCoupon.postman_collection.json), [`FR15_CreateProduct`](./postman/FR15_CreateProduct.postman_collection.json) (mỗi bộ thêm `|| true` để không chặn pipeline vì các bug đã biết). Báo cáo tổng thể xem [Report.md](./Report.md) (Mục 6) và [README.md](./README.md).

---

## 7. Kết luận

- Pipeline **chạy thật**, tự dựng SUT, tự chạy Newman và **fail-fast đúng 1 test case** khi phát hiện bug nghiệp vụ — không phải test "trang trí".
- Gate gọn (5 request, 15 assertion, ~30s/run) đủ phủ 3 API; 3 bộ full 143 TC vẫn được chạy và lưu HTML làm bằng chứng kiểm toán.
- Artifact luôn được lưu (`if: always()`), nên run đỏ vẫn có báo cáo HTML để điều tra.
- *Lưu ý duy nhất:* runner hiện cảnh báo advisory `Node.js 20 is deprecated ... forced to run on Node.js 24` cho các action `checkout/setup-node/upload-artifact@v4` — cảnh báo này **không ảnh hưởng kết quả** và sẽ tự hết khi các action phát hành bản mới.
