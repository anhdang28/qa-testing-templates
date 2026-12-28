# Template: Test Strategy

> **Standard Reference:** ISTQB CTFL v4.0.1 (Chapter 5 — Test Planning & Risk-Based Testing) · ISO/IEC/IEEE 29119-3 (Organizational Test Strategy).  
> **When does this template save you?** When developers keep throwing defects over the wall at the end of the sprint, the PO asks *"why waste time testing APIs instead of just clicking through the UI?"*, or every QA writes tests in their own style that nobody else understands. A **Test Strategy** is a concise "quality constitution" that aligns the entire team up front on **test layers, tooling, ownership boundaries, and Quality Gates** — remaining stable across multiple releases.

> [!NOTE]
> **Quick Distinction — Test Strategy vs Test Plan:**
> - **Test Strategy** answers *"What testing philosophy, test layers, tools, and quality standards do we follow?"* (stable for 6–12 months across releases).
> - **[Test Plan](test-plan.md)** answers *"For this specific release/project X, who tests what, when, in which environment, and what are the Go/No-Go criteria?"* (updated per release/sprint).

---

## 1. Production-Ready Template (Copy-Paste Ready)

```markdown
# Test Strategy — <Product / System Name>

| Attribute | Details |
| --- | --- |
| Version | v1.0 |
| Owner | <QA Lead / Principal QA> |
| Approvers | <Engineering Manager / Head of Product / CTO> |
| Scope | <Web, Mobile, Backend Services, Payment Integrations...> |
| Review Cadence | <Every 6 months or upon major architectural shifts> |

## 1. Quality Objectives & Core Principles
- Business outcomes to protect (e.g., zero billing discrepancies, zero customer data leaks, >= 99.9% uptime).
- Testing principles (Shift-left from refinement, risk-based testing, testing shows the presence of defects, never rely on a standalone pass percentage).

## 2. Test Layering & Distribution (Test Pyramid / Trophy)
| Test Layer | Objective | Tooling | Accountability (RACI) | Execution Frequency |
| --- | --- | --- | --- | --- |
| Unit / Component | Pure business logic, validation, boundaries | <Jest / Vitest / node:test / JUnit> | Dev (QA reviews risk) | Every commit / PR |
| API / Integration / Contract | HTTP contracts, auth/BOLA, DB transactions, idempotency | <Playwright API / Postman / Pact> | QA + Dev | Every PR + Nightly |
| UI End-to-End (E2E) | Critical cross-layer user journeys | <Playwright / Cypress> | QA Automation | Smoke on PR + Nightly |
| Non-Functional (Perf / Security) | Load SLOs (p95/p99), OWASP API Top 10 | <k6 / JMeter / OWASP ZAP> | QA / SRE / SecOps | Pre-major release / periodic |
| Exploratory / Manual | New workflows, UX, edge cases outside spec | Session-based Charter | QA Manual / Product | Within sprint |

## 3. Risk Management Strategy (Risk-Based Testing — ISTQB)
- Risk formula: **Risk Level = Impact (Business Damage) × Likelihood (Probability of Occurrence)**.
- Effort allocation rules by risk tier (P0/High → P1/Medium → P2/Low).

## 4. Test Environment & Test Data Strategy
- Environment tiers: Local → Dev/CI Ephemeral → Staging → Production (read-only Smoke/Canary).
- Data isolation rules (test-scoped fixtures / Run ID namespacing / teardown in `finally`).
- Data privacy: strictly prohibit copying production PII to staging without anonymization/masking.

## 5. Defect Management & Flaky Test Policy
- Severity (technical/business damage) vs Priority (urgency to fix) definitions.
- SLA rules for Blocker/Critical defects and a Quarantine workflow for flaky tests (linked ticket, owner, fix deadline).

## 6. Quality Gates (CI/CD & Release)
- PR Gate: Lint + Unit + API Smoke + Security scan.
- Nightly Gate: Full API Regression + Browser E2E + Contract checks.
- Release Gate: 0 Open Critical/Blocker bugs, completed reconciliation & documented Residual Risk sign-off.

## 7. Quality Metrics (Zero Vanity Metrics)
- Defect Escape Rate (production leaks), Change Failure Rate, Flaky Rate, CI Feedback Time, Honest Requirement Coverage (separating Designed / Automated / Verified).
```

---

## 2. Filled Real-World Example (MiniShop E-Commerce Platform)

> *Reference example grounded in the **MiniShop ↔ Wallet ABC** e-commerce platform (aligned across the portfolio suite).*

### Test Strategy — MiniShop Platform (v1.2)
- **Owner:** QA Lead · **Approvers:** Engineering Manager & Head of Product · **Review Cadence:** Quarterly.

#### 1. Quality Objectives
1. **Financial & Inventory Integrity:** Zero pricing calculation errors, zero double-charges on retries, and zero negative inventory across P0 Checkout & Payment flows.
2. **Access Control Security:** Strictly block BOLA/IDOR (User A reading/canceling User B's orders), RBAC privilege escalation, and client-side price tampering (Mass Assignment).
3. **Fast CI Feedback:** Keep the Fast PR Gate under 5 minutes so quality checks never bottleneck team delivery velocity.

#### 2. Test Layering & Accountability

| Layer | MiniShop Scope | Tooling | Owner | Gate |
| --- | --- | --- | --- | --- |
| **Unit** | Cart pricing math, `quantity` coercion, order state machine | `node:test` | Dev | Mandatory on every PR |
| **API & DB** | 20 endpoints (auth, cart, order idempotency, HMAC webhooks, SQL rollback audits) | Playwright API + Newman + SQLite/PG | QA | Mandatory on every PR (`smoke`) & Nightly (`full`) |
| **UI E2E** | Only 8 representative journeys: checkout, double-click submit, `503` error recovery | Playwright Chromium | QA | Smoke on PR + Full on Nightly |
| **Performance** | `GET /products` & `POST /orders` under Flash Sale peak load (200 RPS) | k6 | QA Perf + SRE | Before every major campaign / DB schema change |
| **Exploratory** | Multi-tab edge cases, browser refresh mid-checkout, mobile viewport UX | 30-min Charter | QA | Every new feature story |

#### 3. Risk-Based Effort Allocation (ISTQB)
- **High Risk (P0 — Payments, Idempotency, Inventory, Auth/BOLA):** 100% designed with EP/BVA/Decision Tables/State Transitions + Automated at API/DB layer + Independent side-effect oracle (order count audit, ledger, stock) + Must pass before release.
- **Medium Risk (P1 — Catalog Paging, Filters, Profile):** API Automation + in-sprint Manual Exploratory testing.
- **Low Risk (P2 — UI Copy, Cosmetics):** Quick exploratory sweep; never write brittle E2E automation.

#### 4. Data Isolation & Flaky Policy
- **Data Isolation:** Parallel workers never share accounts or SKUs; all test resources use a `qa-<runId>-` prefix and clean up inside `finally`.
- **Flaky Policy:** Tests passing only on retry are tracked separately as `flaky (retry-pass)` and **never** counted as 100% healthy. Any test flaking > 3 times/week gets a tracked ticket with an assigned owner to resolve within the sprint.

---

## 3. Best Practices & Anti-Patterns to Avoid

| Best Practice (Do) | Anti-Pattern (Avoid) |
| --- | --- |
| Keep it concise (2–4 pages), focusing on **technical decisions and ownership boundaries** | Writing a 40-page textbook copy-paste that nobody ever opens |
| Push validation and boundary checks down to **Unit & API**, keeping UI E2E lean | Stuffing 500 validation cases into Selenium/Playwright UI tests, creating slow flaky suites |
| Mandate **Independent Oracles** (verify DB/Ledger/Stock) rather than trusting HTTP `200`/`201` alone | Setting vague goals like *"achieve 100% test coverage"* with no denominator |
| Assign an explicit **Owner** to every test layer and every Quality Gate | Treating quality as QA's sole job while developers skip unit tests |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| Context | Recommendation | Why? |
| --- | --- | --- |
| **Startup / Solo QA (1 QA)** | **Lean (1 page)** | Only needs 1 page locking in test layers, tools, environments, and Definition of Done. Don't spend a week writing a long document. |
| **Agile / Scrum Team (2–5 QA, 1 product)** | **Mandatory (2–3 pages)** | Keeps Dev, QA, and PO aligned on quality bars, eliminating sprint-by-sprint debates over *"who tests this and when do we automate it?"* |
| **Multi-Squad / Microservices / Enterprise** | **Mandatory (Detailed + Versioned)** | Essential to standardize contract testing, cross-team CI gates, PII/Security policies, and cross-service reconciliation. |
| **Waterfall / V-Model / Regulated (Fintech, Healthcare)** | **Mandatory & Formally Signed Off** | Serves as an audit artifact proving compliance with quality management standards (ISO 29119 / PCI-DSS / HIPAA). |

---

## 5. Self-Review Checklist Before Sharing

- [ ] Is it clearly distinguished from the release-specific schedule in the [Test Plan](test-plan.md)?
- [ ] Are test layers (Unit / API / UI / Perf / Exploratory) and accountability (RACI) explicitly defined?
- [ ] Does it cover test data strategy, PII protection, and flaky test governance?
- [ ] Have both the Dev Lead and Product Owner reviewed and signed off on it?

---

[🏠 Home](../README.md) · [Next: Test Plan →](test-plan.md) · [SDLC & Team Size Matrix →](../guides/sdlc-and-team-size-matrix.md)
