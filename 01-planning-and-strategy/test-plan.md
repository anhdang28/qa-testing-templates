# Template: Test Plan (Kế Hoạch Kiểm Thử)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 5.1 — Test Planning) · ISO/IEC/IEEE 29119-3 (Project / Release Test Plan).  
> **Khi nào template này cứu bạn?** Trước ngày Go-Live 2 tiếng, bỗng có người hỏi *"Ủa em chưa test hoàn tiền trên app mobile à?"* trong khi tính năng đó vốn không nằm trong đợt release này. Một bản **Test Plan** sắc gọn chốt rõ `In-Scope / Out-of-Scope`, rủi ro, lịch trình và tiêu chí Go/No-Go sẽ giúp bạn bảo vệ đội QA khỏi "scope creep" và những cuộc tranh cãi phút chót.

> [!IMPORTANT]
> Theo ISTQB, **Test Planning không phải việc làm một lần rồi cất tủ** — Test Plan là tài liệu sống (*living document*), được cập nhật khi scope thay đổi, rủi ro mới xuất hiện hoặc tiến độ thực tế lệch kế hoạch.

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# Test Plan — <Tên Release / Epic / Dự Án>

| Thuộc tính | Nội dung |
| --- | --- |
| Phiên bản & Ngày cập nhật | v1.0 · YYYY-MM-DD |
| Liên kết yêu cầu (PRD / Epic / RFC) | <Link Jira Epic / Spec vX.Y> |
| Test Strategy tham chiếu | <Link Test Strategy sản phẩm> |
| Người lập / Người duyệt | <QA Owner> / <PM, Eng Lead, QA Lead> |
| Mục tiêu Go-Live | <YYYY-MM-DD> |

## 1. Mục tiêu kiểm thử (Test Objectives)
- Liệt kê 3–5 mục tiêu cụ thể mà đợt kiểm thử này phải xác minh được trước khi release.

## 2. Phạm vi kiểm thử (Scope)
### 2.1 In-Scope (Sẽ kiểm thử)
- Tính năng mới: <...>
- Luồng ảnh hưởng cần Regression: <...>
- Loại kiểm thử: Functional (Manual/API/UI), DB Integrity, Security cơ bản, Performance (nếu có).

### 2.2 Out-of-Scope (KHÔNG kiểm thử & Lý do rõ ràng)
- <Hạng mục A> — Lý do: <không thay đổi code / thuộc phase 2 / đội khác chịu trách nhiệm>.

## 3. Phân tích rủi ro & Kế hoạch giảm thiểu (Product & Project Risks)
| ID | Loại rủi ro | Mô tả rủi ro | Impact | Likelihood | Biện pháp giảm thiểu (Mitigation) | Owner |
| --- | --- | --- | :---: | :---: | --- | --- |
| R-01 | Product | <Sai tiền / trùng đơn khi retry> | High | Medium | <Ưu tiên test P0 idempotency + DB audit> | QA |
| R-02 | Project | <Sandbox ví bên thứ 3 bàn giao trễ> | High | High | <Dùng mock/fake wallet test luồng lỗi trước; chốt deadline sandbox T-3 ngày> | Dev/PM |

## 4. Môi trường, Công cụ & Dữ liệu kiểm thử
- **Môi trường:** Staging (`https://staging...`), Build/Branch `<...>`, Browser/OS matrix `<Chrome, Safari iOS...>`.
- **Dữ liệu test:** Tài khoản test riêng (Buyer/Admin), SKU cô lập, phương án reset dữ liệu.
- **Công cụ:** Jira/Xray, Playwright, Postman/Newman, k6, GitHub Actions.

## 5. Tiêu chí Bắt đầu, Tạm dừng & Kết thúc (Entry / Suspension / Exit Criteria)
- **Entry Criteria (Điều kiện bắt đầu test):**
  - Spec/Contract đã freeze và giải quyết hết câu hỏi P0 trong Stakeholder Q&A Log.
  - Dev hoàn tất code, Unit test PASS >= ngưỡng quy định, deploy thành công lên Staging & Smoke test xanh.
- **Suspension & Resumption Criteria (Tạm dừng & Tiếp tục):**
  - Tạm dừng khi môi trường Staging down > 2 giờ hoặc có lỗi Blocker chặn > 50% luồng chính (ví dụ Login/Checkout chết).
  - Tiếp tục sau khi Dev deploy bản vá và Smoke test xác nhận xanh lại.
- **Exit Criteria (Điều kiện đề xuất Go-Live):**
  - 100% P0 test cases đã thực thi và PASS (có evidence, không tính retry-pass chưa điều tra).
  - >= 95% P1 test cases PASS; 0 lỗi Critical/Blocker đang mở.
  - Mọi lỗi Medium/Low còn tồn đều có ticket, workaround và được PM/PO chấp nhận Residual Risk bằng văn bản.

## 6. Lịch trình & Phân công nhân lực (Schedule & Resources)
| Giai đoạn | Thời gian | Đầu ra (Deliverables) | Người phụ trách |
| --- | --- | --- | --- |
| Refinement & Test Analysis | Day 1–2 | Q&A Log, Test Scenarios | QA + PO + Dev |
| Test Design & Automation Prep | Day 3–4 | Test Cases, Checklist, API/UI scripts | QA |
| Test Execution (Cycle 1 & Bug Fix) | Day 5–7 | Bug Reports, Daily Progress Report | QA + Dev |
| Regression, Perf & Sign-off | Day 8–9 | Test Completion Report (Go/No-Go) | QA Lead + PM |

## 7. Sản phẩm bàn giao (Test Deliverables)
- Stakeholder Q&A Log, Test Scenarios/Cases/Checklist, Automated Test Suite PR, Bug Reports, Execution Reports (Manual/Auto/Perf), Test Completion Report.
```

---

## 2. Ví Dụ Thực Tế Đã Điền (Release v2.4 — MiniShop Tích Hợp Ví Điện Tử ABC)

### Test Plan — Release v2.4: Thanh Toán Qua Ví Điện Tử ABC
- **PRD / Contract:** `PRD-240 (v1.3)` · **API Contract:** `MiniShop-WalletABC-OpenAPI v1.1` · **Mục tiêu Go-Live:** `2026-12-18`.

#### 1. Phạm vi (Scope)
- **In-Scope:**
  - Tạo `POST /payments/intents`, nhận & xác thực HMAC-SHA256 `POST /webhooks/wallet-abc`, cập nhật trạng thái `PENDING_PAYMENT → PAID / FAILED`, đối soát `orders` ↔ `payments` ledger.
  - Regression toàn bộ luồng Checkout cũ (`POST /orders`, idempotency, tồn kho, hủy đơn pending).
- **Out-of-Scope:**
  - Hoàn tiền một phần (Partial Refund) — chuyển sang Release v2.5.
  - Hiệu năng trên App Mobile Native (chưa bật feature flag cho Mobile trong v2.4).

#### 2. Bảng Rủi ro Trọng tâm

| ID | Loại | Rủi ro | Impact | Likelihood | Biện pháp giảm thiểu |
| --- | --- | --- | :---: | :---: | --- |
| `R-01` | Product | Webhook ví ABC gửi lặp 2 lần gây cộng 2 dòng payment ledger | High | High | Tự động hóa test duplicate `eventId` + kiểm `UNIQUE(provider_reference)` ở DB |
| `R-02` | Product | Khách hủy đơn ngay thời điểm ví ABC đã thu tiền (race condition) | High | Medium | Chốt state machine `CANCELLED ↔ PAID` với PO trước khi code; test race trên staging |
| `R-03` | Project | Sandbox ví ABC chỉ mở giờ hành chính và thường bảo trì cuối tuần | Medium | High | Tách test logic webhook bằng fake signing fixture trong CI; chạy sandbox vào Thứ 3–5 |

#### 3. Entry & Exit Criteria cụ thể
- **Entry:** Đã ký chốt 5 câu hỏi mở trong [Stakeholder Q&A Log](stakeholder-qa-log.md); PR vượt qua GitHub Actions `Fast smoke checks` + `Regression suite`; Staging có dữ liệu seed SKU `SKU-RED` cô lập.
- **Exit:** 100% 18 case P0 (Auth, Checkout Idempotency, Webhook Signature/Replay/Duplicate, DB Reconciliation) PASS; 0 lỗi Critical/Blocker mở; Performance test `POST /orders` đạt `p95 < 400ms`, `error rate < 0.5%` ở tải 100 RPS; hoàn tất [Test Completion Report](../04-reporting/test-completion-report.md).

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| Viết rõ mục **Out-of-Scope** và gửi PM/PO xác nhận sớm — đây là "khiên bảo vệ" QA khi phát sinh tranh cãi về phạm vi | Bỏ trống Out-of-Scope khiến mọi người mặc định QA đã test tất cả mọi thứ |
| Tách bạch **Product Risk** (lỗi phần mềm) và **Project Risk** (thiếu môi trường, chậm bàn giao, đổi spec) | Chỉ liệt kê rủi ro kỹ thuật mà quên rủi ro thiếu sandbox / trễ timeline |
| Đặt **Exit Criteria đo lường được** gắn với mức độ rủi ro (100% P0, 0 Critical) thay vì "% tổng case" | Ghi *"100% test cases PASS"* một cách cứng nhắc (1 lỗi typo Low cũng chặn release?) |
| Bổ sung **Suspension Criteria** để QA có cơ sở chính thức dừng test khi build quá nát | Cố gắng test trên một bản build chết tính năng Login gây lãng phí nhân lực |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Hình thức áp dụng | Vì sao? |
| --- | --- | --- |
| **Waterfall / V-Model** | **Đầy đủ 100% (Master + Level Test Plan)** | Giai đoạn test tách biệt và kéo dài, cần cam kết tài nguyên, lịch trình và ký duyệt chặt chẽ từ đầu. |
| **Agile / Scrum (Team 2–5 QA)** | **Lightweight Release / Epic Test Plan (1–2 trang trên Confluence/Jira)** | Không viết Test Plan cho từng User Story nhỏ lẻ; chỉ viết ở cấp **Epic / Major Release** để đồng bộ rủi ro, scope và môi trường. |
| **Kanban / Continuous Delivery** | **Template siêu gọn trong PR / Feature Ticket** | Release diễn ra hàng ngày nên kế hoạch test rút gọn thành Scope + Risk + Automated Gates ngay trên ticket. |
| **Enterprise / Regulated (Ngân hàng, Bảo hiểm)** | **Bắt buộc bản đầy đủ + Lưu vết phê duyệt** | Đáp ứng yêu cầu kiểm toán quy trình phát hành và kiểm soát rủi ro đa phòng ban. |

---

## 5. Checklist Tự Review Trước Khi Gửi Stakeholder

- [ ] Mục `Out-of-Scope` đã liệt kê rõ những thứ không test và lý do chưa?
- [ ] Có đủ cả **Product Risk** lẫn **Project Risk** kèm phương án giảm thiểu thực tế?
- [ ] Tiêu chí Entry / Suspension / Exit có rõ ràng, đo được và khả thi không?
- [ ] Đã gửi cho PM, Dev Lead và QA Lead review **trước** khi bắt đầu giai đoạn Execution?

---

[← Test Strategy](test-strategy.md) · [🏠 Trang chủ](../README.md) · [Đọc tiếp: Q&A Log với Stakeholder →](stakeholder-qa-log.md)
