# Template: Test Strategy (Chiến Lược Kiểm Thử)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 5 — Test Planning & Risk-Based Testing) · ISO/IEC/IEEE 29119-3 (Organizational Test Strategy).  
> **Khi nào template này cứu bạn?** Khi đội Dev cứ đẩy hết lỗi sang cuối sprint, PO hỏi *"sao phải test API mà không bấm UI luôn cho nhanh?"*, hoặc mỗi QA viết test theo một kiểu không ai hiểu ai. **Test Strategy** là "bản hiến pháp chất lượng" ngắn gọn giúp cả team đồng thuận từ đầu về **tầng kiểm thử, công cụ, ranh giới trách nhiệm và tiêu chuẩn Quality Gate** — ít thay đổi qua từng release.

> [!NOTE]
> **Phân biệt nhanh Test Strategy vs Test Plan:**
> - **Test Strategy** trả lời *"Ta kiểm thử theo triết lý, tầng test, công cụ và tiêu chuẩn nào?"* (ổn định 6–12 tháng, áp dụng cho nhiều release).
> - **[Test Plan](test-plan.md)** trả lời *"Trong release/dự án X cụ thể này, ai test gì, khi nào, môi trường nào và điều kiện Go/No-Go là gì?"* (cập nhật theo từng release/sprint).

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# Test Strategy — <Tên Sản Phẩm / Hệ Thống>

| Thuộc tính | Nội dung |
| --- | --- |
| Phiên bản | v1.0 |
| Chủ sở hữu (Owner) | <QA Lead / Principal QA> |
| Người phê duyệt | <Engineering Manager / Head of Product / CTO> |
| Phạm vi áp dụng | <Web, Mobile, Backend Services, Payment Integrations...> |
| Chu kỳ rà soát | <Mỗi 6 tháng hoặc khi thay đổi kiến trúc lớn> |

## 1. Mục tiêu chất lượng & Nguyên tắc cốt lõi
- Mục tiêu kinh doanh cần bảo vệ (ví dụ: không sai tiền, không rò rỉ dữ liệu khách hàng, uptime >= 99.9%).
- Nguyên tắc kiểm thử (Shift-left từ refinement, Risk-based testing, Testing shows presence of defects, không dựa vào % pass đơn lẻ).

## 2. Phân tầng kiểm thử & Tỷ trọng (Test Pyramid / Trophy)
| Tầng kiểm thử | Mục tiêu | Công cụ | Người chịu trách nhiệm (RACI) | Tần suất chạy |
| --- | --- | --- | --- | --- |
| Unit / Component | Logic nghiệp vụ thuần, validation, biên | <Jest / Vitest / node:test / JUnit> | Dev (QA review risk) | Mỗi commit / PR |
| API / Integration / Contract | Contract HTTP, auth/BOLA, DB transaction, idempotency | <Playwright API / Postman / Pact> | QA + Dev | Mỗi PR + Nightly |
| UI End-to-End (E2E) | Critical user journeys xuyên tầng | <Playwright / Cypress> | QA Automation | Smoke PR + Nightly |
| Non-Functional (Perf / Security) | SLO tải p95/p99, OWASP API Top 10 | <k6 / JMeter / OWASP ZAP> | QA / SRE / SecOps | Trước release lớn / định kỳ |
| Exploratory / Manual | Nghiệp vụ mới, UX, edge case ngoài spec | Session-based Charter | QA Manual / Product | Trong sprint |

## 3. Chiến lược quản lý rủi ro (Risk-Based Testing — ISTQB)
- Công thức đánh giá: **Risk Level = Impact (Thiệt hại kinh doanh) × Likelihood (Khả năng xảy ra)**.
- Quy tắc phân bổ nỗ lực kiểm thử theo mức rủi ro (P0/High → P1/Medium → P2/Low).

## 4. Chiến lược môi trường & Dữ liệu kiểm thử (Test Environment & Data)
- Tầng môi trường: Local → Dev/CI Ephemeral → Staging → Production (Smoke/Canary read-only).
- Nguyên tắc cô lập dữ liệu (Test-scoped fixture / Namespace theo Run ID / Teardown trong `finally`).
- Bảo mật dữ liệu: cấm copy PII production sang staging khi chưa anonymize/masking.

## 5. Chiến lược Defect Management & Flaky Policy
- Quy ước Severity (mức độ hư hại) vs Priority (mức độ gấp).
- Quy tắc SLA xử lý bug blocker/critical và quy trình Quarantine test flaky (có ticket, owner, hạn fix).

## 6. Tiêu chuẩn Quality Gates (CI/CD & Release)
- PR Gate: Lint + Unit + API Smoke + Security scan.
- Nightly Gate: Full API Regression + Browser E2E + Contract.
- Release Gate: 0 Open Critical/Blocker bugs, hoàn tất đối soát & ký nhận Residual Risk.

## 7. Chỉ số đo lường chất lượng (Quality Metrics — không chạy theo vanity metrics)
- Defect Escape Rate (lỗi lọt production), Change Failure Rate, Flaky Rate, CI Feedback Time, Requirement Coverage (tách riêng Designed / Automated / Verified).
```

---

## 2. Ví Dụ Thực Tế Đã Điền (MiniShop E-Commerce Platform)

> *Ví dụ mô phỏng chuẩn mực dựa trên hệ thống bán hàng **MiniShop ↔ Ví điện tử ABC** (đồng bộ với chuỗi portfolio).*

### Test Strategy — Nền tảng MiniShop (v1.2)
- **Owner:** QA Lead · **Phê duyệt:** Engineering Manager & Head of Product · **Chu kỳ rà soát:** Hàng quý.

#### 1. Mục tiêu chất lượng
1. **Bảo toàn tài chính & tồn kho:** 0 lỗi tính sai tiền, 0 lỗi double-charge khi retry, 0 lỗi âm tồn kho trên các luồng P0 Checkout & Thanh toán.
2. **An toàn quyền truy cập:** Chặn tuyệt đối BOLA/IDOR (user A đọc/hủy đơn user B), leo thang quyền RBAC và giả mạo giá từ client (Mass Assignment).
3. **Phản hồi CI nhanh:** PR Feedback dưới 5 phút cho Fast Gate để không làm nghẽn tốc độ release của team.

#### 2. Phân tầng kiểm thử & Trách nhiệm

| Tầng | Phạm vi trên MiniShop | Công cụ | Owner | Gate |
| --- | --- | --- | --- | --- |
| **Unit** | Hàm tính giỏ hàng, ép kiểu `quantity`, state machine đơn hàng | `node:test` | Dev | Bắt buộc mọi PR |
| **API & DB** | 20 endpoint (auth, cart, order idempotency, webhook HMAC, SQL đối soát rollback) | Playwright API + Newman + SQLite/PG | QA | Bắt buộc mọi PR (`smoke`) & Nightly (`full`) |
| **UI E2E** | Chỉ 8 luồng đại diện: mua hàng, double-click checkout, xử lý lỗi `503` | Playwright Chromium | QA | Smoke trên PR + Full trên Nightly |
| **Performance** | `GET /products` & `POST /orders` ở tải cao điểm Flash Sale (200 RPS) | k6 | QA Perf + SRE | Trước mỗi chiến dịch lớn / release thay đổi DB |
| **Exploratory** | Edge case đa tab, F5 giữa checkout, trải nghiệm mobile | Charter 30 phút | QA | Mọi feature story mới |

#### 3. Phân bổ nỗ lực theo Rủi ro (ISTQB)
- **High Risk (P0 — Thanh toán, Idempotency, Tồn kho, Auth/BOLA):** 100% thiết kế bằng EP/BVA/Decision Table/State Transition + Tự động hóa API/DB + Kiểm tra side effect độc lập (audit order count, ledger, stock) + Bắt buộc xanh trước release.
- **Medium Risk (P1 — Catalog Paging, Filter, Profile):** API Automation + Manual Exploratory theo sprint.
- **Low Risk (P2 — Copy UI, Cosmetic):** Exploratory nhanh, không viết E2E automation cứng dễ vỡ.

#### 4. Chính sách Dữ liệu & Flaky
- **Data Isolation:** Không dùng chung tài khoản/SKU giữa các worker song song; mọi resource test gắn tiền tố `qa-<runId>-` và dọn sạch trong `finally`.
- **Flaky Policy:** Test xanh sau retry được ghi nhận riêng là `flaky (retry-pass)`, **không** tính là 100% ổn định. Test flaky > 3 lần/tuần phải mở ticket có owner xử lý trong sprint.

---

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| Viết ngắn gọn (2–4 trang), tập trung vào **quyết định kỹ thuật & ranh giới trách nhiệm** | Viết 40 trang lý thuyết chép từ giáo trình khiến không ai đọc |
| Đẩy tối đa validation/biên xuống tầng **Unit & API**, giữ tầng UI E2E gọn nhẹ | Nhồi 500 case validation vào UI Selenium/Playwright gây chậm và flaky |
| Quy định rõ **Oracle độc lập** (kiểm DB/Ledger/Stock) thay vì chỉ check HTTP `200`/`201` | Đặt mục tiêu mơ hồ kiểu *"đạt 100% test coverage"* không có mẫu số |
| Gắn **chủ sở hữu (Owner)** cho từng tầng kiểm thử và từng Quality Gate | Coi chất lượng là việc riêng của QA, Dev không cần viết Unit test |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Tiêu chí | Mức độ khuyến nghị | Giải thích (Vì sao?) |
| --- | --- | --- |
| **Startup / Solo QA (1 QA)** | **Rút gọn (1 trang)** | Chỉ cần 1 trang chốt: tầng test, công cụ, môi trường, định nghĩa Done. Không tốn tuần viết văn bản dài. |
| **Team Agile / Scrum (2–5 QA, 1 sản phẩm)** | **Bắt buộc (2–3 trang)** | Giúp Dev, QA, PO cùng chung chuẩn chất lượng, tránh tranh cãi *"case này ai test, khi nào chạy automation?"* mỗi sprint. |
| **Multi-Squad / Microservices / Enterprise** | **Bắt buộc (Chi tiết + Versioned)** | Cần thống nhất contract testing, CI gates liên team, chính sách PII/Security và chuẩn đối soát liên service. |
| **Waterfall / V-Model / Ngành chặt (Fintech, Y tế)** | **Bắt buộc & Ký duyệt chính thức** | Là tài liệu kiểm toán (audit artifact) chứng minh tuân thủ quy trình chất lượng (ISO 29119 / PCI-DSS / HIPAA). |

---

## 5. Checklist Tự Review Trước Khi Ban Hành

- [ ] Đã phân biệt rõ ràng không bị nhầm lẫn với lịch trình cụ thể của [Test Plan](test-plan.md)?
- [ ] Có phân bổ rõ tầng test (Unit / API / UI / Perf / Exploratory) và người chịu trách nhiệm (RACI)?
- [ ] Đã đề cập chiến lược dữ liệu test, bảo mật PII và quy tắc xử lý Flaky test?
- [ ] Có sự đồng thuận (sign-off) của cả đại diện Dev Lead và Product Owner?

---

[🏠 Trang chủ](../README.md) · [Đọc tiếp: Test Plan →](test-plan.md) · [Ma trận chọn Template theo SDLC →](../guides/sdlc-and-team-size-matrix.md)
