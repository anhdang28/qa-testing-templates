# Template: Release Go / No-Go Decision Brief (Bản Tóm Tắt Quyết Định Phát Hành Theo Rủi Ro)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 5.2 — Risk Management & Chương 5.3.2 — Test Completion) · ISO/IEC/IEEE 29119-3 (Release Readiness & Residual Risk Sign-Off).  
> **Khi nào template này cứu bạn?** Chỉ còn 12 tiếng nữa là tới giờ G mở chiến dịch lớn, sếp kinh doanh đang hối thúc *"Có lên sóng kịp không?"*, trong khi môi trường Sandbox đối tác không test tải được 100% và vẫn còn 1–2 lỗi nhỏ chưa kịp sửa. Thay vì trả lời cảm tính *"Chắc ổn ạ"* (rủi ro cao) hay chặn cứng không lối thoát, **Release Go / No-Go Decision Brief** gói gọn trong **1 trang duy nhất** cho lãnh đạo thấy rõ: **Bán kính ảnh hưởng (Blast Radius)**, **Hàng rào kiểm soát khi rollout (Feature Flag, Canary, Kill-Switch, Rollback)** và **Chủ sở hữu từng rủi ro còn lại (Residual Risk Owners)** để ra quyết định `GO`, `CONDITIONAL GO (WITH CONTROLS)` hay `NO-GO` đầy bản lĩnh.

> [!NOTE]
> **Phân biệt với [Test Completion Report](../04-reporting/test-completion-report.md):**
> - **Test Completion Report** là hồ sơ tổng hợp toàn bộ hoạt động kiểm thử (Manual, Auto, DB, Perf, Traceability, Lessons Learned) — phục vụ lưu trữ & audit.
> - **Release Go / No-Go Decision Brief** là **bản điều hành 1 trang (Executive Decision Brief)** dành cho cuộc họp Go/No-Go kéo dài 15 phút dưới áp lực deadline, tập trung sâu vào **Blast Radius, Rollout Guardrails và Rollback Safety**.

```mermaid
flowchart LR
    FF["Feature Flag OFF (Deploy code an toàn)"] --> C1["Canary 1% (15 phút)"]
    C1 -->|"Metrics xanh"| C5["Canary 5% (30 phút)"]
    C5 -->|"Metrics xanh"| C25["Canary 25% (60 phút)"]
    C25 -->|"Metrics xanh"| GA["GA 100% + Giám sát 48h"]
    C1 -->|"Vi phạm SLO / Lệch tiền"| KS["Kill-Switch OFF (dưới 2 phút) + Rollback"]
    C5 -->|"Vi phạm SLO / Lệch tiền"| KS
    C25 -->|"Vi phạm SLO / Lệch tiền"| KS
```

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# Release Go / No-Go Decision Brief — <Tên Release / Version>

| Thuộc tính | Nội dung |
| --- | --- |
| **Release / Artifact** | `<vX.Y.Z>` · Commit `<SHA>` · Tag `<git-tag>` |
| **Thời điểm Go-Live dự kiến** | `<YYYY-MM-DD HH:MM UTC+7>` |
| **Người chuẩn bị (QA Lead)** | `<Họ tên>` |
| **Khuyến nghị QA** | `✅ GO` / `⚠️ CONDITIONAL GO (WITH CONTROLS)` / `🛑 NO-GO` |
| **Tóm tắt 1 câu cho lãnh đạo** | `<Vì sao nên GO / CONDITIONAL GO / NO-GO và điều kiện kiểm soát cốt lõi là gì>` |

## 1. Đánh giá Bán kính ảnh hưởng (Blast Radius Assessment)
| Chiều rủi ro | Mức độ | Phân tích cụ thể |
| --- | :---: | --- |
| **Phạm vi người dùng ảnh hưởng** | `<Thấp / Trung bình / Cao>` | `<% traffic / nhóm khách hàng chịu tác động nếu lỗi xảy ra>` |
| **Rủi ro tài chính & doanh thu** | `<Thấp / Trung bình / Cao>` | `<Có chạm thanh toán, hoàn tiền, giá, khuyến mãi hay không>` |
| **Toàn vẹn dữ liệu & DB Schema** | `<Thấp / Trung bình / Cao>` | `<Migration có backward-compatible (Expand-only) hay phá vỡ dữ liệu cũ>` |
| **Khả năng đảo ngược (Reversibility)** | `<Tức thì / < 15 phút / Khó>` | `<Tắt Feature Flag hay phải rollback code + SQL>` |

## 2. Ảnh chụp bằng chứng kiểm thử (Evidence Snapshot)
| Hạng mục kiểm chứng | Mục tiêu | Thực tế trên bản RC | Kết quả |
| --- | --- | --- | :---: |
| Luồng P0 (Tiền / Quyền / Dữ liệu) | 100% PASS, 0 Open Blocker | `<X/X PASS, 0 Blocker>` | ✅ / ❌ |
| Automation CI Gate | 0 Product Fail, tách rõ Flaky | `<Passed 1st try / Flaky>` | ✅ / ⚠️ |
| Performance SLO | `p95 < ...ms`, `err < ...%` | `<p95 = ...ms, err = ...%>` | ✅ / ❌ |
| DB Migration & Dry-Run Rollback | 0 mismatch trên Staging snapshot | `<Đã chạy dry-run thành công>` | ✅ / ❌ |

## 3. Hàng rào kiểm soát phát hành (Mitigation Controls & Rollout Guardrails)
| Lớp bảo vệ | Cấu hình cụ thể | Ngưỡng kích hoạt dừng / đảo ngược | Chủ sở hữu |
| --- | --- | --- | --- |
| **Feature Flag** | `<Tên flag, mặc định OFF khi deploy>` | Tắt ngay nếu có lỗi P0 | `<Backend Lead>` |
| **Canary Rollout** | `1% (15p) → 5% (30p) → 25% (60p) → 100%` | Dừng nâng % nếu vượt ngưỡng alert | `<SRE / Release Mgr>` |
| **Kill-Switch SLA** | `<Thao tác tắt < 2 phút không cần redeploy>` | Mọi sự cố lệch tiền / 5xx tăng đột biến | `<On-Call Engineer>` |
| **Rollback Plan (App + SQL)** | `<Helm/Deploy rollback về tag trước; SQL không DROP cột>` | Nếu tắt flag không cô lập được lỗi | `<SRE + DBA>` |
| **Monitoring & Alerts** | `<Dashboard SLO, 5xx rate, payment reconciliation alert>` | `5xx > 0.5%`, `p95 > 400ms`, `mismatch > 0` | `<QA + SRE>` |

## 4. Rủi ro còn lại & Chủ sở hữu cam kết (Residual Risks & Named Owners)
| ID | Rủi ro còn lại | Nguyên nhân chưa thể loại bỏ 100% | Biện pháp giảm thiểu | Chủ sở hữu (Named Owner) |
| --- | --- | --- | --- | --- |
| `RR-01` | `<Mô tả rủi ro>` | `<Giới hạn môi trường / Known P2 defect>` | `<Canary + Alert + Workaround CSKH>` | `<Tên cụ thể — KHÔNG ghi "Team">` |

## 5. Phê duyệt quyết định phát hành (Formal Sign-Off)
| Vai trò | Họ tên | Quyết định | Điều kiện / Ghi chú | Thời gian |
| --- | --- | :---: | --- | :---: |
| **QA Lead** | `<Tên>` | `CONDITIONAL GO (WITH CONTROLS)` | `<Chỉ mở 100% sau khi qua Canary 25% sạch lỗi>` | `<YYYY-MM-DD HH:MM>` |
| **Engineering Lead** | `<Tên>` | `Approved` | `<Đã xác nhận Kill-Switch & Rollback dry-run>` | `<YYYY-MM-DD HH:MM>` |
| **SRE / On-Call Lead** | `<Tên>` | `Approved` | `<Đã bật alert 5xx/latency/reconciliation>` | `<YYYY-MM-DD HH:MM>` |
| **Product Owner / Release Owner** | `<Tên>` | `Approved Go-Live` | `<Chấp nhận Residual Risk RR-01, RR-02>` | `<YYYY-MM-DD HH:MM>` |
```

---

## 2. Ví Dụ Thực Tế Đã Điền (MiniShop `v2.4` Flash Sale Release — Thanh Toán Ví ABC)

### Release Go / No-Go Decision Brief — MiniShop `v2.4.0-rc2` (`commit 9c3e11a`)

| Thuộc tính | Nội dung |
| --- | --- |
| **Thời điểm mở bán Flash Sale** | `2026-12-12 00:00 UTC+7` (Deploy trước 12 giờ vào `2026-12-11 12:00`) |
| **Người chuẩn bị** | Nguyễn Minh Anh (Senior QA Lead) |
| **Khuyến nghị QA** | **`⚠️ CONDITIONAL GO (WITH CONTROLS)`** |
| **Tóm tắt điều hành** | Toàn bộ 18/18 ca P0 (Idempotency, BOLA, DB lock tồn kho, Webhook HMAC) và k6 Load Test đã ĐẠT. Tuy nhiên Sandbox Ví ABC không cho bắn 150 RPS thật và còn 1 lỗi UX P2 (`BUG-2412`), nên **chỉ phát hành với điều kiện bắt buộc áp dụng Feature Flag + Canary `1% → 5% → 25% → 100%` + Alert đối soát 5 phút/lần**. |

#### 1. Bán Kính Ảnh Hưởng (Blast Radius)
| Chiều rủi ro | Mức độ | Phân tích cụ thể |
| --- | :---: | --- |
| **Người dùng ảnh hưởng** | **Cao** | Dự kiến 18.000 người dùng đồng thời trong 15 phút đầu Flash Sale; phương thức Ví ABC chiếm ~35% tổng đơn. |
| **Rủi ro tài chính** | **Cao** | Liên quan trừ tiền Ví ABC và giữ tồn kho SKU Flash Sale; lỗi double-charge hoặc oversell gây bồi hoàn trực tiếp. |
| **Toàn vẹn DB & Schema** | **Thấp** | Migration `002_add_idempotency_index.sql` chạy `CREATE INDEX CONCURRENTLY` và chỉ thêm cột nullable (Expand-only), tương thích ngược hoàn toàn với `v2.3.9`. |
| **Khả năng đảo ngược** | **Tức thì (< 90 giây)** | Tắt Feature Flag `ff_wallet_abc_flash_sale` sẽ ẩn ngay nút Ví ABC, khách hàng tự động chuyển sang COD/Thẻ mà không cần redeploy. |

#### 2. Bằng Chứng Kiểm Thử (Evidence Snapshot)
- **P0 Functional & Security:** `18/18 PASS` (bao gồm retest `BUG-2408` khóa tồn kho và 4 ca BOLA/Mass Assignment). Chi tiết tại [Test Completion Report](../04-reporting/test-completion-report.md).
- **CI Automation Suite:** `54/54 PASS` (`53` passed 1st try + `1` flaky UI `UI-02` đã cô lập không phải product bug).
- **Performance SLO (`k6`):** `POST /orders` đạt `p95 = 215ms` (SLO `< 400ms`), `error rate = 0.08%` (SLO `< 0.5%`) ở 150 RPS với stub ví `150ms`.
- **DB Dry-Run Rollback:** Đã chạy thử deploy `v2.4.0-rc2` → rollback về `v2.3.9` trên Staging snapshot PG 16 — `0` lỗi query, `0` dòng lệch đối soát.

#### 3. Hàng Rào Kiểm Soát Phát Hành (Mitigation Controls)
| Lớp bảo vệ | Cấu hình thực thi | Ngưỡng tự động dừng / Kill-Switch | Chủ sở hữu |
| --- | --- | --- | --- |
| **Feature Flag** | `ff_wallet_abc_flash_sale = false` khi deploy lúc `12:00` | Bật `false` ngay lập tức nếu lệch tiền hoặc timeout ví tăng vọt | Trần Quốc Bảo (Backend Lead) |
| **Canary Rollout** | `14:00`: `1%` (15p) → `14:15`: `5%` (30p) → `14:45`: `25%` (60p) → `16:00`: `100%` | Dừng tăng % nếu `5xx > 0.3%` hoặc `wallet_timeout > 1%` | Lê Hoàng Nam (SRE Lead) |
| **Kill-Switch SLA** | Toggle trên Config Console (áp dụng trong `30 giây`, không restart pod) | `payment_mismatch_count >= 1` trong 5 phút liên tiếp | Lê Hoàng Nam (On-Call) |
| **Rollback Plan** | `kubectl rollout undo deployment/minishop-order-svc` về `v2.3.9`; **không** chạy `DROP COLUMN` để bảo toàn log đơn mới | Khi tắt Feature Flag không hạ được `5xx` về `< 0.1%` sau 5 phút | Lê Hoàng Nam + Phạm Tùng (DBA) |
| **Monitoring Alerts** | Grafana Dashboard `MiniShop-FlashSale-v2.4` + PagerDuty + Job đối soát `orders ↔ wallet_ledger` chạy mỗi 5 phút | Alert P1 khi `p95 > 400ms`, `5xx > 0.5%`, `db_lock_wait > 2s`, hoặc `stock < 0` | Nguyễn Minh Anh + Lê Hoàng Nam |

#### 4. Rủi Ro Còn Lại & Chủ Sở Hữu Cam Kết (Residual Risks)
| ID | Rủi ro còn lại | Nguyên nhân | Biện pháp giảm thiểu | Chủ sở hữu |
| --- | --- | --- | --- | --- |
| `RR-01` | Latency thực của Ví ABC có thể tăng > `2s` ở giờ cao điểm Flash Sale (Sandbox không cho load test 150 RPS) | Giới hạn môi trường đối tác | Đã đặt timeout `2.5s` + Circuit Breaker (mở khi lỗi > 20% trong 30s) + chuyển fallback thông báo chọn COD/Thẻ + Canary từ `14:00` | Trần Quốc Bảo (Backend Lead) |
| `RR-02` | Nút "Đặt hàng" thiếu loading spinner khi mạng Slow 3G (`BUG-2412` — Medium/P2) | Hoãn sửa sang `v2.4.1` để giữ đóng băng code | Backend Idempotency Key đã chặn 100% trùng đơn khi user bấm nhiều lần; CSKH nhận ghi chú giải đáp | Võ Thảo Vy (Product Owner) |

#### 5. Phê Duyệt Chính Thức (Sign-Off)
| Vai trò | Họ tên | Quyết định | Ghi chú | Thời gian |
| --- | --- | :---: | --- | :---: |
| **QA Lead** | Nguyễn Minh Anh | `CONDITIONAL GO (WITH CONTROLS)` | Đạt Exit Criteria P0; bắt buộc qua Canary sạch lỗi trước `18:00` | `2026-12-11 09:30` |
| **Engineering Lead** | Trần Quốc Bảo | `Approved` | Đã kiểm tra Circuit Breaker & Kill-Switch trên Staging | `2026-12-11 09:35` |
| **SRE Lead** | Lê Hoàng Nam | `Approved` | Alert PagerDuty & Job đối soát 5p đã kích hoạt | `2026-12-11 09:40` |
| **Release Owner (PO)** | Võ Thảo Vy | `Approved Go-Live` | Chấp nhận `RR-01`, `RR-02` và đồng ý quy tắc Kill-Switch | `2026-12-11 09:45` |

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| Giữ bản Brief gói gọn trong **1 trang** với quyết định rõ ràng (`GO` / `CONDITIONAL GO` / `NO-GO`) đặt ngay trên cùng | Gửi file Excel 500 dòng test case bắt Giám đốc tự đọc để tự suy luận có nên release không |
| Gắn **tên người thật (Named Owner)** cho từng Residual Risk và từng lớp Rollout Control | Ghi chung chung *"Dev team"*, *"QA team"* khiến đến khi xảy ra sự cố không ai bấm Kill-Switch |
| Định lượng rõ **ngưỡng kích hoạt Kill-Switch** (`5xx > 0.5%`, `mismatch >= 1`) trước khi bật traffic | Đợi hệ thống lỗi trên Production mới ngồi họp cãi nhau xem *"mức này đã cần rollback chưa?"* |
| Diễn tập **Rollback dry-run** (cả App lẫn DB) trên Staging trước ngày Go-Live | Chỉ viết dòng *"Có kế hoạch rollback"* trên giấy mà chưa bao giờ kiểm tra migration có tương thích ngược không |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Hình thức áp dụng | Vì sao? |
| --- | --- | --- |
| **Agile / Scrum (Major Release / Chiến dịch lớn)** | **Bắt buộc** cho mọi Release chạm thanh toán, DB migration hoặc Flash Sale | Tạo buổi họp Go/No-Go sắc bén trong 15 phút, loại bỏ cảm tính dưới áp lực deadline. |
| **Kanban / Continuous Deployment** | **Chỉ dùng cho Epic rủi ro cao** (PR thường dựa vào Automated CI Gate + Canary tự động) | Giữ tốc độ deploy hằng ngày nhưng vẫn có hàng rào quản trị khi thay đổi kiến trúc lớn. |
| **Waterfall / Fintech / Enterprise** | **Bắt buộc kèm [Test Completion Report](../04-reporting/test-completion-report.md)** cho Change Advisory Board (CAB) | Đáp ứng chặt chẽ yêu cầu quản trị rủi ro và kiểm toán vận hành trước Go-Live. |
| **Solo QA / Startup** | **Bản siêu gọn 10 dòng trên Slack/Notion** (Blast Radius + Kill-Switch + Rollback + Owner) | Dù chỉ có 1 QA, vẫn phải làm rõ phương án thoát hiểm trước khi bấm nút Deploy tối thứ Sáu. |

---

## 5. Checklist Tự Review Trước Khi Trình Bản Go / No-Go

- [ ] Khuyến nghị của QA (`GO` / `CONDITIONAL GO` / `NO-GO`) đã phản ánh trung thực rủi ro thay vì chiều theo áp lực lịch trình?
- [ ] Bán kính ảnh hưởng (Blast Radius) đã nêu rõ tác động đến **người dùng, tiền, dữ liệu và khả năng đảo ngược** chưa?
- [ ] Mọi lớp kiểm soát (**Feature Flag, Canary %, Kill-Switch SLA, Rollback SQL/App, Alerting**) đều có thông số cụ thể và người phụ trách?
- [ ] Mọi Residual Risk đều có **Named Owner** và đã được Release Owner xác nhận chấp nhận bằng văn bản?
- [ ] Đã dẫn link tới bằng chứng gốc (CI Run, Performance Report, Jira Filter) để lãnh đạo kiểm tra sâu nếu cần?

---

[← Automation ROI Decision Matrix](automation-roi-decision-matrix.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: Quality Metrics Framework →](quality-metrics-framework.md)
