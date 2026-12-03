# Hướng Dẫn Chọn Template Theo Mô Hình SDLC & Quy Mô Team

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 2 — Testing Throughout the SDLC & Chương 5 — Context-Dependent Test Documentation).  
> **Nguyên tắc cốt lõi:** *Tài liệu kiểm thử là công cụ giảm rủi ro và tăng tốc phối hợp — KHÔNG phải thủ tục hành chính.* Mức độ chi tiết của tài liệu phải tỷ lệ thuận với **rủi ro nghiệp vụ, quy mô phối hợp và yêu cầu pháp lý**, chứ không phải số trang.

---

## 1. Ma Trận Chọn Template Theo Mô Hình Phát Triển Phần Mềm (SDLC)

| Template | Agile / Scrum | Kanban / CI-CD (Deploy hằng ngày) | Waterfall / V-Model | Regulated / Fintech / Outsourcing |
| --- | :---: | :---: | :---: | :---: |
| [Test Strategy](../01-planning-and-strategy/test-strategy.md) | Gọn (2–3 trang, rà soát 6 tháng) | Gọn (1–2 trang tập trung CI Gates) | **Đầy đủ & Ký duyệt** | **Bắt buộc đầy đủ (Audit)** |
| [Test Plan](../01-planning-and-strategy/test-plan.md) | **Gọn cấp Epic / Major Release** | Siêu gọn ngay trong Ticket/PR | **Đầy đủ (Master + Level Plan)** | **Bắt buộc đầy đủ + Ký duyệt** |
| [Stakeholder Q&A Log](../01-planning-and-strategy/stakeholder-qa-log.md) | **Rất nên dùng** (Refinement / 3 Amigos) | Comment đánh số trên Ticket | **Bắt buộc** (giai đoạn Spec Review) | **Bắt buộc có SLA phản hồi** |
| [Test Scenario](../02-test-design/test-scenario.md) | **Dùng hằng Sprint** (+ Exploratory Charter) | **Dùng hằng Ticket** | Bước phân tích trước Test Case | Bước trung gian cho Traceability |
| [Test Case](../02-test-design/test-case.md) | **Bản gọn BDD** cho P0/P1; bỏ qua P2 | Chỉ viết cho P0 hoặc đẩy thẳng thành code | **Bản chi tiết ISO 29119-3** | **Bắt buộc chi tiết + Traceability** |
| [Test Checklist](../02-test-design/test-checklist.md) | **Rất phù hợp** (Smoke / Regression / Release) | **Công cụ chính** cho Release nhanh | Dùng bổ trợ trước Go-Live | Dùng bổ trợ (không thay Test Case) |
| [Bug Report](../03-defect-and-execution/bug-report.md) | Bản gọn 4 mục (In-sprint) / Đầy đủ (P0) | Bản gọn gắn PR / Issue | **Đầy đủ 6 mục** | **Bắt buộc đầy đủ + Evidence** |
| [Manual Test Report](../04-reporting/manual-test-report.md) | 2 lần/sprint hoặc cuối Cycle | Mini-report 5 dòng trên Ticket | **Daily Progress Report** | **Daily / Cycle Progress Report** |
| [Automation Test Report](../04-reporting/automation-test-report.md) | **Tự động trên CI + Triage khi đỏ/flaky** | **Tự động 100% trên PR & Nightly** | Cuối giai đoạn Regression | Đính kèm vào gói bằng chứng |
| [Performance Test Report](../04-reporting/performance-test-report.md) | Trước chiến dịch / thay đổi tải lớn | Automated smoke trend + Full khi cần | **Bắt buộc trước UAT/Go-Live** | **Bắt buộc đối chiếu SLA/SLO** |
| [Test Completion Report](../04-reporting/test-completion-report.md) | **Bản gọn cho Major Release / Mobile** | Chỉ làm cho Epic lớn / Audit quý | **Bắt buộc đầy đủ + Sign-off** | **Bắt buộc đầy đủ + Sign-off** |

---

## 2. Ma Trận Điều Chỉnh Theo Quy Mô Đội Ngũ QA

| Quy mô | Bộ tài liệu "Vừa Đủ — Hiệu Quả Cao" | Sai lầm phổ biến cần tránh |
| --- | --- | --- |
| **Solo QA (1 QA, Startup / MVP)** | 1 trang Strategy + Q&A comment trên Jira + Scenario/Checklist + Bug Report gọn + Release Checklist | Cố viết Master Test Plan 20 trang và 300 Test Case từng nút bấm → không còn thời gian test thật và tài liệu lỗi thời sau 2 tuần. |
| **Team Nhỏ (2–5 QA, 1 Sản phẩm Agile)** | Strategy (2–3 trang) + Epic Test Plan gọn + Q&A Log + BDD Test Case cho P0/P1 + Checklist + Automation Triage + Completion Report cho Release lớn | Thiếu chuẩn đặt tên ID và thiếu Peer Review → mỗi QA viết một kiểu, không ai chạy lại được case của người khác. |
| **Multi-Squad (6–15 QA, Nhiều Microservices)** | Strategy chung + Release Plan liên squad + Q&A hợp đồng liên service + Traceability Matrix (`D/N · A/N · V/N`) + Weekly Automation Health + Perf Report | Mỗi squad tự test cục bộ bằng mock nhưng không ai sở hữu **Integration & Reconciliation** ở ranh giới giữa các service. |
| **Enterprise / Ngành chặt (15+ QA, Bank/Fintech)** | Đầy đủ bộ 11 template chuẩn ISO 29119-3, lưu vết phê duyệt, tách biệt quyền đọc/ghi DB & che PII nghiêm ngặt | Chạy theo KPI số lượng test case hoặc tỷ lệ `% pass` giả thay vì quản trị rủi ro và Defect Escape Rate. |

---

## 3. Cây Quyết Định Nhanh: Khi Nào Dùng Scenario vs Test Case vs Checklist?

```mermaid
flowchart TD
    Q1{"Tính năng có rủi ro P0<br/>(tiền, quyền, dữ liệu)<br/>hoặc cần bàn giao/audit?"}
    Q1 -->|Có| TC["Viết Test Case chi tiết / BDD<br/>+ Independent Oracle + Cleanup"]
    Q1 -->|Không| Q2{"Tính năng mới chưa ổn định<br/>hoặc cần duyệt scope với PO/Dev?"}
    Q2 -->|Có| TS["Viết Test Scenario + Q&A Log<br/>+ Exploratory Charter 30 phút"]
    Q2 -->|Không · Regression / Release nhanh| CL["Dùng Test Checklist có ưu tiên<br/>+ gắn link CI Automation"]
```

---

[🏠 Trang chủ](../README.md) · [Bắt đầu từ 01 · Test Strategy →](../01-planning-and-strategy/test-strategy.md)
