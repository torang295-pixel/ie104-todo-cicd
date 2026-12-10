# BÁO CÁO BÀI THỰC HÀNH CI/CD VỚI GITHUB ACTIONS VÀ VERCEL

## Thông tin sinh viên

| Mục | Nội dung |
|---|---|
| **Họ và tên** | Lê Nguyễn Hồng Doanh |
| **Mã số sinh viên** | 24520307 |
| **Repository GitHub** | https://github.com/torang295-pixel/ie104-todo-cicd |
| **Website Production (Vercel)** | https://ie104-todo-cicd.vercel.app/ |
| **Phạm vi thực hiện** | Phần bắt buộc (Phần 1 – Phần 4) |

---

## Phần 1: Xây dựng website Todo kèm 3 mức test

Ứng dụng quản lý công việc (Todo) được xây dựng bằng **Vite + React**, lưu trữ dữ liệu trên trình duyệt qua `localStorage` (khóa `todos`), tách toàn bộ logic thuần sang `src/lib/todo.js` và đáp ứng đầy đủ các chức năng `F1–F6` đúng nhãn giao diện yêu cầu (`"Tên công việc"`, `"Thêm"`, checkbox gắn nhãn theo tên việc, `"Xóa"`, `"Tất cả"`, `"Chưa xong"`, `"Đã xong"`, `"Còn N việc"`).

### Số lượng test theo từng mức

| Mức test | Thư mục / File | Yêu cầu tối thiểu | Số lượng ở Phần 1 | Số lượng hiện tại (sau Phần 3) | Nội dung kiểm tra |
|---|---|---:|---:|---:|---|
| **Unit test** | `src/lib/todo.test.js` | ≥ 6 | **9** | **10** | Các hàm thuần (`createTask`, `toggleTask`, `removeTask`, `filterTasks`, `countRemaining`, `clearCompleted`) kèm đủ giá trị biên 0, khoảng trắng, 1, 100, 101 ký tự |
| **Giao diện (Integration)** | `src/App.test.jsx` | ≥ 3 | **4** | **7** | Render `<App />`, mô phỏng thao tác người dùng: thêm, báo lỗi biên, đánh dấu hoàn thành, xóa, lọc, trạng thái trống, bộ đếm ký tự, xóa việc đã xong |
| **E2E** | `e2e/todo.spec.js` | ≥ 2 | **2** | **2** | Chạy trên trình duyệt thật (Chromium): thêm → hoàn thành → lọc; tải lại trang vẫn giữ nguyên dữ liệu trong `localStorage` |
| **Tổng cộng** | | **≥ 11** | **15** | **19** | Tất cả đều xanh (100% pass) |

### Minh chứng chạy test trên máy cục bộ

**Kết quả chạy `npm test` (Unit + Integration test):**

![Kết quả chạy npm test](images/p1-npm-test.png)

**Kết quả chạy `npm run test:e2e` (Playwright E2E test):**

![Kết quả chạy npm run test:e2e](images/p1-e2e-test.png)

---

## Phần 2: GitHub Actions chạy test tự động (CI)

Đã cấu hình workflow tại `.github/workflows/ci.yml` chạy tự động trên mọi `pull_request` và mỗi lần `push` vào `main` với 2 job tuần tự:
- `unit-and-build`: dùng Node 24, `npm ci`, chạy `npm test` và `npm run build`.
- `e2e` (`needs: unit-and-build`): cài Chromium (`npx playwright install --with-deps chromium`) và chạy `npm run test:e2e` chỉ khi `unit-and-build` đã pass.

### Ảnh workflow chạy xanh (2 job `unit-and-build` → `e2e`)

![Workflow GitHub Actions chạy xanh](images/p2-ci-green.png)

### Thực nghiệm Pull Request bị CI báo đỏ và log lỗi test sai

Tạo nhánh thử lỗi cố ý sửa kỳ vọng trong `src/App.test.jsx` từ `"Còn 1 việc"` thành `"Còn 2 việc"` và mở Pull Request ([PR #2](https://github.com/torang295-pixel/ie104-todo-cicd/pull/2)):
- Job `CI / unit-and-build` báo **Failing** và job `CI / e2e` tự động bị **Skipped** nhờ cấu hình `needs: unit-and-build`.

**Ảnh Pull Request bị CI báo đỏ:**

![Pull Request bị CI báo đỏ](images/p2-ci-red-pr.png)

**Ảnh dòng log chỉ ra đúng test thất bại (`Unable to find an element with the text: Còn 2 việc`):**

![Log lỗi test thất bại trên GitHub Actions](images/p2-ci-red-log.png)

---

## Phần 3: Pull Request, bảo vệ nhánh `main` và Merge

### 1. Cấu hình bảo vệ nhánh `main` (Ruleset)

Đã tạo Ruleset cho nhánh `main` với trạng thái **Active**, **Bypass list trống**, áp dụng đầy đủ các quy tắc:
- Yêu cầu Pull Request trước khi merge (**Required approvals = 0**).
- Yêu cầu các status check bắt buộc phải pass: **`unit-and-build`** và **`e2e`**.
- Yêu cầu nhánh phải cập nhật mới nhất với `main` trước khi merge (**Require branches to be up to date before merging**).

![Cấu hình Ruleset - Active, Bypass trống và Target main](images/p3-ruleset-target.png)

![Cấu hình Ruleset - Require Pull Request với 0 approvals](images/p3-ruleset-pr.png)

![Cấu hình Ruleset - Require status checks unit-and-build và e2e](images/p3-ruleset-checks.png)

### 2. Thông báo khi thử `git push` thẳng lên `main`

Khi chạy lệnh `git push origin main` từ máy cục bộ, GitHub từ chối với thông báo sau:

```text
remote: error: GH013: Repository rule violations found for refs/heads/main.
remote: Review all repository rules at https://github.com/torang295-pixel/ie104-todo-cicd/rules?ref=refs%2Fheads%2Fmain
remote:
remote: - Changes must be made through a pull request.
remote:
To https://github.com/torang295-pixel/ie104-todo-cicd.git
 ! [remote rejected] main -> main (push declined due to repository rule violations)
error: failed to push some refs to 'https://github.com/torang295-pixel/ie104-todo-cicd.git'
```

### 3. Nút Merge bị khóa khi CI báo đỏ

Trên [PR #2](https://github.com/torang295-pixel/ie104-todo-cicd/pull/2), cả hai check `CI / unit-and-build` (Failing) và `CI / e2e` (Skipped) đều gắn nhãn **Required**, khiến nút **Merge pull request** bị khóa (không thể bấm). Sau khi chụp ảnh minh chứng, PR thử lỗi đã được đóng và xóa nhánh.

*(Xem ảnh PR #2 bị khóa nút Merge ở mục Phần 2 phía trên: `images/p2-ci-red-pr.png`.)*

### 4. Danh sách Pull Request đã merge vào `main`

Tất cả thay đổi đều tách nhánh riêng, viết code kèm test, mô tả PR, tự review trong tab *Files changed*, chờ CI xanh 2/2 rồi mới merge và xóa nhánh:

| PR | Nhánh | Mô tả ngắn | Trạng thái | Link |
|---|---|---|---|---|
| **#3** | `feature/trang-thai-rong` | Hiển thị thông báo khi danh sách hoặc bộ lọc đang trống + UI test | Merged (`986cd29`) | https://github.com/torang295-pixel/ie104-todo-cicd/pull/3 |
| **#4** | `feature/bo-dem-ky-tu` | Thêm bộ đếm ký tự trực tiếp (`N/100 ký tự`) khi nhập tên công việc + UI test | Merged (`4661233`) | https://github.com/torang295-pixel/ie104-todo-cicd/pull/4 |
| **#5** | `feature/xoa-viec-da-xong` | Thêm hàm `clearCompleted` và nút `"Xóa việc đã xong"` + Unit & UI test *(CI E2E phát hiện lỗi strict-mode locator trên nút lọc `"Đã xong"`, đã sửa `exact: true` xanh 2/2 trước khi merge)* | Merged (`7ad3299`) | https://github.com/torang295-pixel/ie104-todo-cicd/pull/5 |
| **#6** | `feature/doi-tieu-de` | Cập nhật tiêu đề trang thành `Quản lý công việc · IE104` cho thực nghiệm Vercel Preview vs Production | Merged (`1d2199d`) | https://github.com/torang295-pixel/ie104-todo-cicd/pull/6 |

![Danh sách các Pull Request đã merge](images/p3-merged-prs.png)

---

## Phần 4: Deploy lên Vercel (CD)

Đã kết nối trực tiếp repository `torang295-pixel/ie104-todo-cicd` với Vercel (framework **Vite**, lệnh build `npm run build`, thư mục đầu ra `dist`, **Production Branch = `main`**).

### Đường link triển khai

- **Link bản Preview (PR #6):** https://ie104-todo-cicd-git-feature-doi-tieu-de-doanhne.vercel.app/
- **Link bản Production (`main`):** https://ie104-todo-cicd.vercel.app/

### Thực nghiệm so sánh Preview vs Production và đo thời gian cập nhật

1. Mở [PR #6](https://github.com/torang295-pixel/ie104-todo-cicd/pull/6) từ nhánh `feature/doi-tieu-de` đổi tiêu đề trang từ `Quản lý công việc` thành `Quản lý công việc · IE104`.
2. Trước khi merge:
   - Mở link **Preview** tạo tự động trên PR → hiển thị tiêu đề mới **`Quản lý công việc · IE104`**.
   - Mở link **Production** (`https://ie104-todo-cicd.vercel.app/`) → vẫn giữ nguyên tiêu đề cũ **`Quản lý công việc`** (chưa bị ảnh hưởng).
3. Bấm **Merge pull request** cho PR #6 (commit `1d2199d`) và đo thời gian thực tế:
   - **Thời điểm bấm Merge trên GitHub:** `15:45:30` (GMT+7, ngày 10/12/2026).
   - **Thời điểm Vercel hoàn tất build (`5s`) và đưa bản Production mới sang trạng thái `Ready`:** `15:45:38` (GMT+7).
   - **Thời gian đo được từ lúc bấm merge đến khi Production cập nhật trên Vercel:** **8 giây**.

**Pull Request #6 có link Preview Vercel Ready và đủ 4/4 checks xanh:**

![PR #6 có link Preview Vercel](images/p4-pr6-preview-link.png)

**Bản Production trước khi merge (`Quản lý công việc`):**

![Bản Production trước khi merge](images/p4-production-before.png)

**Bản Preview của PR #6 trước khi merge (`Quản lý công việc · IE104`):**

![Bản Preview của PR #6](images/p4-preview.png)

**Bản Production sau khi merge (`Quản lý công việc · IE104`):**

![Bản Production sau khi merge](images/p4-production-after.png)

**Lịch sử Vercel Deployments xác nhận bản Production commit `1d2199d` đạt `Ready` sau 5s build (lúc `3:45:38 PM GMT+7`):**

![Vercel Deployments xác nhận thời gian cập nhật Production](images/p4-vercel-deployments.png)
