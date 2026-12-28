# QA Testing Templates — Bộ Tài Liệu Kiểm Thử Chuẩn ISTQB & ISO 29119-3

![ISTQB](https://img.shields.io/badge/Standard-ISTQB_CTFL_v4.0.1-2563EB)
![ISO 29119-3](https://img.shields.io/badge/Reference-ISO%2FIEC%2FIEEE_29119--3-0F766E)
![Templates](https://img.shields.io/badge/Templates-17_Production--Ready-16A34A)
![Zero Dependencies](https://img.shields.io/badge/Validator-Node.js_Zero_Deps-339933?logo=node.js&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)

> 🌐 **Language:** **Tiếng Việt** (`vi` branch — local) · [English (`main` branch)](https://github.com/anhdang28/qa-testing-templates/tree/main)

> **Tài liệu kiểm thử tốt không đo bằng số trang — mà đo bằng việc nó giúp đội ngũ phát hiện rủi ro sớm hơn, tái hiện bug ngay lần đầu và ra quyết định Go / No-Go dựa trên bằng chứng trung thực.**

Repo tổng hợp trọn bộ **17 mẫu tài liệu QA cốt lõi & quản trị cấp Senior** bám sát chuẩn **ISTQB CTFL v4.0.1** và **ISO/IEC/IEEE 29119-3** — được biên soạn theo tư duy **QA Middle / Senior / Staff**. Khác với các kho template trống rỗng chỉ có khung bảng, **mỗi template trong repo này đều đi kèm đủ 6 phần thực chiến**:

1. **Định nghĩa & Chuẩn tham chiếu (ISTQB / ISO 29119-3)** — phân biệt rõ ranh giới giữa các loại tài liệu dễ nhầm lẫn.
2. **Mẫu Template chuẩn (Copy-paste ready)** — dán thẳng vào Confluence, Jira, Notion, GitHub Wiki hoặc Google Docs.
3. **Ví dụ thực tế đã điền hoàn chỉnh** trên cùng bài toán nghiệp vụ **MiniShop ↔ Ví điện tử ABC** (Checkout, Idempotency, Tồn kho, BOLA, Webhook HMAC, Performance SLO).
4. **Best Practices & Anti-patterns** — những bẫy kinh điển khiến báo cáo gây hiểu nhầm hoặc test bị xanh giả.
5. **Phù hợp với mô hình SDLC & Quy mô team nào? Vì sao?** — khi nào dùng bản đầy đủ, khi nào rút gọn, khi nào không nên viết.
6. **Checklist tự review** trước khi gửi cho Stakeholder (PO, Dev Lead, Engineering Manager).

> [!NOTE]
> **Minh bạch phạm vi:** Các ví dụ điền mẫu sử dụng hệ thống mô phỏng **MiniShop ↔ Ví ABC** (đồng bộ với chuỗi portfolio [api-testing](https://github.com/anhdang28/api-testing), [playwright-automation-testing](https://github.com/anhdang28/playwright-automation-testing), [database-testing](https://github.com/anhdang28/database-testing), [github-workflow-for-qa](https://github.com/anhdang28/github-workflow-for-qa), [javascript-for-qa](https://github.com/anhdang28/javascript-for-qa)) — không phải số liệu hay dữ liệu dự án production của công ty.

---

## Bản Đồ 17 Template Theo Vòng Đời Kiểm Thử & Quản Trị Chất Lượng

```mermaid
flowchart LR
    P["1. Planning & Shift-Left (Strategy · Plan · Q&A · RFC Review)"] --> D["2. Test Design & ROI (Scenario · Case · Checklist · Auto ROI)"]
    D --> E["3. Execution, PR Gate & Reports (Bug · PR Rubric · Manual · Auto · Perf)"]
    E --> C["4. Release Decision & Sign-Off (Completion Report · Go/No-Go Brief)"]
    C --> G["5. Metrics & Post-Mortem (Quality Metrics · Blameless Post-Mortem)"]
    G -.->|"Continuous Improvement"| P
```

---

## Danh Mục Đầy Đủ 17 Template & Tài Liệu Hướng Dẫn

### 1. Nhóm Chiến Lược, Lập Kế Hoạch & Làm Rõ Yêu Cầu (`01-planning-and-strategy/`)
| Template | Mục đích & Chuẩn ISTQB | Khi nào sử dụng? |
| --- | --- | --- |
| **[Test Strategy](01-planning-and-strategy/test-strategy.md)** | Triết lý kiểm thử, phân tầng Unit/API/UI/Perf, RACI, công cụ & Quality Gates *(ISTQB Ch.5)* | Cấp sản phẩm / tổ chức; ổn định 6–12 tháng |
| **[Test Plan](01-planning-and-strategy/test-plan.md)** | Scope (`In/Out`), Product/Project Risks, môi trường, Entry/Suspension/Exit Criteria & lịch trình *(ISO 29119-3)* | Cấp dự án / Epic / Major Release |
| **[Stakeholder Q&A Log](01-planning-and-strategy/stakeholder-qa-log.md)** | Chốt điểm mơ hồ, edge case, phương án A/B và câu hỏi `Blocking` với PO/Dev/Partner *(ISTQB Ch.3 Shift-Left)* | Ngay trong Refinement / 3 Amigos trước khi code |

### 2. Nhóm Thiết Kế Kiểm Thử (`02-test-design/`)
| Template | Mục đích & Chuẩn ISTQB | Khi nào sử dụng? |
| --- | --- | --- |
| **[Test Scenario & Exploratory Charter](02-test-design/test-scenario.md)** | High-level test conditions (*WHAT to test*) + Charter khám phá có timebox *(ISTQB Ch.1.4 & 4.4)* | Duyệt nhanh độ phủ đầu Sprint; khám phá UX/edge case |
| **[Test Case (Chi tiết & BDD Agile)](02-test-design/test-case.md)** | Low-level reproducible steps, EP/BVA/Decision Table, Expected Source, Independent Oracle & Cleanup *(ISTQB Ch.4)* | Luồng P0/P1, tích hợp phức tạp, UAT/Audit |
| **[Test Checklist](02-test-design/test-checklist.md)** | Danh mục kiểm nhanh theo rủi ro (Auth, Security, Data, Cross-Browser, Rollback) *(ISTQB Ch.4.4.3)* | Smoke, Regression nhanh, Pre-Release Gate |

### 3. Nhóm Quản Lý Lỗi (`03-defect-and-execution/`)
| Template | Mục đích & Chuẩn ISTQB | Khi nào sử dụng? |
| --- | --- | --- |
| **[Bug Report](03-defect-and-execution/bug-report.md)** | Báo lỗi tái hiện ngay lần đầu: Steps, Expected vs Actual, cURL/DB/Trace đã che secret, Severity vs Priority *(ISTQB Ch.5.5)* | Mọi defect phát hiện trong quá trình kiểm thử |

### 4. Nhóm Báo Cáo Kiểm Thử (`04-reporting/`)
| Template | Mục đích & Chuẩn ISTQB | Khi nào sử dụng? |
| --- | --- | --- |
| **[Manual Test Report](04-reporting/manual-test-report.md)** | Tiến độ thực thi thủ công theo P0/P1/P2, RAG status, Exploratory & Blocker cần gỡ *(ISTQB Progress Report)* | Cuối ngày / giữa Sprint / cuối mỗi Cycle |
| **[Automation Test Report](04-reporting/automation-test-report.md)** | Kết quả CI/CD, tách bạch **First-Pass vs Flaky (Retry-Pass)**, phân loại 4 nhóm lỗi & xu hướng *(ISTQB Ch.6)* | PR Gate, Nightly Regression, Weekly Health |
| **[Performance Test Report](04-reporting/performance-test-report.md)** | Đối chiếu SLO với **`p50/p90/p95/p99`**, RPS, Error Rate, giám sát tài nguyên Server/DB & Bottleneck *(ISO 25010)* | Trước Flash Sale, thay đổi DB/kiến trúc, hệ thống tải cao |
| **[Test Completion / Release Report](04-reporting/test-completion-report.md)** | Tổng hợp Manual + Auto + DB + Perf, đánh giá Exit Criteria, **Residual Risks** & Sign-Off **Go / No-Go** *(ISTQB Ch.5.3.2)* | Trước khi Go-Live Release / kết thúc Epic lớn |

### 5. Nhóm Quản Trị Chất Lượng & Ra Quyết Định Cấp Senior (`05-senior-governance/`)
| Template | Mục đích & Chuẩn tham chiếu | Khi nào sử dụng? |
| --- | --- | --- |
| **[Automation ROI Decision Matrix](05-senior-governance/automation-roi-decision-matrix.md)** | Chấm điểm **Nên / Không nên Automate** (Risk × Repeat × Stability × Observability vs Build/Maint Cost) *(ISTQB Ch.6 & CT-TAE)* | Lập kế hoạch Automation hàng quý / đầu Major Epic |
| **[Release Go / No-Go Decision Brief](05-senior-governance/release-go-no-go-brief.md)** | Bản điều hành 1 trang: Blast Radius, Feature Flag, Canary `1%→5%→25%`, Kill-Switch, Rollback & Residual Risk Owners *(ISO 29119-3)* | Họp Go/No-Go 15 phút dưới áp lực deadline release lớn |
| **[Engineering Quality Metrics Framework](05-senior-governance/quality-metrics-framework.md)** | Hệ chỉ số thực chất (DER, CFR, MTTR, Flaky Rate, CI `p50/p95`, Honest Coverage `D/N · A/N · V/N · VA/A`) & chống Goodhart's Law *(ISO 25010 / DORA)* | Review sức khỏe chất lượng hàng tháng / hàng quý |
| **[Shift-Left Design & RFC Review Checklist](05-senior-governance/design-and-rfc-review-checklist.md)** | Rà soát RFC trước khi code: Testability, Observability/PII, Expand-and-Contract DB, Idempotency, Fallback & Authz *(ISTQB Ch.3)* | Technical Refinement / Architecture Review trước Sprint |
| **[Blameless QA Incident Post-Mortem](05-senior-governance/incident-post-mortem-template.md)** | Phân tích sự cố không đổ lỗi: Timeline + JSON trace log, 5-Whys, **"Why Did Our Tests Miss This?"** & Verification Guards *(ISTQB Ch.5.5)* | Trong vòng 48 giờ sau mọi sự cố SEV-1 / SEV-2 |
| **[Automation PR & Test Code Review Rubric](05-senior-governance/pr-and-automation-review-rubric.md)** | Thang chấm 6 chiều chặn False-Green, `waitForTimeout`, rò rỉ Secret/PII & mentoring Junior/Mid QA *(ISTQB Ch.3 & Ch.6)* | Mọi PR thêm/sửa Playwright, API, DB Automation |

### 6. Hướng Dẫn Lựa Chọn & Tùy Biến (`guides/`)
- **[Ma trận chọn Template theo SDLC & Quy mô Team](guides/sdlc-and-team-size-matrix.md):** Bảng quyết định chi tiết giữa Agile/Scrum, Kanban/CI-CD, Waterfall/V-Model, Fintech/Outsourcing và từ Solo QA đến Enterprise + sơ đồ quyết định nhanh.

---

## Tư Duy QA Middle / Senior Thể Hiện Trong Bộ Template

- **Không chạy theo số lượng & "xanh giả":** Mọi báo cáo đều tách rõ `Executed` vs `Planned`, `Passed (1st try)` vs `Flaky (Retry-Pass)`, `Designed (D/N)` vs `Automated (A/N)` vs `Verified (V/N)`.
- **Expected Result luôn có nguồn & Oracle độc lập:** Gắn nguồn PRD/OpenAPI/Q&A Log và kiểm chứng side effect (DB, tồn kho, payment ledger) thay vì chỉ tin HTTP status.
- **Tư duy Performance & Observability bài bản:** Dùng Percentiles (`p95/p99`) đối chiếu SLO đã chốt, kết hợp dữ liệu Client-side + Server-side (DB lock/pool) và kiểm tra chính Load Generator không bị nghẽn.
- **Bảo mật dữ liệu (Secret & PII Hygiene):** Mọi mẫu Bug Report, Trace, cURL và Report đều quy định che `<REDACTED>` cho token, mật khẩu và thông tin cá nhân khách hàng.

### 3 Hiểu Lầm Phổ Biến Về Tài Liệu QA (Và Cách Repo Này Giải Quyết)

1. **"Làm Agile thì khỏi cần viết tài liệu!"** → *Sai.* Agile không cấm tài liệu — Agile ghét tài liệu **nặng nề, lỗi thời và không ai đọc**. Một bản Q&A Log gọn, 10 dòng Test Scenario duyệt đầu sprint hay 1 Release Checklist 20 mục chỉ tốn 30 phút nhưng cứu cả team khỏi hàng giờ cãi nhau cuối sprint.
2. **"Cứ báo 98% PASS là yên tâm Go-Live!"** → *Nguy hiểm.* Nếu 2% thất bại rơi đúng vào luồng thanh toán P0 hoặc 15% trong số "PASS" thực chất là `Flaky (Retry-Pass)`, con số 98% đang đánh lừa lãnh đạo. Mọi mẫu report trong repo đều ép tách rõ theo **Ưu tiên (P0/P1/P2)** và **First-Pass vs Flaky**.
3. **"Cóp đại template 10 trang trên mạng về điền cho đủ ô!"** → *Phản tác dụng.* Mỗi mô hình (Startup Solo QA vs Agile 5 QA vs Fintech Enterprise) có khẩu vị tài liệu khác nhau — hãy mở ngay [Ma trận chọn Template theo SDLC & Quy mô Team](guides/sdlc-and-team-size-matrix.md) để chọn đúng thứ team bạn thực sự cần.

---

## Kiểm Chứng Tự Động Cấu Trúc Repo

Repo đi kèm script Node.js built-in (0 dependencies) chạy tự động trên GitHub Actions để đảm bảo **không có link nội bộ bị gãy** và **100% 17 template giữ đủ cấu trúc 6 phần chuẩn**:

```bash
npm test
```

---

## Cấu Trúc Thư Mục

```text
qa-testing-templates/
├── .github/workflows/verify.yml              # CI tự động kiểm tra cấu trúc & liên kết
├── 01-planning-and-strategy/
│   ├── test-strategy.md                      # Chiến lược kiểm thử dài hạn
│   ├── test-plan.md                          # Kế hoạch kiểm thử theo Release/Epic
│   └── stakeholder-qa-log.md                 # Bảng Q&A làm rõ yêu cầu với Stakeholder
├── 02-test-design/
│   ├── test-scenario.md                      # Kịch bản kiểm thử & Exploratory Charter
│   ├── test-case.md                          # Test case chi tiết (ISO 29119-3) & BDD Agile
│   └── test-checklist.md                     # Checklist kiểm nhanh theo rủi ro
├── 03-defect-and-execution/
│   └── bug-report.md                         # Bug report + Ma trận Severity vs Priority
├── 04-reporting/
│   ├── manual-test-report.md                 # Báo cáo tiến độ Manual Testing
│   ├── automation-test-report.md             # Báo cáo CI/CD Automation & Flaky Triage
│   ├── performance-test-report.md            # Báo cáo Hiệu năng (SLO, p95/p99, Bottleneck)
│   └── test-completion-report.md             # Báo cáo Tổng kết & Sign-Off Go/No-Go
├── 05-senior-governance/
│   ├── automation-roi-decision-matrix.md     # Ma trận ROI quyết định Nên / Không nên Automate
│   ├── release-go-no-go-brief.md             # Bản điều hành 1 trang Go / No-Go & Rollout Guardrails
│   ├── quality-metrics-framework.md          # Hệ thống chỉ số kỹ thuật (DER, CFR, MTTR, Flaky, Coverage)
│   ├── design-and-rfc-review-checklist.md    # Checklist Shift-Left review RFC / Technical Design
│   ├── incident-post-mortem-template.md      # Phân tích sự cố Blameless & lấp lỗ hổng kiểm thử
│   └── pr-and-automation-review-rubric.md    # Khung 6 chiều review PR Automation & mentoring QA
├── guides/
│   └── sdlc-and-team-size-matrix.md          # Ma trận chọn template theo SDLC & Quy mô team
└── scripts/
    └── validate-templates.mjs                # Validator tự động (Node.js built-in, 0 deps)
```

---

**Chuẩn & Tài liệu tham khảo gốc:** [ISTQB CTFL Syllabus v4.0.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) · [ISO/IEC/IEEE 29119-3 (Test Documentation)](https://www.iso.org/standard/79429.html) · [ISO/IEC 25010 (Software Quality Model)](https://iso25000.com/index.php/en/iso-25000-standards/iso-25010) · [OWASP API Security Top 10:2023](https://api-security.owasp.org/editions/2023/en/0x11-t10/)
