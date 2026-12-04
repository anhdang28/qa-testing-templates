# Template: Bug Report (Báo Cáo Lỗi Chuẩn ISTQB)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 5.5 — Defect Management) · ISO/IEC/IEEE 29119-3 (Incident Report).  
> **Khi nào template này cứu bạn?** Khi Dev đóng ticket của bạn với dòng chữ *"Works on my machine"* vì báo cáo thiếu bước, thiếu dữ liệu hoặc thiếu Request ID. Một **Bug Report chuẩn Senior QA** nói chuyện bằng bằng chứng sắc nét (cURL, DB query, timestamp, trace đã che secret) để Dev đọc xong là tái hiện được ngay trong 1 phút.

> [!IMPORTANT]
> **Nguyên tắc vàng của QA Middle / Senior khi viết Bug Report:**
> 1. **Phân tách rõ Quan sát thực tế (Observation) và Giả thuyết nguyên nhân (Hypothesis):** *"Response trả 2 orderId khác nhau và stock giảm từ 2 về -2"* là quan sát; *"Có thể service chưa kiểm idempotency trước bước trừ kho"* là giả thuyết — luôn ghi rõ nhãn gợi ý.
> 2. **Phân biệt Severity (Mức độ hư hại kỹ thuật/nghiệp vụ) và Priority (Mức độ gấp cần sửa):** Lỗi sai chính tả logo trang chủ có Severity `Low` nhưng Priority `High` trước ngày ra mắt truyền thông; lỗi crash màn hình admin hiếm dùng có Severity `High` nhưng Priority `Medium`.

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# [<Module/Component>] <Tóm tắt ngắn gọn: Làm gì + Ở đâu + Hậu quả gì>

| Thuộc tính | Nội dung |
| --- | --- |
| **Bug ID / Linked Case** | `BUG-XXXX` · Ref: `<TC-ID / REQ-ID>` |
| **Severity / Priority** | `Critical (Sev1) / High (Sev2) / Medium (Sev3) / Low (Sev4)` · `P0 / P1 / P2 / P3` |
| **Environment / Build** | `<Staging / Pre-prod>` · Build/Commit `<SHA>` · `<Browser/OS/Device>` |
| **Time & Timezone** | `<YYYY-MM-DD HH:mm:ss (+07:00 / UTC)>` |
| **Reproducibility** | `<Always (3/3) / Intermittent (2/5 — phụ thuộc timing)>` |
| **Expected Source** | `<Link PRD §... / OpenAPI Spec / Q&A-ID>` |

## 1. Điều kiện tiên quyết (Preconditions)
- Tài khoản test (đã ẩn PII/mật khẩu), trạng thái dữ liệu trước thao tác, baseline tồn kho/số dư.

## 2. Các bước tái hiện (Steps to Reproduce)
1. <Bước 1 với dữ liệu cụ thể>
2. <Bước 2...>
3. <Bước 3...>

## 3. So sánh Expected vs Actual
| Tiêu chí quan sát | Expected (Theo hợp đồng) | Actual (Thực tế quan sát) |
| --- | --- | --- |
| HTTP Status / UI | <...> | <...> |
| Dữ liệu / Side effect (DB/Stock/Ledger) | <...> | <...> |

## 4. Bằng chứng (Evidence — Đã che Token/Secret/PII)
- **Request / Correlation ID:** `<req-id>`
- **cURL / Request & Response đã mask `<REDACTED>`:**
  ```bash
  curl -X POST ...
  ```
- **DB Read-Only Query / Screenshot / Playwright Trace / HAR:** `<Đính link>`

## 5. Tác động kinh doanh & Workaround (Impact)
- Ảnh hưởng nhóm người dùng nào, thiệt hại tài chính/vận hành ra sao, có giải pháp tạm thời không.

## 6. Ghi chú điều tra thêm (Optional — Hypothesis for Dev)
- *Gợi ý (không khẳng định thay Dev):* <Dấu hiệu nghi ngờ từ log/network/order of checks>
```

---

## 2. Ví Dụ Thực Tế Đã Điền (MiniShop — Lỗi Retry Tạo Trùng Đơn & Âm Kho)

> *Ví dụ mô phỏng chuẩn mực cho một P0 Defect trên API Checkout.*

### `[Checkout API] Retry POST /orders cùng Idempotency-Key sau timeout tạo 2 đơn hàng và trừ tồn kho 2 lần`

| Thuộc tính | Nội dung |
| --- | --- |
| **Bug ID / Linked Case** | `BUG-2408` · Ref: `ORD-IDEM-01` / `REQ-102` |
| **Severity / Priority** | **Critical (Sev1)** · **P0 (Release Blocker)** |
| **Environment / Build** | Staging QA (`https://staging.minishop.test`) · Commit `a4c91f2` |
| **Time & Timezone** | `2026-12-03 14:22:10 (+07:00)` |
| **Reproducibility** | Always (`3/3` lần chạy lại đều tái hiện) |
| **Expected Source** | `MiniShop OpenAPI v1.1 §POST /orders` + `Q&A-01 (2026-12-01)` |

#### 1. Preconditions
- Tài khoản buyer test `U-101` (`buyer@example.test`) đã đăng nhập.
- `SKU-RED` có giá `120.000 VND`, tồn kho ban đầu `availableQty = 2`.
- Giỏ hàng `cart-8812` chứa `2` áo `SKU-RED`.

#### 2. Steps to Reproduce
1. Gửi `POST /orders` lần 1 với header `Idempotency-Key: qa-bug-2408-k1` và body `{ "cartId": "cart-8812" }`.
2. Nhận response `201 Created` (ghi nhận `orderId = O-9001`).
3. Gửi lại **y hệt** request bước 1 với cùng `Idempotency-Key: qa-bug-2408-k1` và cùng body.
4. Kiểm tra `GET /inventory/SKU-RED` và truy vấn bảng `orders` theo `cart_id = 'cart-8812'`.

#### 3. Expected vs Actual

| Tiêu chí | Expected (Theo Spec v1.1) | Actual (Quan sát thực tế) |
| --- | --- | --- |
| Response lần 2 | `200`/`201`, trả **cùng `orderId = O-9001`** | `201 Created`, sinh mới **`orderId = O-9002`** |
| Số đơn hàng của `cart-8812` | `1` đơn hàng | **`2` đơn hàng** (`O-9001`, `O-9002`) |
| Tồn kho `SKU-RED` sau lần 2 | `0` (giảm 1 lần từ `2 → 0`) | **`-2`** (trừ kho 2 lần, vi phạm bất biến tồn kho không âm) |

#### 4. Evidence (Đã che Secret)
- **Request IDs:** Lần 1 `x-req-id: 91a0-f1` · Lần 2 `x-req-id: 91a0-f9`.
- **cURL tái hiện:**
  ```bash
  curl -i -X POST https://staging.minishop.test/orders \
    -H "Authorization: Bearer <REDACTED>" \
    -H "Idempotency-Key: qa-bug-2408-k1" \
    -H "Content-Type: application/json" \
    -d '{"cartId":"cart-8812"}'
  ```
- **DB Read-only output:** `SELECT id, total_vnd, status FROM orders WHERE cart_id = 'cart-8812';` trả về 2 dòng (`O-9001`, `O-9002`), mỗi dòng `240000 VND`.
- **Playwright Trace:** Đính kèm `trace-ord-idem-01.zip` (đã kiểm tra không chứa token production).

#### 5. Impact & Gợi ý điều tra
- **Impact:** Khách hàng bấm thanh toán 2 lần khi mạng chậm sẽ bị tạo 2 đơn, lệch tồn kho âm và có nguy cơ bị thu tiền 2 lần qua ví ABC. Không có workaround an toàn → **Block Release v2.4**.
- **Gợi ý cho Dev *(Hypothesis)*:** Quan sát thấy header `Idempotency-Key` ở request 2 vẫn được gửi đúng, nhưng server bỏ qua lookup key (có thể do lỗi phân biệt hoa/thường tên header hoặc thiếu `UNIQUE(customer_id, idempotency_key)` trong DB).

---

## 3. Ma Trận Tham Khảo Severity vs Priority

| Mức độ | Severity (Tác động kỹ thuật / nghiệp vụ) | Priority (Thứ tự ưu tiên sửa) |
| --- | --- | --- |
| **Critical / P0** | Mất tiền, sai tồn kho, rò rỉ dữ liệu/BOLA, sập toàn bộ luồng chính, không có workaround | Sửa ngay lập tức (Hotfix / Chặn Release) |
| **High / P1** | Chức năng quan trọng sai hoặc thiếu, có workaround khó dùng | Sửa trong Sprint / trước Release hiện tại |
| **Medium / P2** | Lỗi luồng phụ, validation thông báo chưa rõ, lỗi UI vừa phải | Lên kế hoạch sửa ở Sprint kế tiếp |
| **Low / P3** | Lỗi chính tả nhẹ, lệch 2px giao diện, không ảnh hưởng nghiệp vụ | Đưa vào Backlog, sửa khi rảnh |

---

## 4. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| Tiêu đề theo công thức **`[Module] Thao tác + Lỗi xảy ra`** để nhìn danh sách Jira là hiểu ngay | Đặt tiêu đề: *"Lỗi checkout"*, *"API không chạy"*, *"Sai rồi anh ơi"* |
| Đính kèm **cURL / Request ID / Timestamp / Video ngắn / Trace** đã che secret | Chỉ dán 1 ảnh chụp màn hình cắt cụt không thấy URL, console hay lỗi |
| **1 Bug Report = 1 Lỗi gốc độc lập** để dễ gán owner, đo thời gian sửa và đóng ticket | Gom 5 lỗi không liên quan vào 1 ticket lớn khiến 4 lỗi xong nhưng ticket mãi không đóng được |
| Giữ giọng văn **khách quan, trung lập, tập trung vào hành vi hệ thống** | Đổ lỗi cá nhân (*"Dev code ẩu quên check null"*) |

---

## 5. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Cách dùng hợp lý | Vì sao? |
| --- | --- | --- |
| **Mọi mô hình (Agile / Waterfall / Kanban)** | **Bắt buộc cho mọi lỗi không fix ngay tại chỗ** | Bug Report chất lượng giúp giảm 50–70% thời gian ping-pong trao đổi giữa QA và Dev. |
| **Team Agile ngồi gần nhau / In-sprint bug nhỏ** | **Rút gọn thành 4 mục bắt buộc:** Title + Steps + Expected/Actual + Evidence ngay trong sub-task Jira | Nhanh, không hành chính rườm rà nhưng vẫn đủ tái hiện. |
| **Multi-squad / Remote / Cross-timezone / Outsourcing** | **Bắt buộc bản đầy đủ 6 mục** | Dev ở múi giờ khác phải tái hiện được ngay từ lần đọc đầu tiên mà không chờ QA thức dậy trả lời. |

---

## 6. Checklist Tự Review Trước Khi Bấm "Create Bug"

- [ ] Đã tìm thử trên Jira xem lỗi này đã có ai log trước đó chưa (tránh duplicate bug)?
- [ ] Đã đối chiếu Expected với **Spec/PRD/Q&A Log** để chắc chắn không phải hiểu nhầm nghiệp vụ?
- [ ] Đã tái hiện tối thiểu **2 lần** (và ghi rõ tỷ lệ nếu là lỗi chập chờn)?
- [ ] Đã che sạch `Authorization` token, mật khẩu và thông tin cá nhân (PII) trong ảnh/log/cURL?

---

[← Test Checklist](../02-test-design/test-checklist.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: Manual Test Report →](../04-reporting/manual-test-report.md)
