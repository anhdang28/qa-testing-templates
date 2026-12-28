# Template: Automation ROI Decision Matrix

> **Standards Reference:** ISTQB CTFL v4.0.1 (Chapter 6 — Test Automation Risks & Benefits) · ISTQB CT-TAE (Test Automation Strategy) · ISO/IEC/IEEE 29119-2 (Risk-Based Test Prioritization).  
> **When does this template save you?** When a PM or executive demands *"Automate 100% of our test cases to save time!"*, or when your UI suite bloats to 400 tests taking 45 minutes with 20 flaky failures every day — costing more to maintain than manual testing. The **Automation ROI Decision Matrix** equips Senior QA with transparent, quantitative evidence showing which features deliver **high automation ROI**, which should **reuse/extend existing suites**, and which must **deliberately remain Manual/Exploratory** to protect the team's engineering budget.

> [!IMPORTANT]
> **Senior QA's Golden Rules on Automation ROI:**
> - **Test automation is a Software Engineering Investment, not a zero-cost asset.** A test case that takes 2 hours to write but requires 15 minutes of locator fixes every sprint due to UI churn is a **net loss (Negative ROI)**.
> - **Saying "DO NOT automate" backed by quantitative rationale** is a hallmark of Senior QA maturity — not reluctance to write code.

```mermaid
flowchart LR
    F["Candidate Feature"] --> S{"Requirements / UI Stable?"}
    S -->|"Unstable (Draft Spec)"| D["Defer (Wait for Spec Lock)"]
    S -->|"Stable"| R["Score Value (1-5) vs Cost (1-5)"]
    R --> V1{"ROI Score >= 1.6 or High Risk?"}
    V1 -->|"Yes (No Existing Suite)"| AN["Automate Now (Prioritize P0/P1)"]
    V1 -->|"Yes (Harness Exists)"| RE["Reuse and Extend (Expand Fixtures)"]
    V1 -->|"No (ROI < 1.2 or Rare Execution)"| KM["Keep Manual / Exploratory"]
```

---

## 1. Production-Ready Template (Copy-Paste Ready)

```markdown
# Automation ROI Decision Matrix — <Product Name / Quarter / Release>

| Attribute | Details |
| --- | --- |
| **Owner** | `<Senior QA / Automation Lead>` |
| **Co-Reviewers** | `<Engineering Lead / Product Owner>` |
| **Evaluation Scope** | `<List of Epics / Modules / Sprints>` |
| **Review Cadence** | `<Quarterly or at the start of every Major Epic>` |
| **Target Maintenance Budget** | `<Example: <= 15% of QA capacity/sprint for maintenance & flaky triage>` |

## 1. Quantitative Scoring Rubric (Scale 1 to 5)

### A. Value Score (Total Weight = 100%)
| Criterion | Weight | Score 1 (Low) | Score 3 (Medium) | Score 5 (Very High) |
| --- | :---: | --- | --- | --- |
| **1. Business Risk** | 35% | Cosmetic defect, zero revenue impact | Impacts secondary flow, workaround exists | Financial loss, data corruption, security breach, P0 outage |
| **2. Repeat Frequency** | 25% | Executed once or once per quarter | Executed every release / bi-weekly | Executed on every PR / daily nightly run |
| **3. Stability (Spec & UI)** | 20% | Design/spec changes almost weekly | Stable per quarter, rare contract changes | Core business logic / API contract highly stable |
| **4. Observability & Oracle** | 20% | Subjective judgment (visual polish, smoothness) | Requires partial third-party stub/mock | Deterministic assertion via API response, DB state, ledger |

### B. Cost Score (Total Weight = 100%)
| Criterion | Weight | Score 1 (Very Low) | Score 3 (Medium) | Score 5 (Very High) |
| --- | :---: | --- | --- | --- |
| **1. Initial Build Effort** | 40% | < 2 hours, helpers/fixtures already exist | 1–2 days, requires new helper utilities | > 4 days, requires complex harness/stub infrastructure |
| **2. Maintenance & Flaky Risk** | 40% | Unit/API layer, rarely breaks, deterministic | Stable UI with `data-testid` hooks | High UI churn, third-party or timing dependencies |
| **3. Test Data & Env Complexity** | 20% | Self-isolated via API seed/cleanup | Requires DB script or snapshot restore | Requires manual data setup on external environments |

### C. Decision Rules (`ROI Ratio = Value Score / Cost Score`)
| Verdict | Criteria | Concrete Action |
| --- | --- | --- |
| **`Automate Now`** | `ROI >= 1.6` **OR** (`Risk = 5` and `Stability >= 3`) | Schedule in current sprint at the lowest effective test layer (Unit → API/DB → UI Smoke) |
| **`Reuse & Extend`** | `1.2 <= ROI < 1.6` and test harness/fixtures already exist | Add boundary/negative cases to the existing suite; do not build a new framework |
| **`Keep Manual / Exploratory`** | `ROI < 1.2` **OR** (`Repeat Frequency <= 2` and `Risk <= 3`) **OR** subjective UX validation | Cover via Exploratory Charter / Checklist; document explicit rationale for not automating |
| **`Defer`** | `Stability <= 2` (spec in flux) or missing testability hooks | Postpone automation; open a Dev ticket for hooks/spec lock, then re-score |

## 2. Candidate Scoring Matrix
| ID | Feature / Flow | Target Layer | Risk (35%) | Freq (25%) | Stab (20%) | Obs (20%) | **Value** | Build (40%) | Maint (40%) | Data (20%) | **Cost** | **ROI** | Verdict |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `AUTO-01` | `<Flow Name>` | API + DB | 5 | 5 | 5 | 5 | 5.00 | 2 | 1 | 2 | 1.60 | **3.13** | `Automate Now` |

## 3. Do-Not-Automate Log (Deliberate Exclusions)
| ID | Item | Quantitative Rationale | Alternative Quality Safeguard | Next Review Date |
| --- | --- | --- | --- | :---: |
| `<ID>` | `<Item Name>` | `<High maintenance cost / low frequency / subjective UX>` | `<20-min Exploratory Charter / Pre-Release Checklist>` | `<YYYY-MM-DD>` |
```

---

## 2. Filled Real-World Example (MiniShop ↔ Wallet ABC — Q1 Automation Plan)

> *Context:* The MiniShop QA team (3 QAs, 12 Devs) is preparing for Q1 releases (Flash Sale, Wallet ABC integration, Tiered Coupons). The PO proposes *"automating all 8 major features."* Senior QA applies the ROI Matrix to allocate capacity effectively, keeping the CI PR Gate under 5 minutes and maintenance overhead below 15%.

### Scoring Matrix for 8 Real MiniShop Candidates

| ID | Feature / Flow | Target Layer | Risk (35%) | Freq (25%) | Stab (20%) | Obs (20%) | **Value** | Build (40%) | Maint (40%) | Data (20%) | **Cost** | **ROI** | Verdict |
| --- | --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| `MS-01` | `POST /orders` Idempotency & Double-Charge Prevention | API + DB | 5 | 5 | 5 | 5 | **5.00** | 2 | 1 | 2 | **1.60** | **3.13** | **`Automate Now`** |
| `MS-02` | BOLA / IDOR Cross-User Order Access & Price Mass Assignment | API Security | 5 | 5 | 5 | 5 | **5.00** | 2 | 1 | 1 | **1.40** | **3.57** | **`Automate Now`** |
| `MS-03` | Wallet ABC HMAC Webhook & Out-of-Order / Duplicate Callbacks | API + DB | 5 | 5 | 4 | 5 | **4.80** | 3 | 2 | 2 | **2.40** | **2.00** | **`Automate Now`** |
| `MS-04` | Checkout E2E Flow + Stubbed Wallet ABC Redirect (1 happy + 1 fail) | UI Smoke | 5 | 4 | 4 | 4 | **4.35** | 3 | 3 | 3 | **3.00** | **1.45** | **`Reuse & Extend`** |
| `MS-05` | Product Search, Pagination & Multi-Filter Queries | API Contract | 3 | 4 | 4 | 5 | **3.85** | 2 | 2 | 2 | **2.00** | **1.93** | **`Reuse & Extend`** |
| `MS-06` | Flash Sale Countdown Banner, Animations & Responsive Layout | Manual UX | 2 | 2 | 1 | 2 | **1.80** | 4 | 5 | 2 | **4.00** | **0.45** | **`Keep Manual / Exploratory`** |
| `MS-07` | Quarterly Partner CSV Import on Internal Back-Office Portal | Manual Checklist | 3 | 1 | 3 | 4 | **2.70** | 4 | 3 | 4 | **3.60** | **0.75** | **`Keep Manual / Exploratory`** |
| `MS-08` | Loyalty Tier System v2.6 (Spec Still Under Discussion) | Unassigned | 4 | 4 | 1 | 3 | **3.20** | 4 | 5 | 3 | **4.20** | **0.76** | **`Defer`** |

### Clear Rationale for 2 `Keep Manual / Exploratory` Items & 1 `Defer` Item

1. **Why is `MS-06` (Flash Sale Banner & Animations) marked `Keep Manual / Exploratory` (`ROI = 0.45`)?**
   - Marketing redesigns banner layouts, colors, and copy for every campaign (11.11, 12.12, Lunar New Year). Writing Playwright visual/DOM tests costs ~2 days and will break 100% every campaign.
   - **Alternative Safeguard:** Run a 15-minute [Test Scenario & Exploratory Charter](../02-test-design/test-scenario.md) across two viewports (Mobile 390px & Desktop 1440px) before campaign launch; underlying sale start-time logic is already protected by Unit/API tests.
2. **Why is `MS-07` (Back-Office Partner CSV Import) marked `Keep Manual / Exploratory` (`ROI = 0.75`)?**
   - Executed at most once per quarter by internal operations staff, requiring custom CSV fixtures and manual reconciliation against partner contracts. Building E2E automation costs 3 days + 1 day/quarter in maintenance, whereas executing a [Test Checklist](../02-test-design/test-checklist.md) manually takes 25 minutes/quarter (> 15 quarters to break even!).
   - **Alternative Safeguard:** Require Dev unit tests for the CSV parser and retain a structured Checklist for quarterly integration validation.
3. **Why is `MS-08` (Loyalty Tier v2.6) marked `Defer` (`ROI = 0.76`)?**
   - The PO has not finalized point-accrual rules for partial refunds (`Stability = 1`). Automating now guarantees a full rewrite. We will re-score immediately after completing the [Shift-Left Design & RFC Review](design-and-rfc-review-checklist.md).

> [!TIP]
> **Outcome of Applying the Q1 ROI Matrix:** Instead of attempting to automate all 8 candidates (estimated 26 engineering days with high flaky risk), the team focused on the 5 highest-value items (`MS-01..05`), spending only **11 engineering days**, covering **100% of P0 financial and security risks**, and keeping total PR Gate execution under **4 minutes**.

---

## 3. Best Practices & Anti-Patterns to Avoid

| Best Practice (Do) | Anti-Pattern (Avoid) |
| --- | --- |
| Push validation, boundary, and security checks down to **Unit / API / DB** layers to maximize ROI (low cost, high determinism) | Defaulting every `Automate Now` candidate to slow, brittle UI Browser E2E tests |
| Factor **6–12 months of maintenance and flaky triage overhead** into the Cost score | Counting only initial authoring hours under the illusion of *"write once, run forever"* |
| Document an explicit alternative safeguard (Exploratory / Checklist / Unit) for every `Keep Manual` item | Leaving `Keep Manual` items blank so stakeholders misinterpret them as *"untested"* |
| Re-evaluate the matrix quarterly — a `Defer` feature today may become `Automate Now` once its spec stabilizes | Scoring once and forgetting it, or using unweighted gut-feel estimates |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| SDLC Model / Team Size | How to Apply | Why? |
| --- | --- | --- |
| **Solo QA / Startup (1 QA)** | **Lightweight 4-column table (Risk, Repeat, Stability, Verdict)** right on the Kanban board | Solo QAs have razor-thin bandwidth — automating the wrong flow will cripple startup release velocity. |
| **Agile / Scrum (2–5 QAs)** | **Mandatory at the start of each Quarter / Major Epic** (reviewed with Dev Lead & PO) | Aligns the whole squad around risk-based automation rather than vanity targets like *"increase automated test count."* |
| **Multi-Squad / Enterprise (6+ QAs)** | **Standardized at Chapter/Guild level + tied to CI runtime budgets** | Prevents individual squads from bloating E2E suites that bottleneck shared CI runners and inflate cloud costs. |
| **Waterfall / Outsourcing** | **Attached to the Proposal / Test Strategy** during automation scope negotiation | Protects the delivery team from unrealistic contractual commitments like *"Automate 100% of the regression suite."* |

---

## 5. Self-Review Checklist Before Locking Your Automation Plan

- [ ] Has every `Automate Now` candidate been assigned to the **lowest effective test layer** (Unit/API/DB before UI)?
- [ ] Are there honest `Keep Manual / Exploratory` or `Defer` verdicts backed by quantitative scores rather than inflating everything to 5?
- [ ] Did the Cost score account for **Test Data Isolation/Cleanup** and **flaky maintenance overhead**?
- [ ] Does every non-automated item have an explicit alternative safeguard (Exploratory Charter / Checklist / Unit Test)?
- [ ] Have the Dev Lead and Product Owner signed off on priorities so `data-testid` and testability hooks are built for `Automate Now` items?

---

[← Test Completion Report](../04-reporting/test-completion-report.md) · [🏠 Home](../README.md) · [Next: Release Go / No-Go Brief →](release-go-no-go-brief.md)
