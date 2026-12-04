# Template: Automation Test Execution Report (Báo Cáo Kiểm Thử Tự Động & CI/CD)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 5.3 — Test Monitoring & Control, Chương 6 — Test Automation Reporting).  
> **Khi nào template này cứu bạn?** Sáng thứ Hai mở Slack thấy CI Nightly đỏ rực 6 test — cả team hoang mang không biết code mới làm hỏng sản phẩm hay chỉ do Staging lag. **Automation Test Report** biến những con số khô khan của CI thành kết luận hành động rõ ràng: lỗi nào là Product Bug cần chặn merge, lỗi nào là Flaky cần mở ticket điều tra, và phần nào đang dùng Mock chứ chưa chạm backend thật.

> [!WARNING]
> **Quy tắc bất biến của QA Automation Middle / Senior:**
> **Tuyệt đối KHÔNG gộp `Flaky (Retry-Pass)` vào `100% Passed`.** Một test P0 fail ở lần 1 rồi xanh ở lần retry có thể đang che giấu một **race condition thật** trên sản phẩm hoặc một lỗi thiết kế dữ liệu trong bộ test!

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# Automation Test Report — <Tên Pipeline / Suite>

| Thuộc tính | Nội dung |
| --- | --- |
| **Trigger & Branch** | `<PR #123 / Push main / Nightly Schedule / Manual Dispatch>` |
| **Commit SHA & Build** | `<commit-sha>` · CI Run URL: `<Link GitHub Actions / Jenkins>` |
| **Môi trường & Cấu hình** | `<Staging / Ephemeral>` · Workers: `<N>` · Retries: `<0/1>` · Browsers: `<Chromium/...>` |
| **Thời gian thực thi** | `<YYYY-MM-DD HH:mm (UTC+7)>` · Tổng duration: `<Xm Ys>` |
| **Trạng thái Gate** | `✅ PASS` / `⚠️ PASS WITH FLAKY` / `❌ FAIL (BLOCKED MERGE)` |

## 1. Tổng hợp kết quả theo tầng (Layer Breakdown)
| Tầng / Job | Total | Passed (1st try) | Flaky (Retry-Pass) | Failed | Skipped | Duration | Kết luận Job |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Unit / Domain | 0 | 0 | 0 | 0 | 0 | 0s | PASS |
| API Regression | 0 | 0 | 0 | 0 | 0 | 0s | PASS |
| UI E2E (Chromium) | 0 | 0 | 0 | 0 | 0 | 0s | PASS |
| **Tổng cộng** | **0** | **0** | **0** | **0** | **0** | **0s** | — |

## 2. Phân tích & Phân loại lỗi (Failure & Flaky Triage)
| Test ID / Spec | Trạng thái | Nhóm nguyên nhân | Mô tả triệu chứng & Bằng chứng (Trace / JUnit) | Owner & Hành động |
| --- | :---: | --- | --- | --- |
| `<ID>` | `FAIL` / `FLAKY` | `Product Bug` / `Test Bug` / `Env/CI` / `Spec Drift` | <Actual vs Expected + Link trace attempt 1> | `<@owner · Ticket ID>` |

## 3. Xu hướng ổn định & Hiệu suất (7-Day / Last 5 Runs Trend)
- **Pass Rate lần đầu (First-pass rate):** `<X%>` (Mục tiêu `>= 98%`)
- **Top Flaky Tests:** `<Danh sách test lặp lại flaky + trạng thái Quarantine/Ticket>`
- **Thời lượng trung bình pipeline:** `<Xm Ys>` (so với tuần trước: `<+/-Xs>`)

## 4. Phạm vi CHƯA được tự động hóa trong lần chạy này (Residual Scope)
- <Liệt kê các luồng chạy Mock thay vì service thật, hoặc các test bị skip trên Fork PR / ngoài phạm vi suite>

## 5. Artifacts & Bằng chứng đính kèm
- HTML Report: `<Link>` · JUnit XML: `<Link>` · Trace ZIP (attempt 1): `<Link>` *(đã xác nhận không lộ secret)*
```

---

## 2. Ví Dụ Thực Tế Đã Điền (MiniShop Nightly Regression Run)

### Automation Test Report — MiniShop Nightly QA Pipeline (`2026-12-04`)
- **Trigger:** `schedule (18:17 UTC = 01:17 UTC+7)` · **Branch:** `main` (`commit 4995cde`)
- **Cấu hình:** Ubuntu 24.04 · Node `v22` · Playwright `1.62.1` (Workers: `1`, Retries: `1`) · Newman `6.2.3`
- **Trạng thái Gate:** `⚠️ PASS WITH FLAKY` *(0 lỗi sản phẩm mới, nhưng có 1 test UI bị flaky cần điều tra)*

#### 1. Kết quả theo tầng

| Job / Suite | Total | Passed (1st try) | Flaky (Retry-Pass) | Failed | Skipped | Duration | Kết luận |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Node Unit / Domain (`node:test`) | 11 | 11 | 0 | 0 | 0 | 0.1s | PASS |
| Playwright API (`project=api`) | 18 | 18 | 0 | 0 | 0 | 1.2s | PASS |
| Newman Collection (`v2.1`) | 17 | 17 | 0 | 0 | 0 | 0.4s | PASS |
| Playwright UI (`project=chromium`) | 8 | 7 | **1** | 0 | 0 | 14.5s | FLAKY |
| **Tổng cộng** | **54** | **53 (98.1%)** | **1 (1.9%)** | **0** | **0** | **16.2s** | **Cần triage 1 flaky** |

#### 2. Failure & Flaky Triage

| Test ID | Trạng thái | Phân loại | Triệu chứng (Attempt 1 Trace) | Owner & Hành động |
| --- | :---: | --- | --- | --- |
| `UI-02` (`checkout.spec.js`) | `FLAKY` (Fail lần 1 → Pass retry 1) | **Test / Timing Investigation** | `expect.poll(() => responses.length).toBe(2)` chỉ nhận được `1` POST trước timeout `5000ms` do tốc độ double-click quá sát lúc hydration; lần retry 1 nhận đủ 2 POST (`[200, 201]`). | `@qa-annie` · Mở ticket `QA-315` kiểm tra `trace-attempt-1.zip` & chạy `--repeat-each=20` trong hôm nay. **Không** tăng `retries` để che. |

#### 3. Phạm vi & Ranh giới trung thực
- `UI-07` và `UI-08` dùng `page.route()` **mock `503`** — chỉ chứng minh phản ứng của Frontend, không chứng minh khả năng chịu lỗi của Backend thật.
- Kịch bản đối soát với **Sandbox Ví ABC thật** không chạy trong Nightly CI (chạy riêng theo lịch Staging hàng tuần do giới hạn rate limit của đối tác).

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| Luôn phân chia rõ **4 nhóm lỗi:** `Product Bug`, `Test Bug`, `Env/CI`, `Spec Drift` | Thấy CI đỏ là bấm `Re-run all jobs` đến khi nào xanh thì thôi |
| Đo **First-Pass Rate** (tỷ lệ pass ngay lần 1) song song với Final Pass Rate | Đặt `retries: 3` rồi tự hào khoe *"Suite đạt 100% pass"* |
| Đính kèm **Trace của Attempt 1** (lần bị fail) kèm `github.run_attempt` trong tên artifact | Chỉ lưu artifact của lần retry cuối cùng (làm mất sạch bằng chứng lỗi gốc) |
| Ghi rõ **test nào dùng Mock** để stakeholder không hiểu nhầm phạm vi tích hợp thật | Đánh đồng UI mock pass = backend integration pass |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Cách áp dụng | Vì sao? |
| --- | --- | --- |
| **CI/CD / Agile / DevOps (Team có bộ Automation chạy PR & Nightly)** | **Bắt buộc tự động hóa phần bảng số liệu** (`$GITHUB_STEP_SUMMARY` / Slack webhook) + QA viết phần **Triage** cho các run đỏ/flaky | Số liệu máy sinh ra trong 2 giây; giá trị thật của QA nằm ở mục **phân loại nguyên nhân gốc & quyết định hành động**. |
| **Multi-Squad / Release hằng tuần** | **Tổng hợp Weekly Automation Health Report** (Flaky Trend + Execution Time + ROI) | Giúp Engineering Manager thấy rõ test nào đang làm chậm PR và test nào cần đầu tư bảo trì. |
| **Team chưa có Automation / Dự án thuần Manual** | **Không áp dụng** | Dùng [Manual Test Report](manual-test-report.md). |

---

## 5. Checklist Tự Review Automation Report

- [ ] Đã tách rõ số lượng `Passed (1st try)` và `Flaky (Retry-Pass)`?
- [ ] Mọi `Failed` và `Flaky` đã được phân loại nguyên nhân gốc + gắn Owner/Ticket chưa?
- [ ] Có đính link tới Commit SHA, CI Run URL và Artifact (HTML/JUnit/Trace) đã kiểm tra không lộ secret?
- [ ] Đã nêu rõ phần dùng Mock hoặc các test bị `Skipped` do môi trường/nhánh?

---

[← Manual Test Report](manual-test-report.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: Performance Test Report →](performance-test-report.md)
