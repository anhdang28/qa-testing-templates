# Guide: Choosing Templates by SDLC Model & Team Size

> **Standard Reference:** ISTQB CTFL v4.0.1 (Chapter 2 — Testing Throughout the SDLC & Chapter 5 — Context-Dependent Test Documentation).  
> **Core Principle:** *Test documentation is a tool to reduce risk and accelerate collaboration — NOT bureaucratic paperwork.* The level of detail should scale with **business risk, coordination complexity, and regulatory compliance**, never with page count.

---

## 1. Template Selection Matrix by Software Development Lifecycle (SDLC)

| Template | Agile / Scrum | Kanban / CI-CD (Daily Deploys) | Waterfall / V-Model | Regulated / Fintech / Outsourcing |
| --- | :---: | :---: | :---: | :---: |
| [Test Strategy](../01-planning-and-strategy/test-strategy.md) | Concise (2–3 pages, reviewed every 6 months) | Lean (1–2 pages focused on CI Gates) | **Full & Formally Signed Off** | **Mandatory Full (Audit Artifact)** |
| [Test Plan](../01-planning-and-strategy/test-plan.md) | **Lightweight Epic / Major Release** | Ultra-light directly inside Ticket/PR | **Full (Master + Level Plans)** | **Mandatory Full + Sign-Off** |
| [Stakeholder Q&A Log](../01-planning-and-strategy/stakeholder-qa-log.md) | **Highly Recommended** (Refinement / 3 Amigos) | Numbered comment thread on Ticket | **Mandatory** (Spec Review phase) | **Mandatory with Response SLA** |
| [Test Scenario](../02-test-design/test-scenario.md) | **Used Every Sprint** (+ Exploratory Charter) | **Used Every Ticket** | Analysis step before Test Cases | Intermediate step for Traceability |
| [Test Case](../02-test-design/test-case.md) | **Concise BDD** for P0/P1; skip P2 | Only for P0 or directly into test code | **Detailed ISO 29119-3 Format** | **Mandatory Detailed + Traceability** |
| [Test Checklist](../02-test-design/test-checklist.md) | **Great Fit** (Smoke / Regression / Release) | **Primary Tool** for fast releases | Supplemental check pre-Go-Live | Supplemental (does not replace Test Cases) |
| [Bug Report](../03-defect-and-execution/bug-report.md) | Concise 4-part (In-sprint) / Full (P0) | Concise linked to PR / Issue | **Full 6-Part Format** | **Mandatory Full + Evidence** |
| [Manual Test Report](../04-reporting/manual-test-report.md) | Twice per sprint or end of Cycle | 5-line mini-report on Ticket | **Daily Progress Report** | **Daily / Cycle Progress Report** |
| [Automation Test Report](../04-reporting/automation-test-report.md) | **Automated in CI + Triage on red/flaky** | **100% Automated on PR & Nightly** | End of Regression phase | Attached to release evidence pack |
| [Performance Test Report](../04-reporting/performance-test-report.md) | Before campaigns / major traffic changes | Automated smoke trends + Full as needed | **Mandatory before UAT/Go-Live** | **Mandatory against SLA/SLO** |
| [Test Completion Report](../04-reporting/test-completion-report.md) | **Concise for Major Release / Mobile** | Only for major Epics / quarterly Audits | **Mandatory Full + Sign-Off** | **Mandatory Full + Sign-Off** |
| [Automation ROI Decision Matrix](../05-senior-governance/automation-roi-decision-matrix.md) | **Quarterly / Major Epic Kickoff** | Periodic review to keep CI Gate `< 5m` | Attached during Regression planning | **Mandatory when scoping Automation** |
| [Release Go / No-Go Brief](../05-senior-governance/release-go-no-go-brief.md) | **Mandatory for High-Risk Releases / Campaigns** | Used for major architecture / DB changes | Executive summary for CAB | **Mandatory with Sign-Off & Rollback Plan** |
| [Quality Metrics Framework](../05-senior-governance/quality-metrics-framework.md) | **Monthly / Quarterly Review** | Automated on CI / DORA Dashboard | Tracked per Phase / Release milestone | **Mandatory Periodic Quality Reporting** |
| [Design & RFC Review Checklist](../05-senior-governance/design-and-rfc-review-checklist.md) | **Mandatory at Technical Refinement** | Concise 6-question check in 3 Amigos | Embedded in Design Sign-Off (V-Model) | **Mandatory Security & Migration Audit** |
| [Incident Post-Mortem Template](../05-senior-governance/incident-post-mortem-template.md) | **Mandatory after every SEV-1/SEV-2** | **Mandatory within 48h of incident** | After major UAT / Production incidents | **Mandatory Incident Audit Trail** |
| [PR & Automation Review Rubric](../05-senior-governance/pr-and-automation-review-rubric.md) | **Mandatory on every Automation PR** | **Mandatory + enforced via ESLint/CI** | Acceptance gate for Regression codebase | **Mandatory DoD Criteria for Vendors/QA** |

---

## 2. Tailoring Matrix by QA Team Size

| Team Size | "Just Enough — High Leverage" Doc Kit | Common Pitfalls to Avoid |
| --- | --- | --- |
| **Solo QA (1 QA, Startup / MVP)** | 1-page Strategy + Q&A comments on Jira + Scenarios/Checklists + Lean Bug Report + 10-line Go/No-Go Brief + 3 vital metrics (DER, Flaky Rate, CI Time) | Writing a 20-page Master Test Plan and 300 click-by-click Test Cases → leaves zero time for actual testing, and docs rot within 2 weeks. |
| **Small Team (2–5 QA, 1 Agile Product)** | Strategy (2–3 pages) + Lean Epic Test Plan + Q&A Log + RFC Review + BDD Test Cases for P0/P1 + Checklists + Automation ROI + PR Rubric + Completion Report / Go-No-Go Brief | Missing ID naming conventions and no Rubric-backed Peer Review → every QA writes in a different style, making suites flaky and false-green. |
| **Multi-Squad (6–15 QA, Microservices)** | Shared Strategy + Cross-Squad Release Plan + Cross-Squad RFC Review + Honest Coverage (`D/N · A/N · V/N · VA/A`) + Quality Metrics Dashboard + Perf Report + Blameless Post-Mortem | Each squad tests locally with mocks while nobody owns **Integration, Concurrency & Reconciliation** across service boundaries. |
| **Enterprise / Regulated (15+ QA, Bank/Fintech)** | Full suite of **17 templates** aligned with ISTQB & ISO 29119-3, auditable Go/No-Go sign-off trail, Post-Mortem governance, strict DB read/write separation & PII masking | Chasing vanity KPIs (raw test case count or bugs filed per QA) instead of managing risk and Defect Escape Rate. |

---

## 3. Quick Decision Tree: When to Use Scenarios vs Test Cases vs Checklists?

```mermaid
flowchart TD
    Q1{"Does the feature carry P0 risk (money, auth, data) or require handoff/audit?"}
    Q1 -->|"Yes"| TC["Write Detailed / BDD Test Cases + Independent Oracle + Cleanup"]
    Q1 -->|"No"| Q2{"Is the feature new, unstable, or needing scope alignment with PO/Dev?"}
    Q2 -->|"Yes"| TS["Write Test Scenarios + Q&A Log + 30-min Exploratory Charter"]
    Q2 -->|"No (Regression / Fast Release)"| CL["Use Prioritized Test Checklist + Link to CI Automation"]
```

---

[🏠 Home](../README.md) · [Start at 01 · Test Strategy →](../01-planning-and-strategy/test-strategy.md)
