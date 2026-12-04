# Template: Test Checklist (Danh Mục Kiểm Nhanh Theo Rủi Ro)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 4.4.3 — Checklist-Based Testing).  
> **Khi nào template này cứu bạn?** Chỉ còn 90 phút nữa là đóng gói bản release nóng, không kịp chạy hết 200 test case dài lê thê nhưng bạn tuyệt đối không được để lọt lỗi chết người (lộ token, BOLA, quên bật Feature Flag, hỏng responsive mobile). **Test Checklist** giống danh sách kiểm tra trước giờ cất cánh của phi công — ngắn, sắc và bám sát những bài học xương máu của sản phẩm.

> [!TIP]
> Theo **ISTQB CTFL v4.0.1**, Checklist-based testing hoạt động hiệu quả nhất khi các mục được **xây dựng từ kinh nghiệm, lịch sử bug cũ và rủi ro thực tế** — đồng thời phải được **cập nhật định kỳ** (thêm các lỗi mới từng lọt production, bỏ các mục đã lỗi thời hoặc đã có automation gate bảo vệ vững chắc).

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# Test Checklist — <Tên Release / Tính Năng / Đợt Kiểm Tra>

| Thuộc tính | Nội dung |
| --- | --- |
| Build / Version | `<vX.Y.Z · Commit SHA>` |
| Môi trường | `<Staging / Pre-prod>` · `<Chrome 13x / Safari iOS 18>` |
| Người thực hiện | `<Tên QA>` · Ngày: `<YYYY-MM-DD>` |

## Quy ước trạng thái
- `[x]` **PASS** · `[!]` **FAIL (kèm Bug ID)** · `[-]` **N/A (ghi lý do)** · `[?]` **BLOCKED**

| ID | Nhóm | Hạng mục cần kiểm tra (Verification Item) | Ưu tiên | Trạng thái | Ghi chú / Bug ID / Evidence |
| --- | --- | --- | :---: | :---: | --- |
| CL-01 | <Auth & Security> | <Không token / token hết hạn trả 401, không rò dữ liệu> | P0 | `PASS` | <Run ID / Link> |
| CL-02 | <Core Flow> | <...> | P0 | `FAIL` | <BUG-102> |
```

---

## 2. Ví Dụ Thực Tế Đã Điền (Release Readiness Checklist — MiniShop v2.4)

### 2.1 Checklist Kiểm Nhanh Trước Release (Functional + Security + Data + Ops)

| ID | Nhóm | Hạng mục kiểm tra | Ưu tiên | Trạng thái | Ghi chú / Bằng chứng |
| --- | --- | --- | :---: | :---: | --- |
| `CL-01` | **Auth & Access** | Login sai mật khẩu trả `401`, không phát token; logout thu hồi token ngay lập tức | P0 | `PASS` | CI Playwright `AUTH-LIFE-01`, `AUTH-LOGOUT-01` |
| `CL-02` | **Security (BOLA/RBAC)** | User `U-102` không đọc/hủy được đơn `U-101` (`404`); Buyer không gọi được `POST /products` (`403`) | P0 | `PASS` | CI Playwright `AUTH-BOLA-01/02`, `CAT-AUTH-01` |
| `CL-03` | **Security (Tampering)** | Gửi đè `totalAmount: 1`, `status: "PAID"` trong body `POST /orders` vẫn bị server bỏ qua và tính theo catalog | P0 | `PASS` | CI Playwright `ORD-SEC-01` |
| `CL-04` | **Checkout & Idempotency** | Double-click / retry cùng `Idempotency-Key` tạo đúng 1 đơn, trừ kho 1 lần; khác payload trả `409` | P0 | `PASS` | Playwright `ORD-IDEM-01/02` + Newman `17/17` |
| `CL-05` | **Webhook & Payment** | Chặn chữ ký HMAC sai, timestamp lệch `>300s`, sai amount (`409`); webhook lặp ghi đúng 1 ledger row | P0 | `PASS` | Staging sandbox run `#20261204-A` |
| `CL-06` | **Database & Migration** | Migration `002_add_order_source.sql` chạy trên bản sao Staging giữ nguyên đơn cũ, 0 mismatch đối soát `orders ↔ order_items ↔ payments` | P0 | `PASS` | SQL reconciliation query = `0 rows` |
| `CL-07` | **Cross-Browser / Responsive** | Luồng mua hàng hiển thị đúng, không vỡ nút Checkout trên Chrome Desktop, Safari iOS (375px), Android Chrome | P1 | `PASS` | Manual test trên iPhone 15 / Pixel 8 |
| `CL-08` | **Observability & Hygiene** | Log server & CI artifacts **không** in `Authorization: Bearer ...`, mật khẩu hoặc PII khách hàng; dữ liệu test trên Staging đã cleanup | P0 | `PASS` | Kiểm tra log staging & artifact CI |
| `CL-09` | **Rollback & Feature Flag** | Đã xác nhận bật/tắt Feature Flag `wallet_abc_enabled` tắt được cổng ví mà không ảnh hưởng thanh toán COD | P0 | `BLOCKED` | Chờ DevOps cấp quyền toggle flag trên Staging (`OPS-88`) |

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| Viết mỗi dòng Checklist **có tiêu chí đạt rõ ràng** (*"Logout thu hồi token → gọi API trả 401"*) | Viết quá chung chung kiểu *"Check login"*, *"Check payment"* khiến 2 QA hiểu theo 2 cách khác nhau |
| Biến **mọi bug nghiêm trọng từng lọt production** thành 1 dòng mới trong Release Checklist (Retrospective loop) | Dùng đi dùng lại 1 file Checklist từ 2 năm trước không bao giờ cập nhật |
| Kết hợp cột **Evidence / Link Automation Run** để biết mục nào do CI kiểm, mục nào QA chạy tay | Tick `PASS` hàng loạt cho đủ thủ tục mà không lưu bằng chứng |
| Giữ Checklist ngắn gọn trong 15–30 mục trọng yếu nhất (dễ quét trong 1–2 giờ trước release) | Phình Checklist thành 400 dòng không phân biệt P0/P2 khiến QA bị "mù chữ" khi tick |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Mức độ phù hợp | Vì sao? |
| --- | --- | --- |
| **Startup / Solo QA / Rapid Prototyping** | **Cực kỳ phù hợp (Công cụ chính hằng ngày)** | Thay vì mất 2 ngày viết 100 Test Case cho UI đổi mỗi tuần, 1 Checklist 25 mục giúp QA kiểm đủ rủi ro chỉ trong vài giờ. |
| **Agile / Scrum / Kanban (Release mỗi ngày / mỗi tuần)** | **Rất phù hợp cho Smoke, Regression & Pre-Release Gate** | Nhẹ, dễ dùng lặp lại trước mỗi đợt deploy, dễ kết hợp với kết quả CI automation. |
| **QA mới vào dự án (Junior / Onboard) hoặc Outsourcing cần bàn giao** | **KHÔNG nên dùng độc lập cho luồng nghiệp vụ phức tạp** | Checklist không mô tả chi tiết từng bước và dữ liệu đầu vào; người mới thiếu bối cảnh rất dễ hiểu sai hoặc bỏ sót điều kiện → cần kết hợp [Test Case](test-case.md). |
| **Dự án chịu kiểm toán chặt (Y tế, Hàng không, Core Banking)** | **Chỉ dùng bổ trợ (Release Gate), không thay thế Test Case** | Kiểm toán đòi hỏi bằng chứng chi tiết bước-theo-bước và traceability chặt hơn mức Checklist. |

---

## 5. Checklist Tự Review Checklist

- [ ] Mỗi mục trong checklist đều gắn mức ưu tiên (`P0/P1/P2`) và có tiêu chí PASS rõ ràng?
- [ ] Có tách biệt giữa mục đã có **CI Automation bảo vệ** và mục cần **Manual kiểm tra**?
- [ ] Đã bổ sung các bài học từ lỗi production gần đây chưa?
- [ ] Các mục `FAIL` / `BLOCKED` đã gắn Bug ID hoặc Ticket ID tương ứng?

---

[← Test Case](test-case.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: Bug Report →](../03-defect-and-execution/bug-report.md)
