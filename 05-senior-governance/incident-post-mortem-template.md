# Template: Blameless QA Incident Post-Mortem (Phân Tích Sự Cố Không Đổ Lỗi & Lấp Lỗ Hổng Kiểm Thử)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 5.5 — Defect Management & Root Cause Analysis) · ISO/IEC/IEEE 29119-2 (Continuous Test Process Improvement) · SRE Blameless Post-Mortem Principles.  
> **Khi nào template này cứu bạn?** Một sự cố P0 vừa xảy ra trên Production (lỗi trùng đơn, âm tồn kho hoặc sập cổng thanh toán). Nếu buổi họp sau sự cố biến thành màn truy tìm *"Ai là QA test sót feature này?"*, mọi người sẽ giấu thông tin và lỗi tương tự sẽ lặp lại ở tháng sau. **Blameless QA Incident Post-Mortem** chuyển trọng tâm từ **đổ lỗi con người** sang **phân tích lỗ hổng hệ thống & khoảng trống kiểm thử ("Why Did Our Tests Miss This?")**, biến mỗi sự cố thành một **bài test phòng thủ vĩnh viễn** trong CI/CD.

> [!IMPORTANT]
> **Nguyên tắc Blameless (Không đổ lỗi cá nhân):**
> Con người luôn có thể nhầm lẫn dưới áp lực; nhiệm vụ của hệ thống kỹ thuật (Kiến trúc, Code Review, Test Suite, Canary, Alerting) là **chặn sai sót trước khi nó chạm vào khách hàng**. Trong toàn bộ tài liệu Post-Mortem, hãy dùng tên vai trò/hệ thống và dữ kiện log thực tế — tuyệt đối không quy trách nhiệm *"do QA A quên test"*.

```mermaid
sequenceDiagram
    participant User as "Mobile Client (MiniShop)"
    participant API as "Order Service"
    participant DB as "PostgreSQL (Orders and Stock)"
    participant Wallet as "Wallet ABC Gateway"
    User->>API: "POST /orders (Idempotency-Key: key-1)"
    API->>Wallet: "Charge request (timeout cấu hình 15s)"
    Note over Wallet: "Ví ABC chậm đột biến 12 giây"
    Note over User: "Client timeout sau 5s -> tự sinh key-2 mới và retry!"
    User->>API: "POST /orders (Idempotency-Key: key-2)"
    API->>DB: "2 request đọc tồn kho = 1 cùng lúc (READ COMMITTED)"
    DB-->>API: "Cả 2 đều thấy stock >= 1 và ghi thành công!"
    Note over DB: "Hậu quả: Trùng đơn hàng và Stock Oversell (-1)"
```

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

````markdown
# Blameless Incident Post-Mortem — <INC-YYYY-MMDD: Tiêu Đề Sự Cố>

| Thuộc tính | Nội dung |
| --- | --- |
| **Mã sự cố (Incident ID)** | `<INC-YYYY-MMDD>` · Mức độ: `SEV-1 (Critical)` / `SEV-2 (High)` |
| **Thời gian xảy ra (UTC+7)** | Bắt đầu: `<HH:MM>` · Phát hiện: `<HH:MM>` · Khôi phục: `<HH:MM>` (Tổng: `<X phút>`) |
| **Incident Commander** | `<SRE / Engineering Lead>` |
| **QA Post-Mortem Lead** | `<Senior QA>` |
| **Trạng thái tài liệu** | `Reviewed & Action Items Tracked` |

## 1. Tóm tắt sự cố & Mức độ ảnh hưởng (Executive Summary & Impact)
- **Tóm tắt 3 dòng:** Chuyện gì đã xảy ra, nguyên nhân hệ thống cốt lõi và cách đã khôi phục.
- **Định lượng tác động:**
  - Số người dùng / giao dịch ảnh hưởng: `<N users / M orders>`
  - Tổn thất tài chính / đối soát cần xử lý: `<Số tiền / số đơn cần hoàn>`
  - Ảnh hưởng SLA / Error Budget: `<% ngân sách lỗi đã tiêu hao>`

## 2. Dòng thời gian chi tiết & Bằng chứng Log (Timestamped Timeline & Sanitized Logs)
| Thời điểm (UTC+7) | Sự kiện / Hành động | Nguồn bằng chứng (`trace_id` / Alert) |
| --- | --- | --- |
| `<HH:MM:SS>` | `<Sự kiện khởi phát>` | `<Alert / Metric link>` |
| `<HH:MM:SS>` | `<Phát hiện & mở kênh sự cố>` | `<PagerDuty / Slack>` |
| `<HH:MM:SS>` | `<Kích hoạt Kill-Switch / Rollback>` | `<Deploy / Config log>` |
| `<HH:MM:SS>` | `<Xác nhận hệ thống ổn định & đối soát>` | `<Reconciliation query>` |

### Mẫu Structured JSON Log đã che PII/Secret
```json
{
  "timestamp": "2026-04-12T13:02:14.281Z",
  "level": "ERROR",
  "service": "minishop-order-svc",
  "trace_id": "trc-20260412-9f4a21c",
  "order_id": "ORD-882910",
  "user_id": "<REDACTED_USER_ID>",
  "idempotency_key": "idem-client-retry-02",
  "event": "STOCK_OVERSELL_DETECTED",
  "sku": "MS-FLASH-01",
  "stock_after": -1,
  "wallet_latency_ms": 12410
}
```

## 3. Phân tích nguyên nhân gốc rễ (5-Whys — Tập trung vào Hệ thống)
1. **Why 1:** `<Triệu chứng trực tiếp trên Production là gì?>`
2. **Why 2:** `<Cơ chế kỹ thuật nào cho phép triệu chứng đó xảy ra?>`
3. **Why 3:** `<Tại sao lớp kiểm soát ứng dụng / DB không chặn được?>`
4. **Why 4:** `<Tại sao thiết kế / môi trường không bộc lộ điều này trước Go-Live?>`
5. **Why 5 (Root Cause):** `<Nguyên nhân gốc rễ ở tầng kiến trúc, quy trình hoặc công cụ>`

## 4. Tại sao hệ thống kiểm thử của chúng ta bỏ lọt sự cố này? ("Why Did Our Tests Miss This?")
| Tầng phòng vệ | Hiện trạng trước sự cố | Lỗ hổng thực sự (Gap) | Cách lấp lỗ hổng |
| --- | --- | --- | --- |
| **Unit Test** | `<Đã có gì?>` | `<Thiếu case gì?>` | `<Test cần bổ sung>` |
| **API / Contract Test** | `<Đã có gì?>` | `<Thiếu case gì?>` | `<Test cần bổ sung>` |
| **DB / Concurrency Test** | `<Đã có gì?>` | `<Thiếu case gì?>` | `<Test cần bổ sung>` |
| **Performance / Chaos Test** | `<Đã có gì?>` | `<Thiếu case gì?>` | `<Test cần bổ sung>` |
| **Staging Parity / Config** | `<Khác Prod ở đâu?>` | `<Thiếu điều kiện gì?>` | `<Cải tiến môi trường>` |
| **Monitoring & Alerting** | `<Mất bao lâu mới phát hiện?>` | `<Thiếu alert gì?>` | `<Rule alert mới>` |

## 5. Kế hoạch hành động & Bài test xác minh bắt buộc (Action Items & Verification Guards)
| ID | Loại (Prevent / Detect / Mitigate) | Hành động kỹ thuật cụ thể | Chủ sở hữu | Hạn chót | Bài test / Tiêu chí xác minh (Verification Guard) | Trạng thái |
| --- | :---: | --- | --- | :---: | --- | :---: |
| `AI-01` | `Prevent` | `<Sửa code / DB / Contract>` | `<Tên>` | `<YYYY-MM-DD>` | `<Tên automated test chứng minh lỗi không thể tái diễn>` | `Open` |
````

---

## 2. Ví Dụ Thực Tế Đã Điền (`INC-2026-0412`: MiniShop Duplicate Order & Stock Oversell During Flash Sale Webhook Delay)

### Hồ Sơ Sự Cố `INC-2026-0412` (SEV-1 — Critical)

| Thuộc tính | Nội dung |
| --- | --- |
| **Thời gian sự cố** | `2026-04-12 20:00:05` → `2026-04-12 20:24:10 UTC+7` (**24 phút**) |
| **Incident Commander** | Lê Hoàng Nam (SRE Lead) · **QA Post-Mortem Lead:** Nguyễn Minh Anh (Senior QA) |
| **Tác động khách hàng** | **37 đơn hàng bị tạo trùng** (trừ tiền Ví ABC 2 lần), SKU `MS-FLASH-01` (quỹ 200 chiếc) bị **oversell xuống `-14` sản phẩm**. Toàn bộ 37 khách hàng đã được hoàn tiền tự động + tặng voucher bồi hoàn trong vòng 3 giờ. |

#### 1. Dòng Thời Gian & Log Tương Quan (`trace_id`)

| Thời điểm (UTC+7) | Sự kiện & Hành động | Bằng chứng / Trace |
| --- | --- | --- |
| `20:00:00` | Mở bán Flash Sale SKU `MS-FLASH-01` (200 đơn vị, lưu lượng tăng vọt 190 RPS). | Grafana `MiniShop-FlashSale` |
| `20:01:42` | Độ trễ webhook & API xác nhận từ Ví ABC tăng đột biến từ `150ms` lên **`9.2s–14.1s`**. | `wallet_abc_p99 = 13840ms` |
| `20:02:14` | Mobile App timeout sau `5s`, người dùng bấm "Thử lại" — App **tạo UUID `Idempotency-Key` mới** cho cùng giỏ hàng → 2 request chạy song song và vượt qua bước kiểm tra tồn kho. | `trace_id: trc-20260412-9f4a21c` |
| `20:07:30` | Job đối soát phát hiện cảnh báo `STOCK_NEGATIVE` (`stock = -14`) và `DUPLICATE_WALLET_CAPTURE` (37 đơn). | Alert `PD-99412` |
| `20:09:15` | SRE kích hoạt Kill-Switch `ff_wallet_abc_flash_sale = false`, chuyển toàn bộ traffic về COD/Thẻ. | Config Audit Log `#4418` |
| `20:24:10` | Hoàn tất script khóa đơn trùng, khởi tạo hoàn tiền Ví ABC và xác nhận không còn đơn oversell mới. | Reconciliation Report `#2026-0412` |

```json
{
  "timestamp": "2026-04-12T13:02:14.281Z",
  "level": "ERROR",
  "service": "minishop-order-svc",
  "trace_id": "trc-20260412-9f4a21c",
  "order_id": "ORD-882910",
  "duplicate_of_order_id": "ORD-882904",
  "user_id": "<REDACTED_USER_ID>",
  "idempotency_key_first": "idem-7a1c-first",
  "idempotency_key_retry": "idem-9b4e-regenerated",
  "sku": "MS-FLASH-01",
  "stock_before_tx": 1,
  "stock_after_tx": -1,
  "wallet_abc_latency_ms": 12410
}
```

#### 2. Phân Tích 5-Whys (Blameless — Systemic Root Cause)
1. **Why 1:** Khách hàng bị trừ tiền 2 lần và tồn kho `MS-FLASH-01` âm `-14` trong Flash Sale.
2. **Why 2:** Hai request `POST /orders` từ cùng một khách hàng (và nhiều khách hàng khác ở giây cuối) thực thi song song trên cùng hàng tồn kho `stock = 1`.
3. **Why 3:** (a) Mobile Client tái sinh `Idempotency-Key` mới khi timeout `5s`, làm vô hiệu cơ chế chống trùng đơn ở Backend; và (b) Backend kiểm tra `SELECT stock FROM products` rồi mới chạy `UPDATE products SET stock = stock - qty` dưới mức cô lập mặc định `READ COMMITTED` mà không có điều kiện `AND stock >= qty` hay `CHECK (stock >= 0)`.
4. **Why 4:** Bộ kiểm thử hiệu năng (`k6`) trước release dùng **stub Ví ABC có độ trễ cố định `150ms`**, không mô phỏng tình huống đối tác treo `10–14s` để kích hoạt nhánh retry từ client.
5. **Why 5 (Root Cause):** Thiếu chuẩn thiết kế phòng thủ đa tầng: DB thiếu `CHECK (stock >= 0)` + atomic conditional `UPDATE`, Mobile-Backend thiếu hợp đồng lưu bền vững `Idempotency-Key` theo `cart_version`, và bộ test thiếu kịch bản **Chaos Latency + High-Concurrency Oversell**.

#### 3. "Why Did Our Tests Miss This?" (Phân Tích 6 Lớp Lỗ Hổng Kiểm Thử)

| Tầng phòng vệ | Hiện trạng trước sự cố | Lỗ hổng thực sự (Why We Missed It) | Giải pháp lấp lỗ hổng |
| --- | --- | --- | --- |
| **Unit Test** | Có test hàm trừ tồn kho đơn luồng | Mock repository trả về kết quả tuần tự, không kiểm tra race condition đa luồng | Giữ Unit cho logic giá; đẩy concurrency test xuống tầng DB integration thật |
| **API / Contract Test** | Có test gửi lặp **cùng** `Idempotency-Key` | Không có contract test cho kịch bản **client timeout + retry** và kiểm tra `Idempotency-Key` giữ nguyên theo `cart_id` | Bổ sung Playwright Mobile/API contract test ép timeout `5s` và xác minh client gửi lại **đúng key cũ** |
| **DB / Concurrency Test** | Chạy các test SQL tuần tự 1 connection | Không có `CHECK (stock >= 0)` constraint và không test 20 kết nối bắn `POST /orders` đồng thời trên 1 SKU còn `stock = 5` | Thêm DB constraint `CHECK (stock >= 0)`, sửa thành `UPDATE ... WHERE stock >= $qty`, viết test 20 concurrent promises xác minh đúng 5 thành công, 15 trả `409` |
| **Performance / Chaos Test** | Chạy `k6` 150 RPS với stub cố định `150ms` | Không có kịch bản **Chaos Slow Dependency** (stub trễ `12s` cho 15% request) nên không phát hiện mismatch timeout Client (`5s`) < Server (`15s`) | Thêm profile `k6` fault-injection (`latency = 12s`) và đồng bộ timeout chain: Client `8s` > Server Gateway `6s` > Wallet Call `4s` |
| **Staging Parity** | DB Staging có ít SKU và chạy đơn worker | Chưa kích hoạt kịch bản Flash Sale nhiều user tranh mua 1 hot-SKU trên Staging | Bổ sung 1 kịch bản hot-SKU contention bắt buộc trước mỗi Flash Sale |
| **Monitoring & Alerting** | Job đối soát chạy mỗi `15 phút` | Phát hiện chậm `5 phút 16 giây` sau khi bắt đầu oversell | Bổ sung metric real-time `stock_below_zero_events` (báo ngay `< 30 giây`) và alert `wallet_abc_p95 > 3s` |

#### 4. Kế Hoạch Hành Động & Bài Test Phòng Thủ Vĩnh Viễn (Action Items)

| ID | Loại | Hành động kỹ thuật | Owner | Hạn chót | Bài test xác minh bắt buộc (Verification Guard) | Trạng thái |
| --- | :---: | --- | --- | :---: | --- | :---: |
| `AI-01` | `Prevent` | Thêm DB constraint `ALTER TABLE products ADD CONSTRAINT chk_stock_non_negative CHECK (stock >= 0)` và sửa query thành atomic `UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1` | Trần Quốc Bảo | `2026-04-15` | `tests/db/stock-concurrency.spec.js`: bắn 20 request song song mua SKU `stock = 5` → bắt buộc đúng 5 thành công, 15 nhận `409`, `stock = 0` | Completed |
| `AI-02` | `Prevent` | Mobile App cố định `Idempotency-Key = hash(user_id, cart_id, cart_version)` không tự sinh UUID mới khi bấm Retry | Đỗ Gia Huy (Mobile) | `2026-04-16` | `tests/e2e/checkout-retry-timeout.spec.ts`: stub timeout `5s` lần 1 → bấm Retry → assert header `Idempotency-Key` giống hệt lần 1 & DB chỉ có `1` order | Completed |
| `AI-03` | `Prevent` | Cân chỉnh chuỗi timeout (`Wallet 4s` < `Order API 6s` < `Client 8s`) + Circuit Breaker khi Ví ABC trễ > `3s` | Trần Quốc Bảo | `2026-04-17` | `tests/perf/k6-wallet-chaos-delay.js`: bơm trễ `12s` vào stub Ví ABC → assert API fail-fast trong `4.2s`, không tạo đơn treo | Completed |
| `AI-04` | `Detect` | Tạo Prometheus alert real-time `minishop_wallet_p95_ms > 3000` (1 phút) và `minishop_duplicate_payment_total > 0` (tức thì) | Lê Hoàng Nam | `2026-04-15` | Diễn tập alert trên Staging bằng fault-injection, xác nhận PagerDuty reo trong `< 45 giây` | Completed |
| `AI-05` | `Prevent` | Cập nhật mục Concurrency & Timeout Chain vào [Shift-Left Design & RFC Review Checklist](design-and-rfc-review-checklist.md) | Nguyễn Minh Anh | `2026-04-18` | Đã merge PR cập nhật checklist và áp dụng cho mọi RFC từ Q2 | Completed |

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| Tách rõ mục **"Why Did Our Tests Miss This?"** theo từng tầng (Unit/API/DB/Perf/Alerting) để cải tiến chiến lược test | Kết luận chung chung kiểu *"QA cần test kỹ hơn lần sau"* (câu này hoàn toàn vô tác dụng!) |
| Mọi Action Item `Prevent` đều phải gắn với một **bài test tự động (Verification Guard)** chạy trên CI | Sửa nóng bug rồi đóng sự cố mà không viết regression test → 3 tháng sau lỗi quay lại |
| Che toàn bộ PII/Token (`<REDACTED>`) trước khi dán JSON log vào tài liệu Post-Mortem | Dán nguyên log chứa số điện thoại, token ví hoặc email khách hàng lên Wiki công ty |
| Hoàn tất và chia sẻ Post-Mortem trong vòng **48 giờ** khi ký ức và dữ liệu log còn đầy đủ | Để 2 tuần sau mới viết khi mọi người đã quên chi tiết dòng thời gian |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Hình thức áp dụng | Vì sao? |
| --- | --- | --- |
| **Agile / Scrum / Kanban (Production SaaS / E-Commerce)** | **Bắt buộc cho mọi sự cố SEV-1 / SEV-2** (hoặc lỗi lọt Prod chạm tiền/dữ liệu) | Biến lỗi thực tế thành tài sản kỹ thuật giúp bộ test ngày càng sắc bén hơn. |
| **Multi-Squad / Microservices** | **Họp Post-Mortem liên Squad** (Backend + Mobile + QA + SRE) | Phần lớn sự cố nghiêm trọng (như `INC-2026-0412`) nằm ở ranh giới giữa Client, Server, DB và đối tác. |
| **Solo QA / Startup** | **Bản rút gọn 1 trang** (Timeline 5 dòng + 5-Whys + 2 Action Items + 1 Regression Test) | Startup không có nhiều nhân lực để mắc cùng một lỗi Production hai lần. |
| **Enterprise / Fintech** | **Bắt buộc lưu hồ sơ kiểm toán sự cố** + theo dõi SLA hoàn tất Action Items | Đáp ứng yêu cầu quản trị rủi ro vận hành và chứng minh cải tiến liên tục (ISO 29119). |

---

## 5. Checklist Tự Review Trước Khi Họp Post-Mortem

- [ ] Toàn bộ ngôn từ trong tài liệu đã đảm bảo **Blameless (không đổ lỗi cá nhân)**, chỉ tập trung vào lỗ hổng hệ thống, công cụ và quy trình?
- [ ] Mọi log JSON / trace đính kèm đã được **che sạch PII & Secret (`<REDACTED>`)**?
- [ ] Phần **"Why Did Our Tests Miss This?"** đã chỉ ra khoảng trống cụ thể ở từng tầng (Unit, API, DB, Perf, Alerting) thay vì nói chung chung?
- [ ] Mỗi Action Item đều có **Named Owner, Due Date** và một **Verification Test / Alert Rule** cụ thể để ngăn tái diễn?
- [ ] Các Action Item đã được tạo ticket Jira/GitHub Issue và đưa vào backlog sprint tới thay vì nằm im trên tài liệu?

---

[← Design & RFC Review Checklist](design-and-rfc-review-checklist.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: PR & Automation Review Rubric →](pr-and-automation-review-rubric.md)
