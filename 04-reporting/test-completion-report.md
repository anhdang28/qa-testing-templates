# Template: Test Completion / Release Summary Report (Báo Cáo Tổng Kết & Quyết Định Go/No-Go)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 5.3.2 — Test Completion Report) · ISO/IEC/IEEE 29119-3 (Test Completion Report).  
> **Khi nào template này cứu bạn?** Ngày Go-Live đang tới gần, sếp cần biết *"Lên sóng được chưa, còn rủi ro gì không?"* chỉ trong 2 phút đọc. **Test Completion Report** là bản tổng kết công tâm nhất của QA — gom gọn Manual, Automation, DB và Performance vào một bức tranh duy nhất, nói thẳng điều đã kiểm được, điều **chưa** kiểm được và phương án giữ an toàn sau khi bật cho người dùng.

> [!IMPORTANT]
> **Tư duy QA Lead / Senior theo chuẩn ISTQB:**
> - **QA là người cung cấp bằng chứng rủi ro và khuyến nghị (`QA Recommendation`)**, còn **Business / Release Owner là người ra quyết định Go-Live** dựa trên khẩu vị rủi ro của tổ chức.
> - **Không bao giờ dùng một con số `% Pass` duy nhất để tuyên bố "An toàn 100%".** Luôn trình bày đồng thời: **Requirement Coverage (`D/N · A/N · V/N`), Open Defects theo Severity, Flaky/Blocked và Residual Risks**.

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# Test Completion Report — <Tên Release / Version>

| Thuộc tính | Nội dung |
| --- | --- |
| **Release / Version** | `<vX.Y.Z>` · Candidate Build / Commit: `<SHA>` |
| **Test Plan tham chiếu** | `<Link Test Plan vX.Y>` |
| **Thời gian kiểm thử** | `<YYYY-MM-DD>` đến `<YYYY-MM-DD>` |
| **Người lập báo cáo** | `<QA Lead / QA Owner>` |
| **Khuyến nghị QA (QA Recommendation)** | `✅ GO` / `⚠️ GO WITH ACCEPTED RISKS` / `🛑 NO-GO` |

## 1. Tóm tắt điều hành (Executive Summary)
- Đánh giá ngắn gọn trong 3–4 dòng: mục tiêu release, mức độ đạt Exit Criteria và lý do cốt lõi của khuyến nghị GO / NO-GO.

## 2. Đánh giá tiêu chí hoàn tất (Exit Criteria Evaluation)
| Tiêu chí Exit (từ Test Plan) | Mục tiêu | Thực tế đạt được | Trạng thái |
| --- | --- | --- | :---: |
| Thực thi & Pass các case P0 | 100% PASS | <X/Y PASS> | ✅ Đạt / ❌ Chưa đạt |
| Lỗi Critical / Blocker mở | 0 lỗi | <N lỗi> | ✅ Đạt / ❌ Chưa đạt |
| CI Automation Regression | Pass (0 product fail) | <Link CI Run> | ✅ Đạt / ⚠️ Có Flaky |
| Performance SLO | p95 < ...ms, err < ...% | <Link Perf Report> | ✅ Đạt / ❌ Chưa đạt |

## 3. Tổng hợp kết quả theo các loại kiểm thử (Consolidated Test Results)
| Loại kiểm thử | Phạm vi | Executed | Passed | Flaky / Retry | Failed | Blocked / Not Run | Báo cáo chi tiết |
| --- | --- | :---: | :---: | :---: | :---: | :---: | --- |
| Manual Functional & Exploratory | <...> | 0 | 0 | — | 0 | 0 | [Manual Report](manual-test-report.md) |
| Automation (Unit / API / UI) | <...> | 0 | 0 | 0 | 0 | 0 | [Automation Report](automation-test-report.md) |
| Database & Migration | <...> | 0 | 0 | — | 0 | 0 | <Link SQL / Migration log> |
| Performance / Security | <...> | — | — | — | — | — | [Perf Report](performance-test-report.md) |

## 4. Độ phủ yêu cầu (Requirement Traceability — không trộn mẫu số)
- Tổng số yêu cầu trong scope (`N`): `<N>`
- Đã thiết kế test đầy đủ (`D/N`): `<D/N>`
- Đã tự động hóa (`A/N`): `<A/N>`
- Đã kiểm chứng có bằng chứng mới trên bản RC (`V/N`): `<V/N>`

## 5. Danh sách lỗi đã sửa & Lỗi còn tồn (Known / Deferred Defects)
| Bug ID | Severity / Priority | Mô tả | Trạng thái | Workaround / Kế hoạch xử lý |
| --- | :---: | --- | :---: | --- |
| BUG-XX | Medium / P2 | <...> | Deferred to vX.Y+1 | <Workaround cho CSKH / Fix ở sprint sau> |

## 6. Rủi ro còn lại & Biện pháp kiểm soát sau Go-Live (Residual Risks & Rollout Safeguards)
| Rủi ro còn lại | Nguyên nhân (Chưa test được / Giới hạn môi trường) | Mức độ | Biện pháp giảm thiểu khi Go-Live |
| --- | --- | :---: | --- |
| <Rủi ro 1> | <Ví dụ: chưa có traffic prod thật> | Medium | <Canary rollout 10% traffic + Feature Flag tắt nhanh + Alert đối soát 15p/lần> |

## 7. Bài học rút ra (Lessons Learned — ISTQB 5.3.2)
- Điểm làm tốt cần duy trì & 1–2 cải tiến quy trình cho release sau.

## 8. Phê duyệt phát hành (Release Sign-Off)
| Vai trò | Họ tên | Quyết định | Ngày & Ghi chú |
| --- | --- | :---: | --- |
| QA Lead | <...> | `GO WITH RISKS` | <YYYY-MM-DD> |
| Engineering Lead | <...> | `Approved` | <YYYY-MM-DD> |
| Product Owner / Release Owner | <...> | `Approved Go-Live` | <YYYY-MM-DD> |
```

---

## 2. Ví Dụ Thực Tế Đã Điền (MiniShop Release v2.4 — Thanh Toán Ví ABC)

### Test Completion Report — MiniShop Release `v2.4.0-rc2` (`commit 9c3e11a`)
- **Thời gian test:** `2026-12-01` → `2026-12-04`
- **Khuyến nghị QA:** `⚠️ GO WITH ACCEPTED RISKS` *(Đạt toàn bộ Exit Criteria P0 sau khi sửa `BUG-2408` và tối ưu DB lock; còn 1 lỗi UX P2 hoãn sang `v2.4.1` và 1 rủi ro kiểm soát bằng Canary Rollout).*

#### 1. Đánh giá Exit Criteria

| Tiêu chí Exit | Mục tiêu | Thực tế trên `v2.4.0-rc2` | Trạng thái |
| --- | --- | --- | :---: |
| Test Cases P0 | 100% PASS (`18/18`) | **18/18 PASS** (đã retest `BUG-2408` & thông Sandbox ví ABC) | ✅ Đạt |
| Open Critical / Blocker Bugs | `0` lỗi | **0** lỗi mở (`BUG-2408` đã Closed & Verified) | ✅ Đạt |
| CI Automation Suite | Pass, 0 product fail | **54/54 PASS** (53 first-try + 1 flaky `UI-02` đã cô lập không phải product bug) | ✅ Đạt |
| Performance SLO (`POST /orders`) | `p95 < 400ms`, `err < 0.5%` ở 150 RPS | Sau tách DB lock: **`p95 = 215ms`**, **`err = 0.08%`** | ✅ Đạt |
| DB Migration & Reconciliation | 0 mismatch trên bản sao Staging | Migration `002` PASS, 0 dòng lệch `orders ↔ items ↔ payments` | ✅ Đạt |

#### 2. Tổng hợp kết quả đa tầng & Độ phủ yêu cầu

- **Requirement Coverage (`REQ-101..106`, mẫu số cố định `N = 6`):** Đã thiết kế đầy đủ **`6/6` (`D/N`)** · Đã tự động hóa **`5/6` (`A/N`)** *(trừ `REQ-106` kiểm tra UX thủ công)* · Đã kiểm chứng có bằng chứng mới trên `v2.4.0-rc2` **`6/6` (`V/N`)**. Câu hỏi chặn `QA-04` đã được PO & đối tác chốt giữ trạng thái `CANCELLED` và kích hoạt luồng hoàn tiền tự động.

| Loại kiểm thử | Executed | Passed | Flaky | Failed | Blocked / Not Run | Ghi chú |
| --- | :---: | :---: | :---: | :---: | :---: | --- |
| Manual Functional & Exploratory | 42/42 | 41 | — | 1 *(P2)* | 0 | 1 lỗi UX `BUG-2412` hoãn sang `v2.4.1` |
| Automation (Unit + Playwright + Newman) | 54/54 | 53 | 1 (`UI-02`) | 0 | 0 | `QA-315` xử lý timing double-click ở sprint tới |
| Database Integrity & Migration | 14/14 | 14 | — | 0 | 0 | SQLite + Staging PG 16 snapshot |
| Performance Load Test (`k6`) | 3 endpoints | 3 | — | 0 | 0 | Retest sau khi sửa DB transaction lock |

#### 3. Lỗi còn tồn & Rủi ro còn lại (Residual Risks)
- **Known Defect (`BUG-2412` — Medium / P2):** Nút "Đặt hàng" thiếu loading spinner khi mạng Slow 3G (chức năng idempotency vẫn chặn trùng đơn đúng; PO đồng ý hoãn sang `v2.4.1`).
- **Residual Risk #1:** Sandbox ví ABC không mô phỏng được tải 150 RPS thật nên Performance Test dùng stub ví có độ trễ cố định `150ms`. **Biện pháp kiểm soát:** Bật Feature Flag `wallet_abc_enabled` theo **Canary Rollout (`10% → 50% → 100%`)**, giám sát dashboard timeout & job đối soát tự động mỗi 15 phút trong 48 giờ đầu.

#### 4. Bài học rút ra (Lessons Learned)
- **Làm tốt:** Đặt câu hỏi `QA-01..05` ngay từ Refinement giúp chốt sớm mã lỗi `404` BOLA và `409` idempotency conflict trước khi Dev viết code.
- **Cần cải thiện:** Xin whitelist IP Staging tới Sandbox đối tác trước tối thiểu 1 tuần thay vì đợi đến ngày Execution mới phát hiện bị chặn mạng.

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| Trình bày **trung thực cả phần chưa test được (Residual Risks)** cùng phương án kiểm soát (Feature Flag, Canary, Rollback) | Che giấu rủi ro hoặc hứa hẹn *"Chắc chắn không có lỗi trên Production"* |
| Đính kèm **link dẫn chứng** sang Manual Report, Automation CI Run, Performance Report và Jira filter | Nhồi toàn bộ danh sách 200 test case vào email tổng kết khiến lãnh đạo không đọc nổi |
| Có mục **Lessons Learned** ngắn gọn (2–3 ý) để cải tiến quy trình cho các release tiếp theo (chuẩn ISTQB) | Đóng release xong là quên luôn những điểm nghẽn môi trường vừa mắc phải |
| Ghi rõ **AI là người ra quyết định Go-Live** ở bảng Sign-off (QA khuyến nghị, PO/Release Owner phê duyệt) | Để QA tự gánh trách nhiệm ký quyết định kinh doanh khi vẫn còn lỗi chưa chốt |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Hình thức áp dụng | Vì sao? |
| --- | --- | --- |
| **Waterfall / V-Model / Enterprise / Regulated** | **Bắt buộc bản đầy đủ có chữ ký Sign-off** | Là bằng chứng kiểm toán bắt buộc trước khi chuyển giao lên Production. |
| **Agile / Scrum (Major Release / Cuối Epic / Release Mobile App lên Store)** | **Bắt buộc bản gọn (1–2 trang trên Confluence + link gửi Slack)** | Đặc biệt quan trọng với Mobile App (không thể rollback tức thì như Web) hoặc tính năng liên quan tiền/bảo mật. |
| **Kanban / Continuous Deployment (Deploy 10 lần/ngày)** | **Tự động hóa Release Gate trên CI/CD**; chỉ viết Completion Report cho **Epic lớn** hoặc **Quarterly Audit** | Không viết tay tài liệu dài cho mỗi PR nhỏ 10 dòng code. |

---

## 5. Checklist Tự Review Trước Khi Gửi Báo Cáo Go / No-Go

- [ ] Toàn bộ tiêu chí **Exit Criteria** trong Test Plan đã được đối chiếu `Đạt / Chưa đạt` rõ ràng?
- [ ] Mọi con số đã nhất quán 100% giữa Manual Report, Automation Report, Performance Report và Jira?
- [ ] Các lỗi còn tồn (Deferred) đều có sự đồng thuận bằng văn bản của Product Owner?
- [ ] Đã có kế hoạch **Canary / Feature Flag / Rollback / Monitoring** cho các Residual Risks?

---

[← Performance Test Report](performance-test-report.md) · [🏠 Trang chủ](../README.md) · [Ma trận chọn Template theo SDLC & Quy mô →](../guides/sdlc-and-team-size-matrix.md)
