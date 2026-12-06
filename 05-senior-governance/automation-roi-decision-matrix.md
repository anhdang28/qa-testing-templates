# Template: Automation ROI Decision Matrix (Ma Trận Quyết Định Nên / Không Nên Automate)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 6 — Test Automation Risks & Benefits) · ISTQB CT-TAE (Test Automation Strategy) · ISO/IEC/IEEE 29119-2 (Risk-Based Test Prioritization).  
> **Khi nào template này cứu bạn?** Khi PM hoặc sếp yêu cầu *"Automate 100% test case đi cho nhàn!"*, hoặc bộ suite UI phình to lên 400 test chạy 45 phút và ngày nào cũng có 20 case đỏ flaky khiến cả team tốn thời gian bảo trì hơn cả test tay. **Automation ROI Decision Matrix** giúp Senior QA chứng minh bằng số liệu minh bạch: tính năng nào **sinh lời cao khi tự động hóa**, tính năng nào nên **tận dụng/mở rộng suite hiện có**, và tính năng nào **dứt khoát giữ Manual/Exploratory** để bảo vệ ngân sách kỹ thuật của team.

> [!IMPORTANT]
> **Nguyên tắc vàng của Senior QA về Automation ROI:**
> - **Tự động hóa là đầu tư phần mềm (Software Engineering Investment), không phải chi phí bằng 0.** Một test case viết mất 2 giờ nhưng phải sửa locator 15 phút mỗi sprint vì UI đổi liên tục là **khoản lỗ ròng (Negative ROI)**.
> - **Nói "KHÔNG automate" kèm lý do định lượng** là dấu hiệu trưởng thành của Senior QA — không phải lười viết code.

```mermaid
flowchart LR
    F["Tính năng ứng viên (Candidate Feature)"] --> S{"Yêu cầu / UI đã ổn định?"}
    S -->|"Chưa ổn định (Draft Spec)"| D["Defer (Hoãn đợi chốt spec)"]
    S -->|"Đã ổn định"| R["Chấm điểm Value (1-5) vs Cost (1-5)"]
    R --> V1{"ROI Score >= 1.6 và Risk cao?"}
    V1 -->|"Có (chưa có suite)"| AN["Automate Now (Ưu tiên P0/P1)"]
    V1 -->|"Có (đã có harness)"| RE["Reuse and Extend (Mở rộng fixture)"]
    V1 -->|"Không (ROI < 1.2 hoặc chạy hiếm)"| KM["Keep Manual / Exploratory"]
```

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# Automation ROI Decision Matrix — <Tên Sản Phẩm / Quý / Release>

| Thuộc tính | Nội dung |
| --- | --- |
| **Chủ sở hữu (Owner)** | `<Senior QA / Automation Lead>` |
| **Người phối hợp rà soát** | `<Engineering Lead / Product Owner>` |
| **Phạm vi đánh giá** | `<Danh sách Epic / Module / Sprint>` |
| **Chu kỳ rà soát** | `<Hàng quý hoặc đầu mỗi Major Epic>` |
| **Ngân sách bảo trì mục tiêu** | `<Ví dụ: <= 15% thời gian QA/sprint cho maintenance & flaky triage>` |

## 1. Thang điểm định lượng (Scoring Rubric — Thang 1 đến 5)

### A. Nhóm Giá Trị (Value Score — Trọng số tổng = 100%)
| Tiêu chí | Trọng số | Điểm 1 (Thấp) | Điểm 3 (Trung bình) | Điểm 5 (Rất cao) |
| --- | :---: | --- | --- | --- |
| **1. Business Risk (Rủi ro nghiệp vụ)** | 35% | Lỗi cosmetic, không ảnh hưởng doanh thu | Ảnh hưởng luồng phụ, có workaround | Sai tiền, mất dữ liệu, lộ bảo mật, sập luồng P0 |
| **2. Repeat Frequency (Tần suất chạy lại)** | 25% | Chạy 1 lần duy nhất hoặc 1 lần/quý | Chạy mỗi Release / 2 tuần | Chạy trên mọi PR / Nightly hằng ngày |
| **3. Stability (Độ ổn định yêu cầu & UI)** | 20% | Đổi thiết kế/spec gần như mỗi tuần | Ổn định theo quý, ít đổi contract | Nghiệp vụ cốt lõi / API contract rất ổn định |
| **4. Observability & Oracle (Khả năng kiểm chứng độc lập)** | 20% | Đánh giá cảm tính (đẹp/xấu, mượt/giật) | Cần stub/mock một phần đối tác | Assert rõ ràng qua API response, DB state, ledger |

### B. Nhóm Chi Phí (Cost Score — Trọng số tổng = 100%)
| Tiêu chí | Trọng số | Điểm 1 (Rất rẻ) | Điểm 3 (Trung bình) | Điểm 5 (Rất đắt) |
| --- | :---: | --- | --- | --- |
| **1. Initial Build Effort (Công viết ban đầu)** | 40% | < 2 giờ, đã có helper/fixture | 1–2 ngày, cần viết helper mới | > 4 ngày, cần dựng hạ tầng/stub phức tạp |
| **2. Maintenance & Flaky Risk (Chi phí bảo trì)** | 40% | Tầng Unit/API ít vỡ, deterministic | UI ổn định có `data-testid` | UI đổi liên tục, phụ thuộc third-party/timing |
| **3. Test Data & Env Complexity** | 20% | Tự cô lập qua API seed/cleanup | Cần script DB hoặc snapshot | Phải tạo dữ liệu tay trên môi trường ngoài |

### C. Quy tắc ra quyết định (`ROI Ratio = Value Score / Cost Score`)
| Quyết định (Verdict) | Điều kiện áp dụng | Hành động cụ thể |
| --- | --- | --- |
| **`Automate Now`** | `ROI >= 1.6` **HOẶC** (`Risk = 5` và `Stability >= 3`) | Đưa vào Sprint hiện tại ở tầng thấp nhất phù hợp (Unit → API/DB → UI Smoke) |
| **`Reuse & Extend`** | `1.2 <= ROI < 1.6` và đã có sẵn test harness/fixture | Mở rộng thêm case biên/negative vào suite sẵn có, không dựng framework mới |
| **`Keep Manual / Exploratory`** | `ROI < 1.2` **HOẶC** (`Repeat Frequency <= 2` và `Risk <= 3`) **HOẶC** đánh giá cảm quan UX | Kiểm thử bằng Exploratory Charter / Checklist; ghi rõ lý do không automate |
| **`Defer`** | `Stability <= 2` (spec đang đổi) hoặc thiếu testability hook | Hoãn automate, mở ticket đề nghị Dev bổ sung hook/chốt spec rồi chấm lại |

## 2. Ma trận chấm điểm ứng viên (Candidate Scoring Matrix)
| ID | Tính năng / Luồng | Tầng đề xuất | Risk (35%) | Freq (25%) | Stab (20%) | Obs (20%) | **Value** | Build (40%) | Maint (40%) | Data (20%) | **Cost** | **ROI** | Quyết định |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `AUTO-01` | `<Tên luồng>` | API + DB | 5 | 5 | 5 | 5 | 5.00 | 2 | 1 | 2 | 1.60 | **3.13** | `Automate Now` |

## 3. Nhật ký các hạng mục CHỦ ĐỘNG KHÔNG Automate (Do-Not-Automate Log)
| ID | Hạng mục | Lý do định lượng không automate | Cách đảm bảo chất lượng thay thế | Ngày rà soát lại |
| --- | --- | --- | --- | :---: |
| `<ID>` | `<Tên hạng mục>` | `<Chi phí bảo trì cao / tần suất thấp / cảm quan UX>` | `<Exploratory Charter 20 phút / Checklist Pre-Release>` | `<YYYY-MM-DD>` |
```

---

## 2. Ví Dụ Thực Tế Đã Điền (MiniShop ↔ Ví Điện Tử ABC — Kế Hoạch Automation Q1)

> *Bối cảnh:* Đội QA MiniShop (3 QA, 12 Dev) chuẩn bị cho chuỗi release Q1 (Flash Sale, Ví ABC, Coupon đa tầng). PO đề xuất *"tự động hóa toàn bộ 8 tính năng chính"*. Senior QA sử dụng Ma trận ROI để phân bổ nguồn lực hợp lý, giữ CI PR Gate dưới 5 phút và tỷ lệ bảo trì dưới 15%.

### Ma Trận Chấm Điểm 8 Tính Năng Thực Tế Của MiniShop

| ID | Tính năng / Luồng | Tầng đề xuất | Risk (35%) | Freq (25%) | Stab (20%) | Obs (20%) | **Value** | Build (40%) | Maint (40%) | Data (20%) | **Cost** | **ROI** | Quyết định |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `MS-01` | `POST /orders` Idempotency & Chống double-charge | API + DB | 5 | 5 | 5 | 5 | **5.00** | 2 | 1 | 2 | **1.60** | **3.13** | **`Automate Now`** |
| `MS-02` | BOLA / IDOR đọc-hủy đơn chéo user & Mass Assignment giá | API Security | 5 | 5 | 5 | 5 | **5.00** | 2 | 1 | 1 | **1.40** | **3.57** | **`Automate Now`** |
| `MS-03` | Webhook HMAC Ví ABC & Callback sai thứ tự / trùng lặp | API + DB | 5 | 5 | 4 | 5 | **4.80** | 3 | 2 | 2 | **2.40** | **2.00** | **`Automate Now`** |
| `MS-04` | Luồng Checkout E2E + Stub redirect Ví ABC (1 happy + 1 fail) | UI Smoke | 5 | 4 | 4 | 4 | **4.35** | 3 | 3 | 3 | **3.00** | **1.45** | **`Reuse & Extend`** |
| `MS-05` | Tìm kiếm sản phẩm, phân trang & bộ lọc đa điều kiện | API Contract | 3 | 4 | 4 | 5 | **3.85** | 2 | 2 | 2 | **2.00** | **1.93** | **`Reuse & Extend`** |
| `MS-06` | Banner đếm ngược Flash Sale, hiệu ứng animation & layout responsive | Manual UX | 2 | 2 | 1 | 2 | **1.80** | 4 | 5 | 2 | **4.00** | **0.45** | **`Keep Manual / Exploratory`** |
| `MS-07` | Import CSV đối tác mới 1 lần/quý trên cổng Back-Office nội bộ | Manual Checklist | 3 | 1 | 3 | 4 | **2.70** | 4 | 3 | 4 | **3.60** | **0.75** | **`Keep Manual / Exploratory`** |
| `MS-08` | Hệ thống hạng thành viên Loyalty v2.6 (spec đang thảo luận) | Chưa chốt | 4 | 4 | 1 | 3 | **3.20** | 4 | 5 | 3 | **4.20** | **0.76** | **`Defer`** |

### Giải Trình Rõ 2 Hạng Mục Quyết Định `Keep Manual / Exploratory` & 1 Hạng Mục `Defer`

1. **Tại sao `MS-06` (Flash Sale Banner & Animation) chọn `Keep Manual / Exploratory` (`ROI = 0.45`)?**
   - Marketing đổi layout, màu sắc và copy banner cho từng chiến dịch (11.11, 12.12, Tết). Viết Playwright visual/DOM test tốn ~2 ngày và sẽ vỡ 100% mỗi chiến dịch.
   - **Giải pháp thay thế:** Kiểm tra 15 phút bằng [Test Scenario & Exploratory Charter](../02-test-design/test-scenario.md) trên 2 kích thước màn hình (Mobile 390px & Desktop 1440px) trước giờ mở bán; phần logic giờ mở bán đã được bảo vệ bằng Unit/API test.
2. **Tại sao `MS-07` (Back-Office Partner CSV Import) chọn `Keep Manual / Exploratory` (`ROI = 0.75`)?**
   - Chỉ chạy tối đa 1 lần/quý bởi nhân viên vận hành nội bộ, cần chuẩn bị file CSV đặc thù và kiểm tra chéo bảng hợp đồng. Viết E2E automation tốn 3 ngày build + 1 ngày/quý bảo trì, trong khi test tay bằng [Test Checklist](../02-test-design/test-checklist.md) mất 25 phút/quý (mất > 15 quý mới hòa vốn!).
   - **Giải pháp thay thế:** Chỉ yêu cầu Dev viết Unit Test cho parser CSV và giữ quy trình kiểm tra tích hợp bằng Checklist.
3. **Tại sao `MS-08` (Loyalty Tier v2.6) chọn `Defer` (`ROI = 0.76`)?**
   - PO chưa chốt công thức tích điểm cho đơn hoàn tiền một phần (`Stability = 1`). Automate lúc này chắc chắn phải viết lại toàn bộ. Sẽ chấm điểm lại ngay sau khi hoàn tất [Shift-Left Design & RFC Review](design-and-rfc-review-checklist.md).

> [!TIP]
> **Kết quả sau khi áp dụng Ma trận ROI cho Q1:** Thay vì cố automate cả 8 mục (ước tính 26 ngày công & nguy cơ flaky cao), team tập trung đúng vào 5 mục giá trị nhất (`MS-01..05`), chỉ tốn **11 ngày công**, phủ **100% rủi ro tài chính & bảo mật P0**, đồng thời giữ tổng thời gian chạy PR Gate dưới **4 phút**.

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| Đẩy logic validation, biên và bảo mật xuống tầng **Unit / API / DB** để tối đa hóa ROI (Cost thấp, ổn định cao) | Mặc định mọi hạng mục `Automate Now` đều phải viết bằng UI Browser E2E chậm và dễ vỡ |
| Tính cả **chi phí bảo trì & chi phí triage flaky** trong 6–12 tháng vào vế Cost | Chỉ tính số giờ viết code ban đầu và ảo tưởng *"viết 1 lần chạy mãi mãi"* |
| Ghi rõ phương án kiểm thử thay thế (Exploratory / Checklist / Unit) cho mọi mục `Keep Manual` | Để trống hạng mục `Keep Manual` khiến Stakeholder hiểu nhầm là *"bỏ không test"* |
| Rà soát lại ma trận mỗi quý — một tính năng `Defer` hôm nay có thể thành `Automate Now` khi spec đã ổn định | Chấm điểm 1 lần rồi bỏ xó hoặc để số liệu cảm tính không có trọng số |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Hình thức áp dụng | Vì sao? |
| --- | --- | --- |
| **Solo QA / Startup (1 QA)** | **Rút gọn 4 cột (Risk, Repeat, Stability, Quyết định)** ngay trên bảng Kanban | Solo QA có thời gian cực kỳ hạn hẹp — tự động hóa sai chỗ sẽ giết chết tốc độ release của cả startup. |
| **Agile / Scrum (2–5 QA)** | **Bắt buộc ở đầu mỗi Quý / Major Epic** (review cùng Dev Lead & PO) | Giúp cả team thống nhất mục tiêu automation theo rủi ro, tránh áp lực chạy theo con số *"tăng số lượng auto test"*. |
| **Multi-Squad / Enterprise (6+ QA)** | **Chuẩn hóa ở cấp Chapter/Guild + gắn ngân sách CI runtime** | Ngăn tình trạng mỗi squad tự phình suite E2E làm nghẽn runner CI chung và đội chi phí hạ tầng. |
| **Waterfall / Outsourcing** | **Đính kèm vào Proposal / Test Strategy** khi đàm phán phạm vi Automation | Bảo vệ team trước cam kết vô lý *"Automate 100% regression suite"* từ phía hợp đồng. |

---

## 5. Checklist Tự Review Trước Khi Chốt Kế Hoạch Automation

- [ ] Mỗi hạng mục `Automate Now` đã được chọn **tầng kiểm thử thấp nhất có hiệu quả** (Unit/API/DB trước khi lên UI) chưa?
- [ ] Có ít nhất một vài hạng mục được đánh giá trung thực là `Keep Manual / Exploratory` hoặc `Defer` kèm lý do định lượng thay vì chấm toàn điểm 5?
- [ ] Đã tính đến **chi phí tạo/dọn dữ liệu test (Test Data Isolation)** và **chi phí sửa flaky** trong điểm Cost chưa?
- [ ] Các hạng mục không automate đều đã có phương án bảo vệ thay thế (Exploratory Charter / Checklist / Unit Test)?
- [ ] Dev Lead và Product Owner đã đồng thuận với thứ tự ưu tiên để hỗ trợ bổ sung `data-testid` hoặc testability hook cho các mục `Automate Now`?

---

[← Test Completion Report](../04-reporting/test-completion-report.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: Release Go / No-Go Brief →](release-go-no-go-brief.md)
