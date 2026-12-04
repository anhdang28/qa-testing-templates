# Template: Test Scenario (Kịch Bản Kiểm Thử & Exploratory Charter)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 1.4 — Test Analysis: *Test Conditions & High-Level Test Cases*, Chương 4.4 — Exploratory Testing).  
> **Khi nào template này cứu bạn?** Bạn từng mất 2 ngày viết 80 Test Case chi tiết, rồi đến buổi review PO bảo *"luồng này đổi rồi em ơi"* chưa? **Test Scenario** giúp bạn phác nhanh bức tranh **"Cần kiểm thử cái gì?" (WHAT)** trong 15 phút để PO và Dev duyệt độ phủ trước — đỡ tốn công viết lại và lộ ngay các nhánh rủi ro bị sót.

> [!NOTE]
> **Phân biệt nhanh Scenario vs Test Case vs Checklist:**
> - **Test Scenario (WHAT):** 1 dòng mô tả tình huống/mục tiêu nghiệp vụ (*"Khách retry checkout khi mạng chập chờn không tạo trùng đơn"*). 1 Scenario thường nở thành 3–8 Test Cases.
> - **[Test Case](test-case.md) (HOW):** Đủ dữ liệu cụ thể, từng bước thực hiện, Expected Result đo được & Oracle độc lập để bất kỳ ai cũng chạy lại giống hệt nhau.
> - **[Test Checklist](test-checklist.md) (QUICK VERIFY):** Danh mục kiểm nhanh dạng Tick (`Pass/Fail/N/A`), tốc độ cao cho Regression/Release hoặc QA đã rành nghiệp vụ.

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

### 1.1 Bảng Test Scenario (High-Level)

```markdown
# Test Scenarios — <Tên Feature / Module>

| Thuộc tính | Nội dung |
| --- | --- |
| Requirement / Epic | <Link PRD / Jira Epic> |
| Người thiết kế | <QA Name> |
| Người review (3 Amigos) | <PO / Dev Lead> |

| Scenario ID | Req ID | Nhóm / Module | Mô tả kịch bản (WHAT to verify) | Loại test | Kỹ thuật ISTQB dự kiến | Mức rủi ro | Tầng test đề xuất | Trạng thái |
| --- | --- | --- | --- | --- | --- | :---: | --- | :---: |
| TS-01 | REQ-01 | <Checkout> | <Xác minh luồng happy path...> | Functional (Positive) | Equivalence Partitioning | P0 | API + UI | Approved |
| TS-02 | REQ-02 | <Checkout> | <Xác minh hành vi retry...> | Reliability / Negative | Decision Table | P0 | API + DB | Approved |
```

### 1.2 Mẫu Exploratory Testing Charter (Session-Based — ISTQB 4.4.2)

```markdown
# Exploratory Charter — <Mã Charter>

- **Explore (Khám phá đối tượng):** <Tính năng / Màn hình / Endpoint>
- **With (Bằng công cụ / kỹ thuật / dữ liệu):** <DevTools, Slow 3G, 2 tab song song, input đặc biệt...>
- **To discover (Để phát hiện rủi ro):** <Race condition, lỗi state khi F5, lỗi UX hoặc rò rỉ dữ liệu>
- **Timebox:** <30 – 60 phút> · **Tester:** <Tên QA> · **Build/Env:** <Staging / Commit>
- **Ghi chú phát hiện (Notes / Bugs / Questions):**
  1. <Phát hiện 1 — Bug / Open Question / Đề xuất thêm vào Regression>
```

---

## 2. Ví Dụ Thực Tế Đã Điền (MiniShop Checkout & Thanh Toán Ví ABC)

### 2.1 Test Scenarios — Epic Checkout v2.4

| Scenario ID | Req ID | Module | Mô tả kịch bản (WHAT to verify) | Loại test | Kỹ thuật ISTQB | Ưu tiên | Tầng test | Trạng thái |
| --- | --- | --- | --- | --- | --- | :---: | --- | :---: |
| `TS-CHK-01` | `REQ-101` | Checkout | Xác minh buyer đặt đơn nhiều sản phẩm hợp lệ tính đúng tổng tiền, tạo đúng 1 đơn và giảm tồn kho tương ứng | Functional (Positive) | EP / BVA | **P0** | API + UI + DB | Approved |
| `TS-CHK-02` | `REQ-102` | Idempotency | Xác minh retry `POST /orders` (do timeout hoặc double-click) với cùng key + payload không tạo đơn thứ hai và không trừ kho lần hai | Reliability | Decision Table | **P0** | API + UI + DB | Approved |
| `TS-CHK-03` | `REQ-102` | Idempotency | Xác minh dùng lại `Idempotency-Key` cũ nhưng đổi nội dung giỏ hàng bị từ chối xung đột (`409`) và giữ nguyên đơn cũ | Negative | Decision Table | **P0** | API | Approved |
| `TS-CHK-04` | `REQ-103` | Inventory | Xác minh hai buyer đồng thời mua hết số tồn kho cuối cùng không gây âm kho hoặc oversell | Concurrency | BVA / Concurrency | **P0** | API + DB | Approved |
| `TS-CHK-05` | `REQ-104` | Security | Xác minh buyer không thể đọc/hủy đơn của buyer khác (BOLA) và không thể ghi đè giá/trạng thái trong payload (Mass Assignment) | Security (OWASP API1/3) | Error Guessing | **P0** | API | Approved |
| `TS-CHK-06` | `REQ-105` | Webhook | Xác minh MiniShop chặn webhook sai chữ ký HMAC / quá hạn timestamp (`>300s`) / sai số tiền và chỉ ghi nhận 1 payment ledger khi ví gửi lặp event | Integration / Security | State Transition | **P0** | API + DB | Approved |
| `TS-CHK-07` | `REQ-106` | Resilience | Xác minh giao diện hiển thị thông báo lỗi rõ ràng, không treo trang và không lưu token lỗi khi backend trả `503` | Negative / UX | Error Guessing | **P1** | UI Mock | Approved |

### 2.2 Exploratory Charter mẫu (30 phút)
- **Explore:** Luồng giỏ hàng và nút Đặt hàng trên MiniShop Web UI (`http://staging.../checkout`).
- **With:** 2 tab Chrome đăng nhập cùng user `U-101`, DevTools throttling **Slow 3G**, phím `Tab/Enter`, thao tác `F5/Back` giữa lúc request đang pending.
- **To discover:** Trùng `intentKey` khi sửa giỏ ở tab 2, mất giỏ sau reload, nút Đặt hàng bị vô hiệu hóa vĩnh viễn khi gặp lỗi mạng.
- **Timebox:** 30 phút · **Kết quả:** Phát hiện 1 lỗi UX (nút "Đặt hàng" không hiện trạng thái loading khi mạng Slow 3G → khách dễ bấm 3–4 lần) → mở ticket `BUG-2412 (Medium / P2)`.

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| **Gửi bảng Test Scenario cho PO & Dev duyệt ngay trong Sprint Planning / Refinement** (mất 10 phút review nhưng chặn thiếu sót lớn) | Cắm đầu viết 150 Test Case chi tiết rồi mới gửi → PO bảo *"yêu cầu đổi rồi"* |
| Đặt tên Scenario theo góc nhìn **hành vi & kết quả kinh doanh** (*"Xác minh retry không trừ kho lần hai"*) | Đặt tên mơ hồ kiểu *"Test chức năng thanh toán"* hay *"Test API orders"* |
| Kết hợp đủ 4 nhóm: **Positive, Negative, Boundary/Concurrency và Security/Integration** | Chỉ liệt kê luồng Happy Path theo đúng thứ tự màn hình Figma |
| Dùng **Exploratory Charter có Timebox** cho các vùng tương tác phức tạp thay vì cố viết kịch bản cứng | Test mò không mục tiêu, không ghi chép rồi nói *"em click qua thấy ổn"* |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Mức độ phù hợp | Vì sao? |
| --- | --- | --- |
| **Agile / Scrum (Mọi quy mô)** | **Rất phù hợp (Lựa chọn #1 cho đầu Sprint)** | Nhẹ, nhanh, dễ review trong buổi 3 Amigos; với Story đơn giản, **Test Scenario + Checklist** có thể thay thế hoàn toàn Test Case dài dòng. |
| **Kanban / Startup tốc độ cao** | **Rất phù hợp** | Viết 5–10 dòng Scenario ngay trên Jira/Linear ticket giúp bảo phủ rủi ro mà không làm chậm tốc độ release. |
| **Waterfall / Enterprise / Regulated** | **Bước trung gian bắt buộc trước Test Case** | Dùng làm đầu ra của giai đoạn **Test Analysis** để tạo Traceability Matrix `Requirement → Scenario → Test Case`. |

---

## 5. Checklist Tự Review Test Scenario

- [ ] Mọi Requirement / Acceptance Criteria trong PRD đều đã được map ít nhất 1 Scenario (có `Req ID`)?
- [ ] Có bao phủ cả luồng tiêu cực (Negative), biên (Boundary), bảo mật (Auth/BOLA) và phục hồi lỗi (Timeout/Retry)?
- [ ] Mỗi Scenario có gắn rõ **Ưu tiên (P0/P1/P2)** và **Tầng test đề xuất** (Unit/API/UI/DB)?
- [ ] PO và Dev Lead đã lướt qua và xác nhận không thiếu luồng nghiệp vụ quan trọng?

---

[← Stakeholder Q&A Log](../01-planning-and-strategy/stakeholder-qa-log.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: Test Case →](test-case.md)
