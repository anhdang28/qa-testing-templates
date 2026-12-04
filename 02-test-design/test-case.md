# Template: Test Case (Ca Kiểm Thử Chi Tiết & Gọn Nhẹ)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 4 — Test Analysis & Design: EP, BVA, Decision Table, State Transition; ISO/IEC/IEEE 29119-3 Low-Level Test Case).  
> **Khi nào template này cứu bạn?** Khi đồng đội nghỉ phép hoặc khách hàng yêu cầu tái hiện lại đúng bài test thanh toán từ 3 tháng trước — nhưng tờ ghi chú cũ chỉ viết vỏn vẹn *"Nhập dữ liệu hợp lệ → OK"*. Một **Test Case tốt** giúp bất kỳ QA nào đọc lên là chạy lại được ngay không cần đoán, đồng thời kiểm chứng đến tận **side effect ở DB / tồn kho / ledger**.

> [!IMPORTANT]
> **Nguyên tắc chống "xanh giả" của QA Middle/Senior:** Một Test Case API/Nghiệp vụ **KHÔNG BAO GIỜ** chỉ ghi Expected Result là *"Hệ thống trả 201 Created"* hay *"Hiện thông báo thành công"*. Luôn ghi rõ **trạng thái cuối của dữ liệu** (số lượng đơn, tồn kho trước/sau, bản ghi ledger) và **bước Cleanup/Teardown**.

---

## 1. Mẫu Template Chuẩn (2 Phiên Bản: Chi Tiết & Agile Gọn Nhẹ)

### 1.1 Template Test Case Chi Tiết (Chuẩn ISTQB / ISO 29119-3)

```markdown
| Trường | Nội dung |
| --- | --- |
| **Test Case ID** | `<MODULE>-<TYPE>-<NUM>` (ví dụ: `ORD-IDEM-01`) |
| **Title** | <Ngắn gọn, nêu rõ hành động + kết quả mong đợi> |
| **Requirement / Scenario Ref** | `<REQ-ID>` · `<TS-ID>` |
| **Priority / Risk** | `P0 (Critical)` / `P1 (High)` / `P2 (Medium)` / `P3 (Low)` |
| **Test Type & Technique** | <Functional / Security / Integration> · <EP / BVA / Decision Table / State Transition> |
| **Layer & Automation Status** | <API / UI / DB> · `Manual` / `Automated (<file:title>)` / `Candidate` |
| **Expected Source (Nguồn sự thật)** | <PRD vX.Y §... / OpenAPI Spec / Q&A-01 đã chốt> |
| **Preconditions (Điều kiện tiên quyết)** | <Tài khoản, trạng thái dữ liệu, tồn kho baseline, môi trường> |
| **Test Data (Dữ liệu đầu vào cụ thể)** | <Giá trị cụ thể, biên cụ thể — KHÔNG ghi "nhập dữ liệu hợp lệ"> |

### Các bước thực hiện (Test Steps)
| Bước | Hành động (Action) | Dữ liệu sử dụng | Kết quả mong đợi (Expected Result) |
| :---: | --- | --- | --- |
| 1 | <...> | <...> | <Status / UI / Payload cụ thể> |
| 2 | <...> | <...> | <...> |

### Post-conditions / Independent Oracle (Kiểm chứng Side Effect)
- <Kiểm tra DB / Audit API / Tồn kho / Ledger sau khi chạy>

### Cleanup / Teardown
- <Cách hoàn trả tồn kho / hủy đơn test / xóa dữ liệu gắn runId>

### Execution Record (Điền khi chạy thực tế)
- **Build / Env:** `<Staging · Commit SHA>` · **Actual Result:** `<...>` · **Evidence:** `<Link log/trace/screenshot đã che token>` · **Status:** `PASS / FAIL / BLOCKED / NOT RUN`
```

### 1.2 Template Test Case Gọn Nhẹ Cho Agile / BDD (Given–When–Then)

```markdown
### `<TC-ID>`: <Tiêu đề rõ rủi ro> `[P0 · API · Automated]`
- **Ref:** `REQ-102` / `TS-CHK-02` · **Source:** `MiniShop Contract v1.1`
- **Given:** Buyer `U-101` đăng nhập; `SKU-RED` giá `120.000 đ`, tồn kho `2`; giỏ hàng `cartId` chứa `2` áo `SKU-RED`.
- **When:** Gửi `POST /orders` với `Idempotency-Key: K-001`, nhận `201`, sau đó gửi lại y hệt lần 2 với cùng key & payload.
- **Then (Response):** Cả 2 lần trả `201`/`200` với **cùng `orderId`**, `status = PENDING_PAYMENT`, `totalAmount = 240000`.
- **And (Independent Oracle):** `GET /qa/orders?cartId=...` có đúng **1** đơn; `GET /inventory/SKU-RED` trả `availableQty = 0` (chỉ giảm 1 lần).
- **Cleanup:** `POST /orders/{orderId}/cancel` → `200`, xác nhận `availableQty` quay về `2`.
```

---

## 2. Ví Dụ Thực Tế Đã Điền Hoàn Chỉnh (Bộ 3 Case Khác Kỹ Thuật ISTQB)

### Ví dụ A — Decision Table (`ORD-IDEM-01`: Retry Checkout Cùng Key)

| Trường | Nội dung |
| --- | --- |
| **Test Case ID** | `ORD-IDEM-01` |
| **Title** | Retry `POST /orders` với cùng `Idempotency-Key` và cùng payload trả cùng `orderId`, tồn kho chỉ giảm 1 lần |
| **Requirement / Scenario Ref** | `REQ-102` · `TS-CHK-02` |
| **Priority / Risk** | `P0 (Critical)` — Nguy cơ tạo trùng đơn & trừ kho 2 lần |
| **Test Type & Technique** | Reliability / API Integration · **Decision Table (ISTQB 4.2.3)** |
| **Layer & Automation Status** | API · `Automated` (`tests/orders.spec.ts :: ORD-IDEM-01`) |
| **Expected Source** | `MiniShop OpenAPI v1.1` + `Stakeholder Q&A-01 (2026-12-01)` |
| **Preconditions** | Môi trường Staging sạch; tồn kho `SKU-RED = 2` (giá `120.000 VND`); Buyer `U-101` đã có giỏ `cartId` chứa `quantity = 2`. |
| **Test Data** | `sku = "SKU-RED"`, `quantity = 2`, `Idempotency-Key = "qa-idem-20261204-001"` |

| Bước | Hành động | Dữ liệu | Expected Result |
| :---: | --- | --- | --- |
| 1 | Gọi `GET /inventory/SKU-RED` ghi nhận baseline | Token `U-101` | `200 OK`, `availableQty = 2` |
| 2 | Gọi `POST /orders` lần 1 | `{ "cartId": "<cartId>" }`, Header `Idempotency-Key: qa-idem-20261204-001` | `201 Created`, `orderId` không rỗng, `status = "PENDING_PAYMENT"`, `totalAmount = 240000` |
| 3 | Gửi lại `POST /orders` lần 2 **y hệt bước 2** | Cùng body & cùng `Idempotency-Key` | `201` (hoặc `200` theo spec), trả về **đúng `orderId` của bước 2**, `totalAmount = 240000` |
| 4 | Dùng Admin token gọi `GET /qa/orders?cartId=<cartId>` | Token `U-900 (admin)` | `200 OK`, `total = 1`, `data[0].orderId` khớp bước 2 |
| 5 | Gọi `GET /inventory/SKU-RED` kiểm tồn kho sau retry | Token `U-101` | `200 OK`, `availableQty = 0` (giảm đúng 2, không âm hoặc lỗi) |

- **Cleanup:** Gọi `POST /orders/{orderId}/cancel` → `200 OK`, xác nhận `GET /inventory/SKU-RED` phục hồi `availableQty = 2`.
- **Giới hạn ghi nhận:** Case này không kiểm kịch bản *mất kết nối sau khi server commit* (cần proxy fault injection ở case riêng `ORD-IDEM-04`).

---

### Ví dụ B — Boundary Value Analysis (BVA) Cho Bảng Biên `quantity`

Thay vì viết 8 Test Case dài dòng lặp đi lặp lại cùng một cấu trúc, QA Middle/Senior gom thành **Data-Driven Test Case Matrix** theo kỹ thuật **EP & 3-Value BVA**:

| Sub-case ID | Input `quantity` (Tồn = `2`) | Phân vùng (EP / BVA) | Expected tại Cart (`POST /carts/{id}/items`) | Expected tại Checkout (`POST /orders`) | Side Effect Oracle |
| --- | :---: | --- | --- | --- | --- |
| `ORD-BVA-01` | `-1`, `0` | Invalid / Dưới biên min (`1-1`) | `422 invalid_item` | Không gọi | Cart rỗng, stock giữ `2` |
| `ORD-BVA-02` | `"2"`, `1.5`, `null` | Invalid type | `422 invalid_item` | Không gọi | Cart rỗng, stock giữ `2` |
| `ORD-BVA-03` | `1` | Valid min boundary | `200 OK` | `201 Created`, `total = 120000` | 1 order, stock `2 → 1` |
| `ORD-BVA-04` | `2` | Valid max boundary (`= stock`) | `200 OK` | `201 Created`, `total = 240000` | 1 order, stock `2 → 0` |
| `ORD-BVA-05` | `3` | Invalid max+1 (`stock + 1`) | `200 OK` *(chưa trừ kho)* | `409 insufficient_stock` | **0 order**, stock vẫn `2` |

### Ví dụ C — Ma Trận Truy Vết Yêu Cầu (Requirement Traceability Matrix — RTM, ISTQB 1.4.4)

RTM nối thẳng từ **Yêu cầu kinh doanh → Kịch bản → Test Case → Automation → Bug**, giúp trả lời trong 10 giây: *"Nếu Dev sửa logic `REQ-102`, ta phải chạy lại đúng những case nào?"*

| Req ID | Mô tả yêu cầu | Scenario | Test Case IDs | Automation Spec | Defect phát hiện | Trạng thái (`v2.4.0-rc2`) |
| --- | --- | --- | --- | --- | --- | :---: |
| `REQ-101` | Đặt đơn nhiều sản phẩm, tính tổng & trừ kho | `TS-CHK-01` | `ORD-01`, `ORD-BVA-01..05` | `tests/orders.spec.ts` | — | `VERIFIED` |
| `REQ-102` | Chống tạo trùng đơn khi retry cùng key | `TS-CHK-02`, `TS-CHK-03` | `ORD-IDEM-01`, `ORD-IDEM-02` | `tests/orders.spec.ts` + `UI-02` | `BUG-2408` *(Closed)* | `VERIFIED` |
| `REQ-103` | Không oversell khi 2 buyer tranh kho cuối | `TS-CHK-04` | `INV-RACE-01` | `tests/concurrency.spec.ts` | — | `VERIFIED` |
| `REQ-104` | Bảo mật BOLA & chống sửa giá từ client | `TS-CHK-05` | `AUTH-BOLA-01/02`, `ORD-SEC-01` | `tests/auth.spec.ts` + `orders.spec.ts` | — | `VERIFIED` |
| `REQ-105` | Xác thực HMAC & chống lặp webhook ví ABC | `TS-CHK-06` | `PAY-WEBHOOK-03` | `tests/webhook.spec.ts` | — | `VERIFIED` |
| `REQ-106` | Hiển thị lỗi rõ khi backend `503` / mạng chậm | `TS-CHK-07` | `UI-07`, `UI-08`, `EXP-01` | `tests/ui/errors.spec.js` *(mock)* | `BUG-2412` *(Deferred)* | `VERIFIED (with P2)` |

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| Ghi **dữ liệu cụ thể** (`quantity = 3`, `total = 240000`, `409 insufficient_stock`) | Viết chung chung: *"Nhập số lượng lớn hơn tồn kho → Hệ thống báo lỗi hợp lý"* |
| Mỗi Test Case kiểm **1 mục tiêu / 1 nhóm biến thể rõ ràng** (atomic & độc lập) | Gom 25 bước từ đăng ký → đăng nhập → đặt hàng → thanh toán → hủy → đổi mật khẩu vào 1 case duy nhất |
| Gắn **Expected Source** (Spec/PRD/Q&A ID) để khi bug xảy ra không tranh cãi | Tự bịa status code (`400` vs `422`) mà không đối chiếu hợp đồng |
| Dùng **Data-Driven Table** cho EP/BVA để gọn gàng, dễ review và dễ chuyển sang automation (`for...of` / parametrize) | Copy-paste 15 test case dài 20 dòng chỉ khác đúng con số `quantity` |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Nên dùng phiên bản nào? | Vì sao? |
| --- | --- | --- |
| **Waterfall / V-Model / Fintech / Healthcare / Outsourcing** | **Template 1.1 (Chi tiết chuẩn ISO 29119-3)** | Cần lưu vết kiểm toán (Traceability), bàn giao cho đội UAT/khách hàng chạy lại độc lập mà không cần hỏi tác giả. |
| **Agile / Scrum (Team 2–5 QA, sản phẩm đang phát triển)** | **Template 1.2 (BDD Given–When–Then) cho P0/P1 + [Checklist](test-checklist.md) cho P2** | Nhanh viết, dễ đọc cho cả Dev/PO, chuyển thẳng sang test code Playwright/Jest mà không tốn công bảo trì tài liệu thừa. |
| **Solo QA / Startup MVP thay đổi UI mỗi tuần** | **Chỉ viết Test Case cho luồng P0 (tiền/quyền/dữ liệu); còn lại dùng Scenario + Checklist** | UI thay đổi liên tục sẽ làm Test Case chi tiết từng nút bấm trở nên lỗi thời ngay sau 2 tuần. |

---

## 5. Checklist Tự Review Test Case (Peer Review)

- [ ] Một người QA khác chưa từng làm feature này có thể đọc và chạy lại đúng 100% mà không phải hỏi miệng không?
- [ ] Expected Result có chứa con số/mã lỗi/trạng thái cụ thể và có kiểm tra **side effect ngoài response** không?
- [ ] Có bước **Cleanup / Teardown** để không làm bẩn dữ liệu của test chạy sau không?
- [ ] Đã loại bỏ các case trùng lặp cùng phân vùng tương đương (tránh thổi phồng số lượng case ảo)?

---

[← Test Scenario](test-scenario.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: Test Checklist →](test-checklist.md)
