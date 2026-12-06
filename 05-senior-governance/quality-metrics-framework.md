# Template: Engineering Quality Metrics Framework (Hệ Thống Chỉ Số Chất Lượng Thực Chất)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 5.3.1 — Metrics Used in Testing) · ISO/IEC 25010 (Software Product Quality) · DORA Engineering Metrics.  
> **Khi nào template này cứu bạn?** Khi ban lãnh đạo muốn đo năng suất QA bằng *"số test case viết mỗi tuần"* hay *"số bug mỗi QA tìm được"*, hoặc báo cáo nào cũng khoe *"99% PASS"* trong khi khách hàng vẫn liên tục báo lỗi thanh toán trên Production. **Engineering Quality Metrics Framework** giúp Senior QA thiết kế một bộ chỉ số **trung thực, cân bằng và chống thao túng**, đo đúng chất lượng kỹ thuật thực sự của sản phẩm và sức khỏe của hệ thống kiểm thử.

> [!CAUTION]
> **Định luật Goodhart (Goodhart's Law):** *"Khi một chỉ số trở thành mục tiêu KPI thưởng/phạt, nó lập tức mất đi giá trị đo lường."*
> - Đo **"Số lượng bug tìm được / QA"** → QA tách 1 lỗi thành 5 ticket vụn, Dev-QA đối đầu nhau thay vì phối hợp phòng lỗi từ sớm (Shift-Left).
> - Đo **"Số test case viết ra"** → Đẻ ra hàng trăm test case trùng lặp, vô giá trị, không ai bảo trì nổi.
> - Đo **"% Pass gộp chung"** → Che giấu Flaky Test (`Retry-Pass`) và che lấp lỗi nghiêm trọng nằm trong 1% thất bại.

```mermaid
flowchart LR
    V["Vanity Metrics (Số test case, Bug/QA, % Pass gộp)"] --> G["Goodhart's Law (Đánh bóng số liệu, Xanh giả)"]
    G --> B["Văn hóa đối đầu + Lỗi lọt Production"]
    E["Engineering Metrics (DER, CFR, MTTR, Flaky, CI p95, D/A/V Coverage)"] --> I["Phát hiện điểm nghẽn thực (Root Cause)"]
    I --> C["Cải tiến quy trình + Phát hành an toàn và nhanh hơn"]
```

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# Engineering Quality Metrics Framework — <Tên Sản Phẩm / Tổ Chức>

| Thuộc tính | Nội dung |
| --- | --- |
| **Chủ sở hữu (Owner)** | `<Senior QA / QA Lead + Engineering Manager>` |
| **Chu kỳ tổng hợp** | `<Hàng Sprint (CI Health) & Hàng Quý (Executive Review)>` |
| **Nguồn dữ liệu tự động** | `<Jira / GitHub Actions / Incident Tracker / Monitoring>` |
| **Nguyên tắc sử dụng** | **Chỉ dùng để cải tiến hệ thống & quy trình — CẤM dùng để xếp hạng cá nhân.** |

## 1. Bộ 6 chỉ số kỹ thuật cốt lõi (Core Engineering Quality Metrics)
| Chỉ số | Công thức chuẩn | Mục tiêu (Target) | Ngưỡng cảnh báo (Action Trigger) | Ý nghĩa quản trị |
| --- | --- | :---: | :---: | --- |
| **1. Defect Escape Rate (DER)** | `Prod Bugs / (Pre-Prod Bugs + Prod Bugs) × 100%` *(tách riêng P0/P1)* | `< 5%` tổng, `0%` P0 tiền/bảo mật | `>= 8%` hoặc `>= 1` P0 lọt Prod | Đo hiệu quả phòng vệ thực tế của toàn đội (Dev + QA) |
| **2. Change Failure Rate (CFR)** | `Deploys gây Incident/Rollback/Hotfix / Tổng Deploys × 100%` | `< 10%` | `>= 15%` | Đo độ an toàn thực sự của quy trình phát hành (DORA) |
| **3. MTTR (Mean Time to Restore)** | Trung vị (`p50`) & `p95` thời gian từ phát hiện sự cố đến khôi phục | `p50 < 30 phút` | `p50 > 60 phút` | Đo năng lực Observability, Kill-Switch & Rollback |
| **4. Automation Flaky Rate** | `Số lượt Retry-Pass / Tổng lượt chạy Auto × 100%` *(tách khỏi `Passed 1st try`)* | `< 2%` | `>= 5%` → kích hoạt Flaky Freeze | Chống "xanh giả" và bảo vệ niềm tin của Dev vào CI Gate |
| **5. CI Feedback Time (`p50` / `p95`)** | Thời gian từ lúc push PR đến khi PR Quality Gate trả kết quả | `p50 < 5p`, `p95 < 8p` | `p95 > 12 phút` | Bảo vệ tốc độ làm việc của Dev và ngăn tâm lý tắt/bỏ qua test |
| **6. Honest Requirement Coverage** | Dùng **cùng mẫu số cố định `N`** (tổng yêu cầu trong scope): **`D/N`** (Designed), **`A/N`** (Automated), **`V/N`** (Verified mới trên RC), **`VA/A`** (Automated đang khỏe & đã verify) | P0: `D/N=100%`, `V/N=100%`, `VA/A>=95%` | `V/N < 100%` cho P0 hoặc `VA/A < 90%` | Chống gian lận mẫu số và làm rõ phần chưa được tự động hóa/kiểm chứng |

## 2. Danh sách Chỉ số Ảo bị CẤM dùng làm KPI (Anti-Metrics & Guardrails)
| Chỉ số ảo (Vanity Metric) | Hệ lụy phá hủy văn hóa (Goodhart's Law) | Chỉ số thay thế đúng |
| --- | --- | --- |
| Số bug tìm được / mỗi QA | Khuyến khích tách bug vụn, giấu rủi ro ở Refinement để đợi Dev code xong mới log bug | **Defect Escape Rate (cấp team)** + **Shift-Left Defects Prevented** |
| Tổng số test case viết ra | Phình tài liệu rác, trùng lặp, tăng chi phí bảo trì vô ích | **Honest Coverage (`D/N · A/N · V/N`)** theo mức độ rủi ro P0/P1 |
| Tỷ lệ `% Pass` gộp chung | Ẩn `Retry-Pass` và làm mờ lỗi P0 nằm lẫn trong 1–2% fail | Tách riêng **`Passed 1st try` vs `Flaky (Retry-Pass)` vs `Product Fail`** |
| Ép `100% Code Coverage` máy móc | Dev viết test không có assertion (assert-free tests) chỉ để qua gate | **Mutation / Branch coverage cho lõi nghiệp vụ + API/DB Oracle** |

## 3. Bảng tổng hợp theo dõi theo Quý (Quarterly Quality Dashboard)
| Chỉ số | Kỳ trước | Kỳ này | Mục tiêu | Xu hướng | Hành động cải tiến hệ thống |
| --- | :---: | :---: | :---: | :---: | --- |
| Defect Escape Rate (Tổng / P0) | `<%>` | `<%>` | `< 5% / 0%` | ↗ / ↘ | `<Hành động gốc rễ>` |
| Change Failure Rate (CFR) | `<%>` | `<%>` | `< 10%` | ↗ / ↘ | `<Hành động gốc rễ>` |
| MTTR (`p50` / `p95`) | `<phút>` | `<phút>` | `< 30p` | ↗ / ↘ | `<Hành động gốc rễ>` |
| Flaky Rate (`Retry-Pass`) | `<%>` | `<%>` | `< 2%` | ↗ / ↘ | `<Hành động gốc rễ>` |
| CI Feedback Time (`p50` / `p95`) | `<phút>` | `<phút>` | `< 5p / 8p` | ↗ / ↘ | `<Hành động gốc rễ>` |
| Honest Coverage (`D/N · A/N · V/N · VA/A`) | `<...>` | `<...>` | `<...>` | ↗ / ↘ | `<Hành động gốc rễ>` |
```

---

## 2. Ví Dụ Thực Tế Đã Điền (MiniShop — Bảng Chỉ Số Chất Lượng Quý Q4/2026)

> *Bối cảnh:* Tổng kết chất lượng quý Q4/2026 cho nền tảng **MiniShop ↔ Ví điện tử ABC** (30 lần deploy Production, `N = 48` yêu cầu nghiệp vụ thuộc 6 Epic chính).

### Bảng Điều Hành Chất Lượng Q4/2026 (So Sánh Với Q3/2026)

| Chỉ số kỹ thuật | Q3/2026 | Q4/2026 | Mục tiêu | Trạng thái | Phân tích nguyên nhân & hành động Q1 |
| --- | :---: | :---: | :---: | :---: | --- |
| **Defect Escape Rate (Tổng)** | `8.9%` *(7/79)* | **`5.2%`** *(4/77)* | `< 5.0%` | ⚠️ Gần đạt | Giảm 3.7 điểm % nhờ áp dụng Shift-Left RFC Review; 4 lỗi lọt đều là P2 UI/copy. |
| **Defect Escape Rate (P0 Tiền/Quyền)** | `1 lỗi` | **`0%`** *(0/19)* | `0%` | ✅ Đạt | Đã bổ sung DB transaction & BOLA automation bắt buộc trên mọi PR. |
| **Change Failure Rate (CFR)** | `14.3%` *(4/28)* | **`6.7%`** *(2/30)* | `< 10%` | ✅ Đạt | 2 lần rollback do lỗi config Redis và timeout Ví ABC; không có sự cố mất dữ liệu. |
| **MTTR (`p50` / `p95`)** | `42p / 95p` | **`18p / 34p`** | `< 30p / 60p` | ✅ Đạt | Giảm hơn một nửa nhờ triển khai Kill-Switch Feature Flag và Structured JSON Logs. |
| **Automation Health (`1st-try` / `Flaky`)** | `88.5%` / `7.8%` | **`94.8%` / `3.4%`** | `>= 96%` / `< 2%` | ⚠️ Cần hạ Flaky | Flaky giảm mạnh nhưng vẫn vượt ngưỡng `2%` do 2 test Playwright dùng chung SKU Flash Sale. |
| **CI PR Feedback Time (`p50` / `p95`)** | `7m 10s / 13m 20s` | **`3m 40s / 6m 15s`** | `< 5m / 8m` | ✅ Đạt | Chuyển 35 test validation từ UI xuống API + bật Playwright sharding 2 workers. |

### Báo Cáo Độ Phủ Yêu Cầu Trung Thực (Honest Requirement Coverage — Cố Định Mẫu Số `N = 48`)

| Phân tầng ưu tiên | Tổng yêu cầu (`N`) | Designed (`D/N`) | Automated (`A/N`) | Verified trên RC (`V/N`) | Auto khỏe & đã verify (`VA/A`) | Ghi chú minh bạch |
| --- | :---: | :---: | :---: | :---: | :---: | --- |
| **P0 (Thanh toán, Tồn kho, Auth)** | `16` | `16/16` (100%) | `16/16` (100%) | `16/16` (100%) | **`16/16` (100%)** | Không có case flaky ở nhóm P0 |
| **P1 (Cart, Coupon, Search, Orders)** | `20` | `20/20` (100%) | `16/20` (80%) | `20/20` (100%) | **`14/16` (87.5%)** | 2 case UI đang quarantine (`QA-315`, `QA-319`), đã verify tay bổ sung |
| **P2 (Banner, Copy, Export nội bộ)** | `12` | `10/12` (83.3%) | `2/12` (16.7%) | `9/12` (75.0%) | **`2/2` (100%)** | Chủ động giữ Manual theo [Automation ROI Matrix](automation-roi-decision-matrix.md); 3 mục P2 hoãn sang Q1 |
| **Tổng toàn sản phẩm** | **`48`** | **`46/48` (95.8%)** | **`34/48` (70.8%)** | **`45/48` (93.8%)** | **`32/34` (94.1%)** | Không gộp mẫu số; không phóng đại `A/N` thành `V/N` |

### 3 Quyết Định Cải Tiến Kỹ Thuật Cho Q1 Dựa Trên Số Liệu Trên
1. **Hạ Flaky Rate từ `3.4%` xuống `< 2.0%`:** Cô lập dữ liệu SKU theo `runId` trong 2 spec Playwright (`QA-315`, `QA-319`) và áp dụng bắt buộc [PR & Automation Review Rubric](pr-and-automation-review-rubric.md).
2. **Đưa DER tổng xuống `< 4.0%`:** Bổ sung Visual Spot-Check Checklist 15 phút cho các thay đổi CSS/Responsive thuộc nhóm P2 trước khi merge.
3. **Duy trì CI PR Gate `p95 < 8 phút`:** Áp dụng ngân sách thời gian chạy cho mọi PR thêm mới E2E test; đẩy các luồng ít biến động sang Nightly.

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| Luôn theo dõi **bộ chỉ số cân bằng** (Tốc độ `CI Time` đi đôi với Độ tin cậy `DER / CFR / Flaky`) | Tối ưu 1 chỉ số duy nhất (ví dụ ép CI chạy 2 phút bằng cách tắt hết test tích hợp) |
| Tách bạch **`Passed 1st try` vs `Flaky (Retry-Pass)`** trên mọi dashboard CI | Cấu hình `retries: 3` rồi báo cáo *"Automation ổn định 100%"* |
| Dùng **cùng mẫu số cố định `N`** khi báo cáo `D/N`, `A/N`, `V/N` và thêm `VA/A` để đo sức khỏe bộ auto | Đổi mẫu số tùy tiện (lấy số case đã chạy làm mẫu số để ra `100%`) |
| Tự động thu thập số liệu từ CI/Jira/Monitoring để đảm bảo khách quan và không tốn công đếm tay | Bắt QA ngồi điền bảng Excel đếm số liệu thủ công cuối mỗi tuần |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Hình thức áp dụng | Vì sao? |
| --- | --- | --- |
| **Solo QA / Startup (1 QA)** | **Chọn 3 chỉ số sống còn:** DER (P0/P1), Flaky Rate, CI Feedback Time | Đủ gọn để không tốn công quản trị nhưng vẫn ngăn được bug nghiêm trọng và CI bị tắc. |
| **Agile / Scrum (2–5 QA)** | **Áp dụng đủ 6 chỉ số**, review ngắn 15 phút ở Retrospective cuối mỗi tháng/quý | Biến cuộc thảo luận chất lượng từ cảm tính (*"dạo này thấy nhiều bug quá"*) sang dữ liệu có thể hành động. |
| **Multi-Squad / Engineering Org (6+ QA)** | **Tích hợp Dashboard chung theo Squad** (chỉ so sánh xu hướng của chính Squad theo thời gian, không xếp hạng đối đầu giữa các Squad) | Giúp Engineering Leadership thấy rõ squad nào cần đầu tư hạ tầng test/observability thay vì đổ lỗi. |
| **Enterprise / Regulated** | **Bổ sung đầy đủ Audit Trail & Honest Coverage (`D/N · A/N · V/N · VA/A`)** | Cung cấp bằng chứng chất lượng minh bạch cho kiểm toán nội bộ và đối tác. |

---

## 5. Checklist Tự Review Trước Khi Công Bố Dashboard Chất Lượng

- [ ] Toàn bộ chỉ số trên dashboard đều đo **chất lượng hệ thống/sản phẩm** chứ không chứa bất kỳ KPI đánh giá cá nhân (như số bug/QA hay số test case/QA) nào?
- [ ] Automation Pass Rate đã tách rạch ròi **`Passed 1st try`** và **`Flaky (Retry-Pass)`** chưa?
- [ ] Độ phủ yêu cầu đã giữ **cùng mẫu số `N`** cho `D/N`, `A/N`, `V/N` và trình bày kèm `VA/A` chưa?
- [ ] Mỗi chỉ số vượt ngưỡng cảnh báo (Action Trigger) đều có **phân tích nguyên nhân gốc rễ và hành động cải tiến cụ thể** đi kèm?
- [ ] Số liệu đã được đối chiếu chéo với [Automation Test Report](../04-reporting/automation-test-report.md) và Incident Tracker để không lệch nhau?

---

[← Release Go / No-Go Brief](release-go-no-go-brief.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: Design & RFC Review Checklist →](design-and-rfc-review-checklist.md)
