# Template: Stakeholder Q&A Log (Bảng Làm Rõ Yêu Cầu Giữa QA & Stakeholder)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 3 — Static Testing / Early Review & Chương 4 — Test Basis Analysis).  
> **Khi nào template này cứu bạn?** Khi bạn log một bug rất tâm huyết, rồi nhận lại câu quen thuộc: *"Cái này là feature, không phải bug — hôm trước anh với PO thống nhất miệng thế rồi!"*. **Stakeholder Q&A Log** kéo những điểm mơ hồ ra ánh sáng ngay từ buổi Refinement, buộc PO, Dev và đối tác chốt quyết định bằng văn bản **trước khi viết một dòng code nào**.

> [!TIP]
> **Tư duy QA Middle / Senior (Shift-Left):** Một câu hỏi sắc bén đặt ra ở buổi Refinement giúp ngăn chặn bug tốn 3 ngày sửa code + re-test sau này. **Không bao giờ âm thầm tự đoán expected result rồi báo bug theo giả định cá nhân.**

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# Stakeholder Q&A Log — <Tên Feature / Epic / Release>

| Thuộc tính | Nội dung |
| --- | --- |
| Epic / PRD / Spec | <Link PRD vX.Y / Figma / OpenAPI> |
| QA phụ trách | <Tên QA> |
| Stakeholder liên quan | <PO / BA / Tech Lead / Partner> |
| Cập nhật lần cuối | <YYYY-MM-DD> |

## Bảng theo dõi câu hỏi (Q&A Tracker)

| ID | Hạng mục / Spec Ref | Câu hỏi & Bối cảnh (Nêu rõ phương án đề xuất) | Rủi ro nếu không chốt | Người trả lời | Trạng thái | Quyết định chốt (Answer) | Ngày chốt & Ảnh hưởng |
| --- | --- | --- | --- | --- | :---: | --- | --- |
| QA-01 | <Section 3.2> | <Mô tả tình huống mơ hồ + Phương án A vs B> | <High/Med/Low + tác động> | <@PO / @Dev> | `Open` / `Clarified` / `Assumed` | <Câu trả lời chính thức> | <YYYY-MM-DD · Update PRD/TC> |

## Quy ước trạng thái
- **`Open (Blocking)`:** Chưa thể chốt expected result / chặn việc triển khai hoặc sign-off.
- **`Assumed (Pending Confirm)`:** QA tạm đề xuất phương án hợp lý để không nghẽn tiến độ, ghi rõ deadline nếu Stakeholder không phản hồi sẽ coi là đồng thuận.
- **`Clarified`:** Đã có câu trả lời rõ ràng và đã cập nhật ngược lại vào Spec/PRD hoặc Test Case.
- **`Deferred`:** Hoãn sang release sau (chuyển vào mục `Out-of-Scope` của Test Plan).
```

---

## 2. Ví Dụ Thực Tế Đã Điền (MiniShop ↔ Ví Điện Tử ABC)

| ID | Hạng mục / Spec Ref | Câu hỏi & Phương án đề xuất | Rủi ro nếu không chốt | Người trả lời | Trạng thái | Quyết định chốt (Answer) | Ngày chốt & Ảnh hưởng |
| --- | --- | --- | --- | --- | :---: | --- | --- |
| `QA-01` | `POST /orders` · PRD §2.1 | Khi khách double-click nút **Thanh toán**, frontend gửi **cùng `Idempotency-Key`** hay sinh key mới mỗi lần bấm? Nếu sinh key mới, cùng 1 `cartId` có được tạo 2 đơn độc lập không? | **High (P0)** — Nguy cơ tạo 2 đơn & trừ kho 2 lần | `@PO-Minh` & `@FE-Lead` | `Clarified` | FE giữ cùng `intentKey` cho cùng giỏ hàng; chỉ sinh key mới khi khách sửa giỏ hoặc bấm "Bắt đầu đơn mới". BE trả `200/201` cùng `orderId` nếu trùng key + payload. | `2026-12-01` · Cập nhật `ORD-IDEM-01`, `UI-02` |
| `QA-02` | `POST /orders` · OpenAPI v1.1 | Gửi **cùng `Idempotency-Key` nhưng khác payload** (ví dụ đổi `quantity` từ `1` sang `2`) hoặc đảo thứ tự phần tử trong mảng `items`: API trả `409 Conflict` hay bỏ qua? | **High (P0)** — Lệch expected giữa FE/BE/QA | `@BE-Lead` | `Clarified` | Khác payload trả `409 idempotency_conflict`, không thay đổi đơn cũ. Đảo thứ tự mảng hiện coi là khác payload (chưa canonicalize ở v1). | `2026-12-01` · Cập nhật `ORD-IDEM-02` |
| `QA-03` | `GET /orders/{id}` · Security | Khi buyer `U-102` cố đọc hoặc hủy đơn của `U-101` (BOLA), hệ thống chọn trả **`404 Not Found`** (ẩn sự tồn tại của ID) hay **`403 Forbidden`**? | **High (P0)** — Lộ thông tin ID đơn hàng & sai assertion test | `@BE-Lead` & `@SecOps` | `Clarified` | Chọn **`404 not_found`** để tránh resource enumeration. | `2026-12-02` · Cập nhật `AUTH-BOLA-01/02` |
| `QA-04` | `POST /webhooks/wallet-abc` · State Machine | Nếu khách bấm **Hủy đơn** (`CANCELLED`) thành công, nhưng 5 giây sau ví ABC gửi webhook `PAID` hợp lệ (do khách đã duyệt tiền trước đó): hệ thống giữ `CANCELLED` và kích hoạt **hoàn tiền (refund)** hay đổi đơn sang `PAID`? | **Critical (P0)** — Mất tiền khách hoặc giao đơn đã hủy | `@PO-Minh` & `@Partner-ABC` | `Open (Blocking)` | *Chờ PO & đối tác ví ABC chốt trước 2026-12-06.* QA tạm đánh dấu case `PAY-RACE-01` là `BLOCKED`. | Chưa chốt · Chặn sign-off Release v2.4 |
| `QA-05` | `GET /products` · Caching | Admin vừa `PATCH` giá áo đỏ `120.000 → 130.000 VND`. Nếu catalog có cache TTL 60s, khách đặt đơn ở giây thứ 30 sẽ tính theo giá nào (`120.000` hay `130.000`)? | **Medium (P1)** — Tranh chấp giá hiển thị vs giá thanh toán | `@PO-Minh` | `Assumed` | Đề xuất: Checkout luôn lấy giá realtime từ DB (`130.000`) và hiện cảnh báo nếu giá khác lúc thêm giỏ. *(Xác nhận trước 17:00 ngày 2026-12-05).* | Đang chờ xác nhận |

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| **Đặt câu hỏi kèm phương án đề xuất (Option A vs Option B)** và nêu rõ rủi ro kinh doanh để PO quyết định nhanh | Hỏi chung chung kiểu *"Chỗ này xử lý sao anh?"* hoặc chỉ chê *"Spec thiếu quá"* |
| **Lưu dấu vết tập trung** (Confluence / Jira comment / Sheet gắn link vào Epic) để mọi thành viên cùng thấy 1 nguồn sự thật | Hỏi miệng ngoài hành lang hoặc chat riêng Slack rồi sau này không ai nhớ ai đã chốt gì |
| Đánh dấu rõ **Open (Blocking)** với các câu hỏi ảnh hưởng P0 và đưa vào mục rủi ro của Daily Report / Test Plan | Tự suy đoán expected result theo ý mình rồi đến ngày cuối sprint mới cãi nhau *"It's a feature, not a bug"* |
| Sau khi câu hỏi `Clarified`, yêu cầu **cập nhật ngược vào PRD/Spec** (hoặc đính link quyết định) | Chốt xong để nguyên trên chat khiến Dev mới hoặc QA khác đọc Spec cũ vẫn làm sai |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Cách áp dụng hiệu quả | Vì sao? |
| --- | --- | --- |
| **Agile / Scrum (mọi quy mô)** | **Cực kỳ nên dùng** (ngay trong Backlog Refinement / 3 Amigos) | User Story thường viết ngắn gọn, dễ thiếu negative/edge case; Q&A Log giúp phát hiện defect ngay từ tầng requirement (rẻ nhất). |
| **Dự án Outsourcing / Làm với khách hàng nước ngoài** | **Bắt buộc (Q&A Sheet chính thức có SLA phản hồi)** | Chênh lệch múi giờ & ranh giới hợp đồng khiến việc ghi nhận câu hỏi + ngày chốt là bằng chứng bảo vệ tiến độ cực quan trọng. |
| **Tích hợp đối tác thứ 3 (Payment, Logistics, Bank)** | **Bắt buộc** | Rất nhiều edge case (timeout, webhook retry, clock skew, refund) không bao giờ có đủ trong tài liệu API ban đầu của đối tác. |
| **Solo QA trên tính năng nhỏ** | **Rút gọn thành bình luận đánh số ngay trên Jira Ticket** | Không cần lập file Excel riêng; chỉ cần comment có cấu trúc `Q1 / Q2` tag `@PO` ngay dưới ticket để lưu lịch sử. |

---

## 5. Checklist Tự Review Trước Khi Gửi Câu Hỏi Cho Stakeholder

- [ ] Mình đã đọc kỹ toàn bộ PRD, Figma, API spec và hệ thống hiện tại trước khi hỏi chưa?
- [ ] Mỗi câu hỏi đã chỉ rõ vị trí tài liệu tham chiếu (`Section / Screen / Endpoint`) và **đề xuất phương án A/B** chưa?
- [ ] Đã phân loại rõ mức độ rủi ro (`Blocking` vs `Non-blocking`) và tag đúng người có thẩm quyền quyết định?
- [ ] Các câu trả lời đã chốt có được đồng bộ vào Test Scenarios / Test Cases tương ứng chưa?

---

[← Test Plan](test-plan.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: Test Scenario →](../02-test-design/test-scenario.md)
