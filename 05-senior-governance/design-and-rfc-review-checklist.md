# Template: Shift-Left Design & RFC Review Checklist (Rà Soát Thiết Kế Kỹ Thuật Trước Khi Code)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 3 — Static Testing & Shift-Left Reviews) · ISO/IEC/IEEE 29119-2 (Early Defect Prevention) · ISO/IEC 25010 (Reliability, Security, Maintainability).  
> **Khi nào template này cứu bạn?** Khi Dev đã code xong 2 tuần mới bàn giao test và QA phát hiện: không có cách nào chỉnh giờ hệ thống để test coupon hết hạn lúc 00:00, DB migration khóa cứng bảng `orders` khi deploy, hay hàm trừ tồn kho dính race condition phải đập đi viết lại từ đầu. **Shift-Left Design & RFC Review Checklist** giúp Senior QA tham gia đọc **Technical Design Doc / RFC trước khi dòng code đầu tiên được viết** để chặn đứng lỗi kiến trúc ở chi phí sửa rẻ gấp 10–50 lần so với giai đoạn Staging/Production.

> [!TIP]
> **Tư duy Shift-Left của Senior QA khi review RFC:**
> Đừng chỉ hỏi *"UI có nút này chưa?"*. Hãy đặt 6 câu hỏi kỹ thuật đánh thẳng vào tử huyệt hệ thống: **Testability (có tự động hóa được không?) · Observability (lỗi có tìm ra ngay không?) · DB Migration (deploy có sập pod cũ không?) · Idempotency (retry có nhân đôi tiền không?) · Fallback (đối tác chết thì sao?) · Security/Authz (client giả mạo payload có qua không?)**.

```mermaid
sequenceDiagram
    participant Dev as "Backend / Tech Lead"
    participant QA as "Senior QA Reviewer"
    participant PO as "Product Owner"
    Dev->>QA: "Gửi RFC / Technical Design (trước Sprint)"
    QA->>QA: "Kiểm tra 6 trụ cột (Testability, Observability, DB, Idempotency, Fallback, Authz)"
    QA->>Dev: "Gửi Findings phân loại Blocker / High / Medium"
    QA->>PO: "Chốt các câu hỏi nghiệp vụ biên vào Stakeholder Q&A Log"
    Dev->>QA: "Cập nhật RFC (Expand-and-Contract, Atomic SQL, Clock Hook)"
    QA->>Dev: "Sign-off RFC (Approved) -> Bắt đầu viết code"
```

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# Shift-Left RFC / Technical Design Review — <Mã RFC & Tên Tính Năng>

| Thuộc tính | Nội dung |
| --- | --- |
| **RFC / Design Doc** | `<Link RFC-YYYY-XXX>` · Tác giả: `<Tech Lead / Dev>` |
| **Người review (Senior QA)** | `<Họ tên>` · Ngày review: `<YYYY-MM-DD>` |
| **Kết luận Review** | `✅ Approved` / `⚠️ Approved with Conditions` / `🛑 Changes Requested` |
| **Tóm tắt rủi ro lớn nhất** | `<1–2 dòng chỉ rõ rủi ro kiến trúc cần chốt trước khi code>` |

## 1. Bảng rà soát 6 trụ cột kỹ thuật (6-Pillar Technical Audit)

### Trụ cột 1: Khả năng kiểm thử (Testability Hooks)
- [ ] Có **Seed / Reset API** (chỉ bật ở `local/ci/staging`, khóa cứng ở Production) để tạo nhanh trạng thái test cô lập theo `runId`?
- [ ] Các logic phụ thuộc thời gian (hết hạn coupon, mở bán Flash Sale, TTL token) có hỗ trợ **Deterministic Clock Injection** (không hardcode `Date.now()` / `NOW()` khắp nơi)?
- [ ] Có **Feature Flag** tách bạch deploy code khỏi bật tính năng?
- [ ] Phụ thuộc dịch vụ bên thứ ba (cổng thanh toán, SMS, email) có hỗ trợ **inject stub/base URL** để test lỗi timeout/`503` mà không phụ thuộc Sandbox?

### Trụ cột 2: Khả năng quan sát & Chẩn đoán (Observability & PII Hygiene)
- [ ] Mọi request xuyên service đều truyền và ghi nhận **`X-Correlation-Id` / `trace_id`** nhất quán?
- [ ] Log xuất ở định dạng **Structured JSON** có mã lỗi nghiệp vụ rõ ràng (không chỉ `Internal Server Error`)?
- [ ] Đã kiểm soát **ZERO rò rỉ PII / Secret** (token, mật khẩu, số thẻ, số điện thoại thô phải được che `<REDACTED>`) trong log và error response?
- [ ] Đã thiết kế sẵn **metrics & alert nghiệp vụ** (ví dụ: tỷ lệ từ chối thanh toán, tồn kho âm, lệch đối soát)?

### Trụ cột 3: Tiến hóa Database không downtime (Expand-and-Contract Migration)
- [ ] Migration tuân thủ mô hình **Expand-and-Contract** (chỉ thêm cột `NULL` hoặc có default an toàn trước, **không** `DROP` / `RENAME` / ép `NOT NULL` trực tiếp khi pod cũ còn đang chạy)?
- [ ] Tạo index trên bảng lớn sử dụng cơ chế không khóa ghi (ví dụ: PostgreSQL `CREATE INDEX CONCURRENTLY`)?
- [ ] Có chiến lược **rollback code an toàn** mà không làm hỏng dữ liệu mới ghi?

### Trụ cột 4: An toàn lặp lại & Đồng thời (Idempotency & Concurrency)
- [ ] Các API tạo giao dịch/đơn hàng/khấu trừ có bắt buộc **`Idempotency-Key`** và xử lý đúng 3 trạng thái: lần đầu (`201`), lặp lại cùng payload (trả lại kết quả cũ), lặp lại khác payload (`409 Conflict`)?
- [ ] Các thao tác trừ tồn kho / hạn mức coupon / số dư ví dùng **atomic SQL / row locking / unique constraint** thay vì đọc lên app rồi mới ghi (`check-then-act` race condition)?
- [ ] Webhook / Message queue chịu được **gửi trùng (duplicate)** và **sai thứ tự (out-of-order)**?

### Trụ cột 5: Dự phòng dịch vụ bên thứ ba (Third-Party Fallback & Circuit Breaker)
- [ ] Mọi lời gọi HTTP ra ngoài đều khai báo rõ **connect timeout & read timeout** (không dùng default vô hạn)?
- [ ] Chiến lược retry có giới hạn số lần, exponential backoff + jitter và **chỉ retry các lỗi an toàn** (timeout/`502`/`503`/`504`, không retry `400`/`409`)?
- [ ] Có **Circuit Breaker** và phương án giảm tải êm ái (graceful degradation) + job đối soát bất đồng bộ khi đối tác chậm/chết?

### Trụ cột 6: Ranh giới Bảo mật & Phân quyền (Security & Authz Boundaries)
- [ ] Toàn bộ giá bán, chiết khấu, phí vận chuyển được **tính lại ở Server** (chống Mass Assignment từ client)?
- [ ] Mọi endpoint đọc/sửa/hủy tài nguyên đều kiểm tra **quyền sở hữu đối tượng (BOLA/IDOR)** theo `user_id` trong token xác thực?
- [ ] Webhook đối tác xác thực **chữ ký HMAC** + kiểm tra **cửa sổ thời gian (timestamp replay window)**?
- [ ] Các endpoint nhạy cảm (áp mã coupon, đăng nhập, tạo đơn) có **Rate Limiting** chống brute-force/scraping?

## 2. Nhật ký phát hiện & Yêu cầu chỉnh sửa thiết kế (RFC Findings Log)
| ID | Trụ cột | Mức độ | Rủi ro / Lỗ hổng thiết kế | Yêu cầu điều chỉnh RFC | Owner | Trạng thái |
| --- | --- | :---: | --- | --- | --- | :---: |
| `RFC-QA-01` | `<Trụ cột>` | `Blocker / High / Medium` | `<Mô tả ngắn tác động thực tế>` | `<Giải pháp kỹ thuật đề xuất>` | `<Dev>` | `Open / Resolved` |
```

---

## 2. Ví Dụ Thực Tế Đã Điền (RFC-2026-018: MiniShop Tiered Coupon Engine)

> *Bối cảnh:* Backend Team trình bản nháp `RFC-2026-018` thiết kế **MiniShop Tiered Coupon Engine** (mã giảm giá theo bậc: đơn >= 500k giảm 10% tối đa 100k, cộng dồn mã Freeship, giới hạn 500 lượt dùng trong khung giờ Flash Sale, đồng bộ chiết khấu sang Ví ABC). Senior QA review bản RFC **4 ngày trước Sprint Planning**.

- **Kết luận Review:** **`🛑 Changes Requested`** *(Cần sửa 1 Blocker Race Condition và 3 lỗi High trước khi bắt đầu code).*

### Nhật Ký Phát Hiện Chi Tiết Trên `RFC-2026-018`

| ID | Trụ cột | Mức độ | Rủi ro trong bản nháp RFC | Yêu cầu chỉnh sửa trước khi code | Owner | Trạng thái |
| --- | --- | :---: | --- | --- | --- | :---: |
| `RFC-QA-01` | **Idempotency & Concurrency** | **`Blocker`** | RFC viết logic app: `SELECT used_count FROM coupons` → kiểm tra `< 500` trong Node.js → `UPDATE used_count = used_count + 1`. Dưới tải 150 RPS Flash Sale sẽ vượt hạn mức 500 lượt (oversubscribe ngân sách khuyến mãi) và 1 đơn retry có thể trừ 2 lượt! | Chuyển sang câu lệnh atomic `UPDATE coupons SET used_count = used_count + 1 WHERE id = $1 AND used_count < max_uses RETURNING id` kết hợp bảng `coupon_redemptions` có `UNIQUE (coupon_id, order_id)` trong cùng transaction tạo đơn. | Trần Quốc Bảo | Resolved (v1.1) |
| `RFC-QA-02` | **Testability Hooks** | **`High`** | RFC dùng trực tiếp `new Date()` để kiểm tra cửa sổ hiệu lực `00:00–02:00` của mã Flash Sale. QA không thể test tự động các mốc biên `23:59:59`, `00:00:00`, `02:00:01` mà không đợi đúng giờ thật. | Inject `ClockProvider` vào `CouponService`; trên môi trường `ci/staging` cho phép override qua header `X-Test-Clock` (bị middleware chặn cứng ở `NODE_ENV=production`). | Nguyễn Minh Khoa | Resolved (v1.1) |
| `RFC-QA-03` | **DB Migration** | **`High`** | RFC đề xuất chạy thẳng `ALTER TABLE orders ADD COLUMN discount_amount INT NOT NULL` và sửa trực tiếp cột `total_amount`. Rolling deploy sẽ làm các pod `v2.4` cũ crash lỗi `NOT NULL constraint` khi insert đơn mới. | Áp dụng **Expand-and-Contract**: Bước 1 thêm cột `discount_amount INT DEFAULT 0` (nullable/default an toàn) + thêm `coupon_code VARCHAR(32) NULL`; Bước 2 deploy app mới ghi cả 2; Bước 3 mới backfill & siết ràng buộc ở release sau. | Phạm Tùng (DBA) | Resolved (v1.1) |
| `RFC-QA-04` | **Security & Authz** | **`High`** | Schema request `POST /orders` trong RFC nhận cả `coupon_code` lẫn `discount_amount` từ Frontend để "tiện hiển thị". Kẻ xấu có thể sửa `discount_amount = 999999` (Mass Assignment) để mua hàng giá 0 đồng. | Xóa hoàn toàn trường `discount_amount` khỏi request schema `POST /orders`; Backend chỉ nhận `coupon_code[]` và luôn tính lại tiền giảm từ bảng `coupons` + `products` ở server. | Trần Quốc Bảo | Resolved (v1.1) |
| `RFC-QA-05` | **Observability & PII** | **`Medium`** | Ví dụ log trong RFC ghi nguyên object `req.body` gồm `customer_phone`, `shipping_address` và header `Authorization`. Vi phạm chính sách bảo mật PII. | Chuẩn hóa Structured JSON Log chỉ gồm `trace_id`, `order_id`, `coupon_code`, `rejection_reason`, `latency_ms`; áp dụng log sanitizer che `<REDACTED>` cho mọi trường nhạy cảm. | Nguyễn Minh Khoa | Resolved (v1.1) |
| `RFC-QA-06` | **Third-Party Fallback** | **`Medium`** | RFC gọi đồng bộ API `POST /wallet-abc/sync-discount` ngay trong luồng áp mã mà không có timeout hay Circuit Breaker. Nếu Ví ABC chậm 10s, toàn bộ trang giỏ hàng MiniShop sẽ treo theo. | Đặt timeout cứng `2000ms` + Circuit Breaker (mở mạch nếu timeout > 15% trong 30s); tách việc đồng bộ thống kê sang async queue để không chặn người dùng áp mã. | Trần Quốc Bảo | Resolved (v1.1) |

> [!NOTE]
> **Tác động định lượng của buổi review RFC 60 phút:** Ngăn chặn trước **1 lỗi thất thoát ngân sách P0**, **1 rủi ro downtime khi deploy** và **1 lỗ hổng bảo mật Mass Assignment** — đồng thời giúp QA viết được 100% test case mốc giờ Flash Sale tự động ngay khi API lên môi trường Dev.

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| Đọc RFC và gửi nhận xét **ít nhất 24 giờ trước buổi Review Meeting** kèm giải pháp đề xuất cụ thể | Ngồi im suốt buổi họp thiết kế rồi 2 tuần sau mới mở bug *"Thiết kế này không test được"* |
| Phân loại rõ nhận xét nào là **`Blocker`** (chặn code) và nhận xét nào là **`Suggestion`** (cải thiện thêm) | Biến buổi review RFC thành tranh cãi tiểu tiết về đặt tên biến hay sở thích cá nhân |
| Phối hợp chặt với [Stakeholder Q&A Log](../01-planning-and-strategy/stakeholder-qa-log.md) khi phát hiện lỗ hổng nghiệp vụ (ví dụ: hoàn đơn 1 phần thì có hoàn lượt coupon không?) | Tự suy đoán quy tắc nghiệp vụ thay Product Owner |
| Chốt ngay **Testability Contract** (seed API, test clock, `data-testid`) trong chính tài liệu RFC | Coi testability là việc "làm sau nếu còn thời gian" |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Hình thức áp dụng | Vì sao? |
| --- | --- | --- |
| **Agile / Scrum (Epic có thay đổi DB / Payment / Tích hợp)** | **Bắt buộc trong Technical Refinement / Architecture Review** | Một giờ review RFC cứu cả sprint khỏi rework và ngăn lỗi kiến trúc lọt sang cuối sprint. |
| **Multi-Squad / Microservices** | **Bắt buộc ở cấp Cross-Squad RFC** (đặc biệt trụ cột Contract, Idempotency, Observability) | Chặn sớm lệch hợp đồng giữa các service và đảm bảo `trace_id` nối thông từ đầu tới cuối. |
| **Kanban / Startup (Solo QA)** | **Rút gọn thành 6 câu hỏi nhanh trong buổi 3 Amigos 20 phút** ngay trên Ticket/PR Draft | Không cần viết văn bản dài nhưng vẫn giữ nguyên 6 câu hỏi kỹ thuật sống còn trước khi Dev code. |
| **Waterfall / Enterprise** | **Tích hợp trực tiếp vào giai đoạn Technical Design Sign-Off (V-Model)** | Phù hợp chuẩn Static Testing của ISTQB, cung cấp bằng chứng phòng ngừa lỗi sớm. |

---

## 5. Checklist Tự Review Trước Khi Gửi Nhận Xét RFC

- [ ] Mọi nhận xét đều dựa trên **rủi ro kỹ thuật thực tế** (kèm kịch bản lỗi cụ thể) thay vì cảm tính?
- [ ] Đã rà soát đủ cả **6 trụ cột** (Testability, Observability/PII, Expand-and-Contract DB, Idempotency/Concurrency, Third-Party Fallback, Security/Authz)?
- [ ] Đã đánh dấu rõ đâu là **`Blocker`** bắt buộc phải sửa trước khi code và đâu là khuyến nghị ưu tiên thấp hơn?
- [ ] Những câu hỏi thuộc thẩm quyền nghiệp vụ (PO/Partner) đã được chuyển sang [Stakeholder Q&A Log](../01-planning-and-strategy/stakeholder-qa-log.md) để chốt bằng văn bản?
- [ ] Văn phong góp ý mang tính **hợp tác kỹ thuật (collaborative)**, hướng tới giải pháp chung cùng Dev?

---

[← Quality Metrics Framework](quality-metrics-framework.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: Incident Post-Mortem Template →](incident-post-mortem-template.md)
