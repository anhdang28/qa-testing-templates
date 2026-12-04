# Template: Manual Test Execution / Progress Report (Báo Cáo Kiểm Thử Thủ Công)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 5.3 — Test Progress Report: *Monitoring & Control*).  
> **Khi nào template này cứu bạn?** Giữa chu kỳ test, PM hỏi *"Tình hình sao rồi em, thứ Sáu này release kịp không?"*. Nếu chỉ trả lời cảm tính *"Dạ cũng tạm ổn, còn mấy lỗi nhẹ thôi"*, rủi ro sẽ nổ ngay sát giờ G. **Manual Test Report** cho cả team thấy rõ bức tranh thật trong 30 giây: đã test tới đâu, đang kẹt ở đâu và cần ai gỡ rối ngay hôm nay.

> [!NOTE]
> **Phân biệt Manual Test Progress Report vs [Test Completion Report](test-completion-report.md):**
> - **Manual Test Report (Progress)** được gửi **trong lúc đang test** (cuối ngày / giữa sprint / kết thúc Cycle 1) để team kịp thời tháo gỡ blocker và điều chỉnh kế hoạch.
> - **Test Completion Report** được gửi **cuối đợt kiểm thử** để tổng hợp toàn bộ Manual + Automation + Performance và đưa ra khuyến nghị **Go / No-Go**.

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# Manual Test Report — <Tên Sprint / Feature / Cycle>

| Thuộc tính | Nội dung |
| --- | --- |
| **Kỳ báo cáo** | `<Cycle X · YYYY-MM-DD (hoặc Sprint NN)>` |
| **Build / Môi trường** | `<Staging · Build/Commit SHA>` · `<Devices / Browsers>` |
| **Phạm vi kiểm thử** | `<Danh sách User Story / Feature / Regression Scope>` |
| **QA thực hiện** | `<Tên QA>` |
| **Trạng thái tổng thể (RAG)** | `🟢 ON TRACK` / `🟡 AT RISK` / `🔴 BLOCKED` |

## 1. Tóm tắt điều hành (Executive Summary — 3 dòng cho PM/Lead)
- Tiến độ hiện tại so với kế hoạch.
- Điểm nghẽn lớn nhất (Blocker / Môi trường / Open Question).
- Hành động cần hỗ trợ từ Dev / PO / DevOps trước `<giờ/ngày>`.

## 2. Tiến độ thực thi Test Cases (Tách rõ theo Ưu tiên)
| Mức ưu tiên | Planned | Executed | Passed | Failed | Blocked | Not Run | % Executed | % Pass (trên Executed) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **P0 (Critical)** | 0 | 0 | 0 | 0 | 0 | 0 | 0% | 0% |
| **P1 (High)** | 0 | 0 | 0 | 0 | 0 | 0 | 0% | 0% |
| **P2 (Medium/Low)** | 0 | 0 | 0 | 0 | 0 | 0 | 0% | 0% |
| **Tổng cộng** | **0** | **0** | **0** | **0** | **0** | **0** | **0%** | **0%** |

*(Lưu ý: Không gộp `Blocked` hoặc `Not Run` vào `Passed`; luôn ghi rõ mẫu số.)*

## 3. Tóm tắt Exploratory Testing Sessions
| Charter ID | Vùng khám phá | Thời lượng | Số lỗi phát hiện | Ghi chú nổi bật |
| --- | --- | :---: | :---: | --- |
| EXP-01 | <...> | 30m | 1 | <...> |

## 4. Danh sách Lỗi Đang Mở (Open Defects)
| Bug ID | Severity / Priority | Mô tả ngắn | Trạng thái | Owner | Ảnh hưởng tiến độ |
| --- | :---: | --- | :---: | --- | --- |
| BUG-01 | Critical / P0 | <...> | In Progress | @dev | Chặn 4 case thanh toán |

## 5. Hạng mục Blocked / Rủi ro & Yêu cầu hỗ trợ
- `<Hạng mục bị chặn + Nguyên nhân + Cần ai xử lý + Hạn chót>`

## 6. Kế hoạch ngày / chu kỳ tiếp theo
- <Retest các bug đã fix, hoàn tất P1 còn lại, chạy Regression...>
```

---

## 2. Ví Dụ Thực Tế Đã Điền (MiniShop Release v2.4 — Cycle 1)

### Manual Test Report — Release v2.4 (Cycle 1 · 2026-12-03)
- **Build / Môi trường:** Staging `v2.4.0-rc1` (`commit a4c91f2`) · Chrome 131 Desktop, Safari iOS 18, Android Chrome.
- **Trạng thái tổng thể:** `🟡 AT RISK` *(Có 1 lỗi P0 đang fix và 3 case webhook bị block chờ sandbox ví ABC).*

#### 1. Executive Summary
- Đã thực thi **32/42** test cases (**76.2%**), trong đó **30 PASS**, **2 FAIL**, **3 BLOCKED** và **7 NOT RUN**.
- Phát hiện 1 lỗi **P0 (`BUG-2408`)** retry checkout tạo trùng đơn & âm tồn kho — Dev đã nhận và dự kiến đẩy bản vá `v2.4.0-rc2` trước `11:00` ngày `2026-12-04`.
- **Cần hỗ trợ:** `@PO-Minh` chốt gấp câu hỏi `QA-04` (race giữa Hủy đơn và Webhook `PAID`) và `@DevOps` mở lại whitelist IP Staging tới Sandbox ví ABC để gỡ 3 case `BLOCKED`.

#### 2. Bảng Tiến Độ Thực Thi

| Ưu tiên | Planned | Executed | Passed | Failed | Blocked | Not Run | % Executed | % Pass / Executed |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **P0** | 18 | 15 | 14 | 1 | 3 | 0 | 83.3% | 93.3% |
| **P1** | 16 | 13 | 13 | 0 | 0 | 3 | 81.3% | 100.0% |
| **P2** | 8 | 4 | 3 | 1 | 0 | 4* | 50.0% | 75.0% |
| **Tổng** | **42** | **32** | **30** | **2** | **3** | **7** | **76.2%** | **93.8%** |

*\*Ghi chú minh bạch: `Executed = Passed + Failed = 32`; tổng `Passed (30) + Failed (2) + Blocked (3) + Not Run (7) = 42 (100% Planned)`. 4 case P2 chưa chạy thuộc kiểm tra hiển thị trên tablet, sẽ hoàn tất ở Cycle 2 sau khi P0 ổn định.*

#### 3. Exploratory Session & Open Defects
- **Exploratory `EXP-01` (30 phút — Checkout trên Slow 3G & 2 tab):** Phát hiện `BUG-2412 (Medium / P2)` nút "Đặt hàng" thiếu trạng thái loading spinner khi mạng chậm.
- **Open Defects:**
  - `BUG-2408` (**Critical / P0**): Retry `POST /orders` cùng key tạo 2 đơn & âm kho → `In Progress (@be-hung)`.
  - `BUG-2412` (**Medium / P2**): Thiếu loading state nút Checkout khi mạng chậm → `Open (@fe-lan)`.

#### 4. Kế hoạch ngày tiếp theo (`2026-12-04`)
1. Retest `BUG-2408` ngay sau khi `v2.4.0-rc2` lên Staging + chạy lại toàn bộ 6 case liên quan đến Idempotency & Inventory.
2. Chạy nốt 3 case `BLOCKED` ngay khi Sandbox ví ABC thông mạng.

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| **Tách bảng theo mức độ ưu tiên (`P0 / P1 / P2`)** để PM thấy ngay 1 lỗi fail là P0 hay chỉ là P2 | Chỉ báo *"Pass 95% (40/42)"* trong khi 2 case fail đều là P0 mất tiền |
| Luôn đặt **Executive Summary + RAG Status (`🟢/🟡/🔴`)** ngay đầu báo cáo (đọc hiểu trong 30 giây) | Bắt PM phải lội xuống dòng 80 của file Excel mới biết dự án đang bị Block |
| Ghi rõ **mẫu số của tỷ lệ %** (`% Executed` vs `% Pass trên Executed`) và liệt kê lý do `Blocked` | Trộn lẫn `Blocked` và `Not Run`, hoặc tính `% Pass` mà giấu số lượng case chưa chạy |
| Mỗi blocker đều gắn **1 người chịu trách nhiệm cụ thể (`@owner`) + deadline** | Viết chung chung *"Đang bị lỗi môi trường, nhờ team xem giúp"* (không ai nhận) |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Tần suất & Hình thức | Vì sao? |
| --- | --- | --- |
| **Waterfall / V-Model / UAT / Release lớn (1–2 tuần test)** | **Daily Manual Test Report** gửi cuối mỗi ngày làm việc | Tiến độ & rủi ro thay đổi từng ngày; stakeholder cần nắm RAG status để kịp quyết định dời lịch hay tăng cường fix bug. |
| **Agile / Scrum (Sprint 2 tuần, 2–5 QA)** | **2 lần/sprint** (Mid-sprint check + End-of-sprint summary) hoặc báo cáo ngắn trên Slack/Teams | Tránh tốn 1 giờ mỗi ngày viết báo cáo hành chính cho những cập nhật đã nói ở Daily Standup. |
| **Solo QA / Kanban** | **Mini-report 5 dòng trên Jira Ticket / Slack thread** khi xong một Feature | Giữ gọn nhẹ nhưng vẫn bảo lưu đầy đủ số lượng case, lỗi còn tồn và bằng chứng. |

---

## 5. Checklist Tự Review Trước Khi Gửi Báo Cáo

- [ ] Tổng `Passed + Failed + Blocked + Not Run` có bằng đúng `Planned` không (không sai cộng trừ)?
- [ ] Có nêu rõ **Build/Commit SHA**, môi trường và thiết bị/trình duyệt đã test?
- [ ] Mọi `Failed` đã gắn Bug ID và mọi `Blocked` đã gắn người xử lý + hạn mong muốn?
- [ ] Đã kiểm tra không dán nhầm PII / token thật vào phần ảnh hoặc link bằng chứng?

---

[← Bug Report](../03-defect-and-execution/bug-report.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: Automation Test Report →](automation-test-report.md)
