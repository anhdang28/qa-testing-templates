# QA Testing Templates — ISTQB & ISO 29119-3 Compliant Test Documentation Suite

![ISTQB](https://img.shields.io/badge/Standard-ISTQB_CTFL_v4.0.1-2563EB)
![ISO 29119-3](https://img.shields.io/badge/Reference-ISO%2FIEC%2FIEEE_29119--3-0F766E)
![Templates](https://img.shields.io/badge/Templates-17_Production--Ready-16A34A)
![Zero Dependencies](https://img.shields.io/badge/Validator-Node.js_Zero_Deps-339933?logo=node.js&logoColor=white)
![GitHub Actions](https://img.shields.io/badge/CI-GitHub_Actions-2088FF?logo=githubactions&logoColor=white)

> 🌐 **Language:** **English** (`main` branch) · [Tiếng Việt (`vi` branch)](https://github.com/anhdang28/qa-testing-templates/tree/vi)

> **Great test documentation isn't measured by page count — it's measured by how early it uncovers risk, enables first-try bug reproduction, and drives honest, evidence-based Go / No-Go decisions.**

This repository curates a complete suite of **17 core QA engineering and senior governance templates** aligned with **ISTQB CTFL v4.0.1** and **ISO/IEC/IEEE 29119-3** — authored from a **Mid / Senior / Staff QA** perspective. Unlike bare-bones template repos that only give you empty tables, **every template in this repo includes 6 battle-tested sections**:

1. **Definition & Standard Reference (ISTQB / ISO 29119-3)** — draws crisp boundaries between commonly confused artifacts.
2. **Production-Ready Template (Copy-Paste Ready)** — drop directly into Confluence, Jira, Notion, GitHub Wiki, or Google Docs.
3. **Filled Real-World Example** grounded in a unified **MiniShop ↔ Wallet ABC** e-commerce payment domain (Checkout, Idempotency, Inventory, BOLA, HMAC Webhooks, Performance SLOs).
4. **Best Practices & Anti-Patterns** — classic traps that create misleading reports or false-green test suites.
5. **SDLC Model & Team Size Fit** — when to use the full version, when to trim it down, and when to skip it altogether.
6. **Self-Review Checklist** before sharing with stakeholders (PO, Dev Lead, Engineering Manager).

> [!NOTE]
> **Scope Transparency:** All filled examples use the simulated **MiniShop ↔ Wallet ABC** system (aligned across the portfolio repos [api-testing](https://github.com/anhdang28/api-testing), [playwright-automation-testing](https://github.com/anhdang28/playwright-automation-testing), [database-testing](https://github.com/anhdang28/database-testing), [github-workflow-for-qa](https://github.com/anhdang28/github-workflow-for-qa), and [javascript-for-qa](https://github.com/anhdang28/javascript-for-qa)) — not proprietary company metrics or production data.

---

## Map of All 17 Templates Across the Testing & Quality Governance Lifecycle

```mermaid
flowchart LR
    P["1. Planning & Shift-Left (Strategy · Plan · Q&A · RFC Review)"] --> D["2. Test Design & ROI (Scenario · Case · Checklist · Auto ROI)"]
    D --> E["3. Execution, PR Gate & Reports (Bug · PR Rubric · Manual · Auto · Perf)"]
    E --> C["4. Release Decision & Sign-Off (Completion Report · Go/No-Go Brief)"]
    C --> G["5. Metrics & Post-Mortem (Quality Metrics · Blameless Post-Mortem)"]
    G -.->|"Continuous Improvement"| P
```

---

## Complete Catalog of 17 Templates & Guides

### 1. Strategy, Planning & Requirements Clarification (`01-planning-and-strategy/`)
| Template | Purpose & ISTQB Standard | When to Use |
| --- | --- | --- |
| **[Test Strategy](01-planning-and-strategy/test-strategy.md)** | Testing philosophy, Unit/API/UI/Perf layering, RACI, tooling & Quality Gates *(ISTQB Ch.5)* | Product / org level; stable for 6–12 months |
| **[Test Plan](01-planning-and-strategy/test-plan.md)** | Scope (`In/Out`), Product/Project Risks, environments, Entry/Suspension/Exit Criteria & schedule *(ISO 29119-3)* | Project / Epic / Major Release level |
| **[Stakeholder Q&A Log](01-planning-and-strategy/stakeholder-qa-log.md)** | Resolve ambiguities, edge cases, Option A/B trade-offs & `Blocking` questions with PO/Dev/Partners *(ISTQB Ch.3 Shift-Left)* | During Refinement / 3 Amigos before writing code |

### 2. Test Design (`02-test-design/`)
| Template | Purpose & ISTQB Standard | When to Use |
| --- | --- | --- |
| **[Test Scenario & Exploratory Charter](02-test-design/test-scenario.md)** | High-level test conditions (*WHAT to test*) + timeboxed exploratory charters *(ISTQB Ch.1.4 & 4.4)* | Fast coverage alignment at Sprint kickoff; UX/edge-case exploration |
| **[Test Case (Detailed & Agile BDD)](02-test-design/test-case.md)** | Low-level reproducible steps, EP/BVA/Decision Tables, Expected Source, Independent Oracle & Cleanup *(ISTQB Ch.4)* | P0/P1 flows, complex integrations, UAT/Audit |
| **[Test Checklist](02-test-design/test-checklist.md)** | Risk-driven quick verification lists (Auth, Security, Data, Cross-Browser, Rollback) *(ISTQB Ch.4.4.3)* | Smoke, rapid Regression, Pre-Release Gate |

### 3. Defect Management (`03-defect-and-execution/`)
| Template | Purpose & ISTQB Standard | When to Use |
| --- | --- | --- |
| **[Bug Report](03-defect-and-execution/bug-report.md)** | First-try reproducible defect reports: Steps, Expected vs Actual, redacted cURL/DB/Traces, Severity vs Priority *(ISTQB Ch.5.5)* | Every defect discovered during testing |

### 4. Test Reporting (`04-reporting/`)
| Template | Purpose & ISTQB Standard | When to Use |
| --- | --- | --- |
| **[Manual Test Report](04-reporting/manual-test-report.md)** | Manual execution progress by P0/P1/P2, RAG status, Exploratory findings & Blockers to unblock *(ISTQB Progress Report)* | End of day / mid-Sprint / end of each Cycle |
| **[Automation Test Report](04-reporting/automation-test-report.md)** | CI/CD results separating **First-Pass vs Flaky (Retry-Pass)**, 4-bucket failure triage & trendlines *(ISTQB Ch.6)* | PR Gate, Nightly Regression, Weekly Health |
| **[Performance Test Report](04-reporting/performance-test-report.md)** | SLO evaluation against **`p50/p90/p95/p99`**, RPS, Error Rate, Server/DB resource telemetry & Bottlenecks *(ISO 25010)* | Before Flash Sales, DB/architecture changes, high-traffic launches |
| **[Test Completion / Release Report](04-reporting/test-completion-report.md)** | Synthesizes Manual + Auto + DB + Perf results, Exit Criteria audit, **Residual Risks** & **Go / No-Go** Sign-Off *(ISTQB Ch.5.3.2)* | Before Go-Live / wrapping up major Epics |

### 5. Senior Quality Governance & Decision-Making (`05-senior-governance/`)
| Template | Purpose & Standard Reference | When to Use |
| --- | --- | --- |
| **[Automation ROI Decision Matrix](05-senior-governance/automation-roi-decision-matrix.md)** | Scores **Automate vs Don't Automate** (Risk × Repeat × Stability × Observability vs Build/Maint Cost) *(ISTQB Ch.6 & CT-TAE)* | Quarterly automation planning / Major Epic kickoff |
| **[Release Go / No-Go Decision Brief](05-senior-governance/release-go-no-go-brief.md)** | 1-page executive brief: Blast Radius, Feature Flags, Canary `1%→5%→25%`, Kill-Switch, Rollback & Residual Risk Owners *(ISO 29119-3)* | 15-minute Go/No-Go meetings under release deadline pressure |
| **[Engineering Quality Metrics Framework](05-senior-governance/quality-metrics-framework.md)** | Meaningful metrics (DER, CFR, MTTR, Flaky Rate, CI `p50/p95`, Honest Coverage `D/N · A/N · V/N · VA/A`) with Goodhart's Law guardrails *(ISO 25010 / DORA)* | Monthly / quarterly engineering quality reviews |
| **[Shift-Left Design & RFC Review Checklist](05-senior-governance/design-and-rfc-review-checklist.md)** | Pre-code RFC review: Testability, Observability/PII, Expand-and-Contract DB migrations, Idempotency, Fallbacks & Authz *(ISTQB Ch.3)* | Technical Refinement / Architecture Review before Sprint |
| **[Blameless QA Incident Post-Mortem](05-senior-governance/incident-post-mortem-template.md)** | Blameless incident analysis: Timeline + JSON trace logs, 5-Whys, **"Why Did Our Tests Miss This?"** & Verification Guards *(ISTQB Ch.5.5)* | Within 48 hours of any SEV-1 / SEV-2 incident |
| **[Automation PR & Test Code Review Rubric](05-senior-governance/pr-and-automation-review-rubric.md)** | 6-dimension rubric blocking False-Greens, `waitForTimeout`, Secret/PII leaks & mentoring Junior/Mid QA *(ISTQB Ch.3 & Ch.6)* | Every PR adding or modifying Playwright, API, or DB automation |

### 6. Selection & Tailoring Guide (`guides/`)
- **[Template Selection Matrix by SDLC & Team Size](guides/sdlc-and-team-size-matrix.md):** Detailed decision matrix across Agile/Scrum, Kanban/CI-CD, Waterfall/V-Model, Fintech/Outsourcing, and Solo QA through Enterprise — plus a quick decision flowchart.

---

## Mid / Senior QA Mindset Embedded in This Suite

- **No vanity counts or "false greens":** Every report separates `Executed` vs `Planned`, `Passed (1st try)` vs `Flaky (Retry-Pass)`, and `Designed (D/N)` vs `Automated (A/N)` vs `Verified (V/N)`.
- **Expected results always have a source & an independent oracle:** Cite PRD/OpenAPI/Q&A Log sources and verify real side effects (DB rows, inventory, payment ledgers) rather than trusting an HTTP status code alone.
- **Disciplined performance & observability practices:** Measure percentiles (`p95/p99`) against pre-agreed SLOs, correlate client-side + server-side telemetry (DB locks/connection pools), and verify the load generator itself isn't saturated.
- **Secret & PII hygiene:** Every Bug Report, trace, cURL snippet, and report mandates `<REDACTED>` masking for tokens, passwords, and customer PII.

### 3 Common Myths About QA Documentation (And How This Repo Solves Them)

1. **"We do Agile, so we don't write documentation!"** → *False.* Agile doesn't ban documentation — Agile rejects **bloated, stale docs that nobody reads**. A crisp Q&A Log, a 10-line Test Scenario list reviewed at sprint kickoff, or a 20-item Release Checklist takes 30 minutes and saves the team hours of end-of-sprint debates.
2. **"98% PASS means we're safe to Go-Live!"** → *Dangerous.* If the failing 2% hits P0 payment checkout or 15% of those "PASS" results are actually `Flaky (Retry-Pass)`, that 98% headline misleads leadership. Every reporting template in this repo forces a split by **Priority (P0/P1/P2)** and **First-Pass vs Flaky**.
3. **"Just copy a 10-page template off the internet and fill every box!"** → *Counterproductive.* A Startup Solo QA, a 5-QA Agile squad, and a regulated Fintech Enterprise have vastly different documentation appetites — start with the [Template Selection Matrix by SDLC & Team Size](guides/sdlc-and-team-size-matrix.md) to pick only what your team actually needs.

---

## Automated Repository Structure Verification

This repo ships with a validator script built on the Node.js built-in standard library (zero external dependencies) that runs automatically on GitHub Actions to guarantee **zero broken internal links** and **100% of all 17 templates preserve the full 6-part structure**:

```bash
npm test
```

---

## Directory Structure

```text
qa-testing-templates/
├── .github/workflows/verify.yml              # CI workflow validating structure & links
├── 01-planning-and-strategy/
│   ├── test-strategy.md                      # Long-term test strategy
│   ├── test-plan.md                          # Release/Epic-scoped test plan
│   └── stakeholder-qa-log.md                 # Stakeholder requirements clarification Q&A log
├── 02-test-design/
│   ├── test-scenario.md                      # Test scenarios & exploratory charters
│   ├── test-case.md                          # Detailed (ISO 29119-3) & Agile BDD test cases
│   └── test-checklist.md                     # Risk-based quick verification checklists
├── 03-defect-and-execution/
│   └── bug-report.md                         # Bug report template + Severity vs Priority matrix
├── 04-reporting/
│   ├── manual-test-report.md                 # Manual testing progress report
│   ├── automation-test-report.md             # CI/CD automation report & flaky triage
│   ├── performance-test-report.md            # Performance test report (SLOs, p95/p99, bottlenecks)
│   └── test-completion-report.md             # Test completion report & Go/No-Go sign-off
├── 05-senior-governance/
│   ├── automation-roi-decision-matrix.md     # ROI matrix for Automate vs Don't Automate decisions
│   ├── release-go-no-go-brief.md             # 1-page executive Go / No-Go brief & rollout guardrails
│   ├── quality-metrics-framework.md          # Engineering quality metrics (DER, CFR, MTTR, Flaky, Coverage)
│   ├── design-and-rfc-review-checklist.md    # Shift-left RFC / technical design review checklist
│   ├── incident-post-mortem-template.md      # Blameless post-mortem & test gap remediation
│   └── pr-and-automation-review-rubric.md    # 6-dimension automation PR review rubric & QA mentoring
├── guides/
│   └── sdlc-and-team-size-matrix.md          # Template selection matrix by SDLC & team size
└── scripts/
    └── validate-templates.mjs                # Automated validator (Node.js built-in, zero deps)
```

---

**Authoritative Standards & References:** [ISTQB CTFL Syllabus v4.0.1](https://istqb.org/wp-content/uploads/2024/11/ISTQB_CTFL_Syllabus_v4.0.1.pdf) · [ISO/IEC/IEEE 29119-3 (Test Documentation)](https://www.iso.org/standard/79429.html) · [ISO/IEC 25010 (Software Quality Model)](https://iso25000.com/index.php/en/iso-25000-standards/iso-25010) · [OWASP API Security Top 10:2023](https://api-security.owasp.org/editions/2023/en/0x11-t10/)
