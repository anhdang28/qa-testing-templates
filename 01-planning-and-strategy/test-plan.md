# Template: Test Plan

> **Standard Reference:** ISTQB CTFL v4.0.1 (Chapter 5.1 — Test Planning) · ISO/IEC/IEEE 29119-3 (Project / Release Test Plan).  
> **When does this template save you?** Two hours before Go-Live, someone suddenly asks *"Wait, didn't you test refunds on the mobile app?"* — even though mobile wasn't part of this release. A sharp **Test Plan** locks in `In-Scope / Out-of-Scope`, risks, schedule, and Go/No-Go criteria up front, shielding QA from scope creep and last-minute blame games.

> [!IMPORTANT]
> Per ISTQB, **Test Planning is not a one-and-done ceremony** — a Test Plan is a *living document* updated whenever scope shifts, new risks emerge, or actual execution diverges from the schedule.

---

## 1. Production-Ready Template (Copy-Paste Ready)

```markdown
# Test Plan — <Release / Epic / Project Name>

| Attribute | Details |
| --- | --- |
| Version & Last Updated | v1.0 · YYYY-MM-DD |
| Requirements Link (PRD / Epic / RFC) | <Jira Epic / Spec vX.Y Link> |
| Referenced Test Strategy | <Product Test Strategy Link> |
| Author / Approvers | <QA Owner> / <PM, Eng Lead, QA Lead> |
| Target Go-Live | <YYYY-MM-DD> |

## 1. Test Objectives
- List 3–5 concrete objectives this test cycle must verify before release.

## 2. Test Scope
### 2.1 In-Scope
- New features: <...>
- Impacted areas requiring regression: <...>
- Test types: Functional (Manual/API/UI), DB Integrity, baseline Security, Performance (if applicable).

### 2.2 Out-of-Scope (Explicitly Excluded & Rationale)
- <Item A> — Rationale: <no code changes / deferred to Phase 2 / owned by another team>.

## 3. Risk Analysis & Mitigation Plan (Product & Project Risks)
| ID | Risk Type | Description | Impact | Likelihood | Mitigation Action | Owner |
| --- | --- | --- | :---: | :---: | --- | --- |
| R-01 | Product | <Incorrect billing / duplicate orders on retry> | High | Medium | <Prioritize P0 idempotency tests + DB audit> | QA |
| R-02 | Project | <Third-party wallet sandbox delivered late> | High | High | <Use mock/fake wallet for failure paths first; set sandbox cutoff at T-3 days> | Dev/PM |

## 4. Test Environment, Tools & Data
- **Environment:** Staging (`https://staging.minishop.test`), Build/Branch `<...>`, Browser/OS matrix `<Chrome, Safari iOS...>`.
- **Test Data:** Dedicated test accounts (Buyer/Admin), isolated SKUs, data reset procedure.
- **Tooling:** Jira/Xray, Playwright, Postman/Newman, k6, GitHub Actions.

## 5. Entry, Suspension & Exit Criteria
- **Entry Criteria (Ready to Start Testing):**
  - Spec/Contract frozen and all P0 questions resolved in the Stakeholder Q&A Log.
  - Dev implementation complete, Unit tests PASS >= threshold, Staging deploy succeeded & Smoke tests green.
- **Suspension & Resumption Criteria:**
  - Suspend testing if Staging is down > 2 hours or a Blocker breaks > 50% of core flows (e.g., Login/Checkout broken).
  - Resume once Dev deploys a fix and Smoke tests confirm stability.
- **Exit Criteria (Ready to Recommend Go-Live):**
  - 100% of P0 test cases executed and PASS (with evidence; excludes uninvestigated retry-passes).
  - >= 95% of P1 test cases PASS; 0 open Critical/Blocker defects.
  - Every remaining Medium/Low defect has a tracked ticket, workaround, and written Residual Risk sign-off from PM/PO.

## 6. Schedule & Resource Allocation
| Phase | Timeline | Deliverables | Owner |
| --- | --- | --- | --- |
| Refinement & Test Analysis | Day 1–2 | Q&A Log, Test Scenarios | QA + PO + Dev |
| Test Design & Automation Prep | Day 3–4 | Test Cases, Checklists, API/UI scripts | QA |
| Test Execution (Cycle 1 & Bug Fixes) | Day 5–7 | Bug Reports, Daily Progress Report | QA + Dev |
| Regression, Perf & Sign-Off | Day 8–9 | Test Completion Report (Go/No-Go) | QA Lead + PM |

## 7. Test Deliverables
- Stakeholder Q&A Log, Test Scenarios/Cases/Checklists, Automated Test Suite PR, Bug Reports, Execution Reports (Manual/Auto/Perf), Test Completion Report.
```

---

## 2. Filled Real-World Example (Release v2.4 — MiniShop ↔ Wallet ABC Integration)

### Test Plan — Release v2.4: Wallet ABC Payment Integration
- **PRD / Contract:** `PRD-240 (v1.3)` · **API Contract:** `MiniShop-WalletABC-OpenAPI v1.1` · **Target Go-Live:** `2026-12-18`.

#### 1. Scope
- **In-Scope:**
  - Create `POST /payments/intents`, receive & verify HMAC-SHA256 `POST /webhooks/wallet-abc`, transition states `PENDING_PAYMENT → PAID / FAILED`, reconcile `orders` ↔ `payments` ledgers.
  - Full regression of legacy Checkout flows (`POST /orders`, idempotency, inventory deduction, canceling pending orders).
- **Out-of-Scope:**
  - Partial Refunds — deferred to Release v2.5.
  - Native Mobile App performance (feature flag remains disabled on Mobile for v2.4).

#### 2. Key Risks

| ID | Type | Risk | Impact | Likelihood | Mitigation |
| --- | --- | --- | :---: | :---: | --- |
| `R-01` | Product | Wallet ABC delivers a duplicate webhook, inserting 2 payment ledger rows | High | High | Automate duplicate `eventId` tests + assert `UNIQUE(provider_reference)` in DB |
| `R-02` | Product | Buyer cancels an order right as Wallet ABC captures funds (race condition) | High | Medium | Lock in `CANCELLED ↔ PAID` state machine with PO before coding; run race tests on staging |
| `R-03` | Project | Wallet ABC sandbox is only online during business hours and goes down for weekend maintenance | Medium | High | Test webhook verification logic in CI via fake signing fixtures; schedule sandbox runs Tue–Thu |

#### 3. Concrete Entry & Exit Criteria
- **Entry:** All 5 open questions resolved in the [Stakeholder Q&A Log](stakeholder-qa-log.md); PR passes GitHub Actions `Fast smoke checks` + `Regression suite`; Staging seeded with isolated `SKU-RED` inventory.
- **Exit:** 100% of 18 P0 cases (Auth, Checkout Idempotency, Webhook Signature/Replay/Duplicate, DB Reconciliation) PASS; 0 open Critical/Blocker bugs; Performance test on `POST /orders` meets `p95 < 400ms` and `error rate < 0.5%` at 100 RPS; completed [Test Completion Report](../04-reporting/test-completion-report.md).

---

## 3. Best Practices & Anti-Patterns to Avoid

| Best Practice (Do) | Anti-Pattern (Avoid) |
| --- | --- |
| Explicitly write **Out-of-Scope** and get early PM/PO confirmation — it's QA's shield against scope disputes | Leaving Out-of-Scope blank, letting everyone assume QA tested the entire platform |
| Separate **Product Risks** (software defects) from **Project Risks** (missing environments, late handoffs, spec churn) | Listing only technical bugs while ignoring sandbox downtime or schedule compression |
| Define **measurable, risk-tied Exit Criteria** (100% P0, 0 Critical) instead of a flat "% of total cases" | Writing *"100% test cases PASS"* rigidly (should one Low typo really block a release?) |
| Include **Suspension Criteria** so QA has formal authority to halt testing on a broken build | Grinding through a build with broken Login and burning hours of team capacity |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| Model / Team Size | How to Apply | Why? |
| --- | --- | --- |
| **Waterfall / V-Model** | **100% Full (Master + Level Test Plans)** | Dedicated, lengthy test phases demand formal resource commitments, schedules, and early sign-offs. |
| **Agile / Scrum (2–5 QA)** | **Lightweight Release / Epic Test Plan (1–2 pages in Confluence/Jira)** | Never write a Test Plan for small User Stories; write one at the **Epic / Major Release** level to align scope, risks, and environments. |
| **Kanban / Continuous Delivery** | **Ultra-lean block inside the PR / Feature Ticket** | With daily deploys, planning condenses into Scope + Risk + Automated Gates directly on the ticket. |
| **Enterprise / Regulated (Banking, Insurance)** | **Mandatory Full + Auditable Approval Trail** | Satisfies release governance audits and cross-departmental risk controls. |

---

## 5. Self-Review Checklist Before Sharing

- [ ] Does `Out-of-Scope` explicitly list excluded items along with clear rationale?
- [ ] Are both **Product Risks** and **Project Risks** covered with realistic mitigations?
- [ ] Are Entry / Suspension / Exit criteria clear, measurable, and enforceable?
- [ ] Has it been shared with PM, Dev Lead, and QA Lead for review **before** execution begins?

---

[← Test Strategy](test-strategy.md) · [🏠 Home](../README.md) · [Next: Stakeholder Q&A Log →](stakeholder-qa-log.md)
