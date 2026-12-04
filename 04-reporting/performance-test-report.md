# Template: Performance Test Report (Báo Cáo Kiểm Thử Hiệu Năng)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Non-functional Testing — ISO/IEC 25010 Performance Efficiency) · ISTQB CT-PT (Performance Testing Syllabus).  
> **Khi nào template này cứu bạn?** Toàn bộ Functional Test đều xanh mướt, nhưng đến đúng 00:00 Flash Sale có 150 khách bấm Checkout cùng giây thì hệ thống sập `503` vì nghẽn Database Connection Pool. **Performance Test Report** giúp bạn chứng minh năng lực chịu tải bằng số liệu biết nói (`p95/p99`, RPS, DB Lock) và chỉ thẳng nút cổ chai cho Backend tối ưu trước ngày mở bán.

> [!IMPORTANT]
> **Nguyên tắc sống còn của QA Performance (Middle / Senior):**
> 1. **Không bao giờ dùng `Average Latency` làm chỉ số duy nhất** — giá trị trung bình che lấp hoàn toàn 5% người dùng bị treo 8 giây. Luôn báo cáo **Percentiles (`p50`, `p90`, `p95`, `p99`)**.
> 2. **Không bao giờ tự bịa ngưỡng `p95 < 200ms`** — mọi ngưỡng Pass/Fail phải xuất phát từ **SLO/SLA đã chốt** với Product/SRE dựa trên traffic thực tế hoặc mục tiêu chiến dịch.
> 3. **Luôn đo đồng thời Client-side (k6/JMeter) VÀ Server-side (APM/CPU/DB)** — chỉ biết API chậm mà không biết nghẽn ở App CPU hay DB Lock thì Dev không có hướng tối ưu.

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# Performance Test Report — <Tên Hệ Thống / Chiến Dịch / Release>

| Thuộc tính | Nội dung |
| --- | --- |
| **Loại kiểm thử** | `Load Test` / `Stress Test` / `Spike Test` / `Soak (Endurance) Test` |
| **Mục tiêu & Nguồn SLO** | <Ví dụ: Chiến dịch Flash Sale 12/12 · SLO chốt bởi SRE & PO> |
| **Build / Môi trường Test** | `<Perf-Staging · Commit SHA>` · So sánh cấu hình với Prod: `<100% / 50% scale>` |
| **Công cụ & Load Generator** | `<k6 v0.5x / JMeter 5.6>` · Chạy từ: `<Dedicated Runner, CPU/RAM>` |
| **Thời gian chạy** | `<YYYY-MM-DD HH:mm – HH:mm (UTC+7)>` |
| **Kết luận tổng thể (Verdict)** | `✅ PASS SLO` / `⚠️ CONDITIONAL PASS` / `❌ FAIL SLO` |

## 1. Mô hình tải & Dữ liệu nền (Workload Profile & Data Volume)
- **Kịch bản phân bổ traffic (Mix):** <Ví dụ: 70% GET /products, 20% Cart, 10% POST /orders>
- **Ramp-up / Steady State / Ramp-down:** <0 → N VUs trong 2m · Giữ tải 15m · Hạ tải 2m>
- **Khối lượng dữ liệu DB nền:** <Số lượng rows trong bảng `products`, `orders`, `customers` — tránh test trên DB rỗng 10 dòng!>

## 2. Kết quả Client-Side đối chiếu SLO (Pass / Fail Gate)
| Endpoint / Transaction | Target RPS | Actual RPS | p50 (ms) | p90 (ms) | p95 (ms) | p99 (ms) | Error Rate | Ngưỡng SLO | Kết quả |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- | :---: |
| `GET /products` | 0 | 0 | 0 | 0 | 0 | 0 | 0% | `p95 < ...ms, err < ...%` | PASS/FAIL |
| `POST /orders` | 0 | 0 | 0 | 0 | 0 | 0 | 0% | `p95 < ...ms, err < ...%` | PASS/FAIL |

## 3. Phân tích lỗi HTTP & Timeout (Error Breakdown)
| HTTP Status / Error Type | Số lượng | % Tổng request | Endpoint ảnh hưởng | Triệu chứng ghi nhận |
| --- | :---: | :---: | --- | --- |
| `504 Gateway Timeout` / `409` / `500` | 0 | 0% | <...> | <...> |

## 4. Giám sát tài nguyên hệ thống (Server-Side Observability)
| Thành phần | CPU Peak (%) | Memory Peak (%) | Chỉ số đặc thù (DB Conn Pool / Lock Wait / GC / Queue Lag) | Trạng thái |
| --- | :---: | :---: | --- | :---: |
| App Service Pods (`N` replicas) | 0% | 0% | Event loop lag / Heap trend | OK / Bottleneck |
| Database (PostgreSQL / MySQL) | 0% | 0% | Active connections / Slow queries / Row lock wait | OK / Bottleneck |
| Load Generator (Kiểm tra không bị nghẽn ngược) | 0% | 0% | Phải `< 75%` để đảm bảo kết quả đo đáng tin | OK |

## 5. Điểm nghẽn phát hiện & Khuyến nghị tối ưu (Bottlenecks & Action Items)
1. **Bottleneck #1:** <Triệu chứng + Bằng chứng APM/DB + Đề xuất fix + Owner>

## 6. Giới hạn môi trường & So sánh với lần chạy trước (Baseline Comparison)
- <Ghi rõ sự khác biệt giữa Perf-Env và Production (ví dụ: ví ABC dùng stub latency 150ms cố định)>
```

---

## 2. Ví Dụ Thực Tế Đã Điền (MiniShop — Load & Spike Test Trước Flash Sale)

### Performance Test Report — MiniShop Checkout v2.4 (Load Test 150 RPS)
- **Loại test:** Load Test (15 phút steady state) + Spike Test (nhảy lên 300 RPS trong 2 phút).
- **Môi trường:** `perf-staging` (`commit 7e57e01`) · 2 App pods (`2 vCPU / 4GB RAM`), PostgreSQL 16 (`4 vCPU / 16GB RAM`, pool max `40`). *Cấu hình bằng 50% Production.*
- **Dữ liệu DB nền:** `50.000` sản phẩm, `2.000.000` đơn hàng lịch sử, `200.000` khách hàng.
- **Công cụ:** `k6 v0.54` chạy trên Load Generator riêng (CPU peak `32%` — không bị nghẽn phía client).
- **Verdict:** `❌ FAIL SLO` *(Đạt SLO ở Catalog, nhưng **vượt ngưỡng `p95` và `error rate` ở `POST /orders`** khi tải vượt 120 RPS do tranh chấp row lock tồn kho trên SKU hot).*

#### 1. Kết quả đối chiếu SLO (Steady State 150 RPS · 15 phút)

| Endpoint | Mix | Actual RPS | p50 (ms) | p90 (ms) | p95 (ms) | p99 (ms) | Error Rate | Ngưỡng SLO đã chốt | Kết quả |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- | :---: |
| `GET /products?page=1&pageSize=20` | 70% | 105.2 | 24 | 52 | **78** | 145 | 0.00% | `p95 < 150ms`, `err < 0.1%` | **PASS** |
| `POST /carts` + `POST /carts/{id}/items` | 20% | 29.8 | 41 | 88 | **124** | 230 | 0.04% | `p95 < 250ms`, `err < 0.5%` | **PASS** |
| `POST /orders` *(10% Hot SKU)* | 10% | 14.6 | 190 | 640 | **1.180** | 2.850 | **3.40%** | `p95 < 400ms`, `err < 0.5%` | **FAIL** |

#### 2. Phân tích Server-Side & Điểm Nghẽn Gốc (Root Cause)
- **App Service Pods:** CPU peak `48%`, RAM ổn định `56%` (không memory leak) → App chưa chạm trần.
- **PostgreSQL 16:** CPU peak `62%`, nhưng **`active_connections` chạm trần `40/40`** và `lock_wait_time` tăng vọt ở câu lệnh `UPDATE products SET stock = stock - $1 WHERE id = 'SKU-HOT'` khi nhiều giao dịch giữ row lock trong lúc gọi đồng bộ tới stub ví ABC (`150ms` latency)!
- **Error Breakdown (`3.40%` ở `POST /orders`):** `2.9%` là `503 DB Connection Pool Exhausted`, `0.5%` là `504 Gateway Timeout`. *(Lưu ý: `409 insufficient_stock` hợp lệ khi hết hàng được tách riêng, không tính vào lỗi hệ thống.)*

#### 3. Khuyến nghị hành động (Action Plan)
1. **Tách lời gọi ví ABC ra khỏi DB Transaction giữ row lock (`@be-lead` — P0):** Commit bước tạo đơn `PENDING_PAYMENT` + reservation trước, sau đó mới gọi `POST /payments/intents` ra ngoài transaction.
2. **Tăng `pgbouncer` / connection pool tuning + bổ sung index `idx_orders_customer_idempotency` (`@sre` — P1).**
3. **Chạy lại Load Test xác nhận (Retest):** Sau khi tối ưu, chạy lại đúng profile `150 RPS` và so sánh delta `p95` / `error rate`.

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| **Seed dữ liệu DB sát thực tế** (hàng trăm nghìn/triệu dòng) trước khi đo hiệu năng | Chạy Load Test trên DB chỉ có 5 dòng dữ liệu → query full table scan vẫn trả 5ms (kết quả ảo!) |
| **Kiểm tra tài nguyên của chính Load Generator** (`CPU < 75%`, không hết ephemeral port) | Load generator bị quá tải rồi đổ lỗi cho server chậm |
| **Phân tách lỗi nghiệp vụ hợp lệ** (`409` hết hàng, `429` rate limit có chủ đích) khỏi **lỗi hệ thống (`5xx` / timeout)** | Gộp `409` hết hàng vào `Error Rate` làm sai bản chất báo cáo |
| Ghi rõ **cấu hình phần cứng môi trường test so với Production** và không tự nhân tuyến tính (`50% cấu hình = 50% tải`) | Suy diễn *"Staging 2 pod chịu 150 RPS nên Production 4 pod chắc chắn chịu 300 RPS"* (DB thường là nút cổ chai chung!) |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Khi nào cần dùng? | Vì sao? |
| --- | --- | --- |
| **Hệ thống E-Commerce / Fintech / High-Traffic / SaaS có SLA** | **Bắt buộc trước Flash Sale, ra mắt tính năng ghi DB nặng hoặc đổi kiến trúc** | Lỗi hiệu năng & DB lock không bao giờ lộ ra ở Functional Test 1 người dùng. |
| **Team CI/CD trưởng thành (Có k6 / Artillery)** | **Bản rút gọn (Automated Trend)** chạy smoke performance nhẹ hằng tuần + **Bản đầy đủ** trước release lớn | Phát hiện sớm regression tốc độ truy vấn (ví dụ Dev vô tình thêm N+1 query). |
| **Startup MVP < 100 user / Internal tool tải thấp** | **Chưa cần Load Test quy mô lớn** (chỉ cần kiểm tra slow query cơ bản & giới hạn paging) | Đầu tư đúng thời điểm thay vì tối ưu sớm (premature optimization). |

---

## 5. Checklist Tự Review Performance Report

- [ ] Báo cáo đã ghi đủ **`p50 / p90 / p95 / p99`, RPS và Error Rate** đối chiếu với **SLO đã chốt**?
- [ ] Có nêu rõ khối lượng dữ liệu DB nền, cấu hình phần cứng môi trường test và tỷ lệ so với Production?
- [ ] Có dữ liệu **Server-Side** (CPU, RAM, DB connections, lock wait) để giải thích nguyên nhân nghẽn thay vì chỉ đưa con số latency?
- [ ] Đã xác nhận **Load Generator không bị nghẽn cổ chai** trong quá trình bắn tải?

---

[← Automation Test Report](automation-test-report.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: Test Completion / Release Summary Report →](test-completion-report.md)
