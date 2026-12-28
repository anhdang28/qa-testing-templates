# Template: Engineering Quality Metrics Framework

> **Standards Reference:** ISTQB CTFL v4.0.1 (Chapter 5.3.1 — Metrics Used in Testing) · ISO/IEC 25010 (Software Product Quality) · DORA Engineering Metrics.  
> **When does this template save you?** When leadership wants to measure QA productivity by *"test cases written per week"* or *"bugs filed per QA"*, or when every status report boasts *"99% PASS"* while customers keep hitting checkout errors in Production. The **Engineering Quality Metrics Framework** helps Senior QA establish an **honest, balanced, gaming-resistant metrics system** that measures real product quality and test-system health.

> [!CAUTION]
> **Goodhart's Law:** *"When a measure becomes a target, it ceases to be a good measure."*
> - Measuring **"Bugs found per QA"** → QAs split 1 defect into 5 micro-tickets, turning Dev-QA collaboration into an adversarial game instead of preventing bugs early (Shift-Left).
> - Measuring **"Total test cases written"** → Spawns hundreds of redundant, low-value tests nobody can maintain.
> - Measuring **"Blended % Pass Rate"** → Hides Flaky Tests (`Retry-Pass`) and masks critical failures buried inside the remaining 1%.

```mermaid
flowchart LR
    V["Vanity Metrics (Test Count, Bugs/QA, Blended % Pass)"] --> G["Goodhart's Law (Metric Gaming, False-Green Reports)"]
    G --> B["Adversarial Culture + Production Escapes"]
    E["Engineering Metrics (DER, CFR, MTTR, Flaky, CI p95, D/A/V Coverage)"] --> I["Surface Real Bottlenecks (Root Cause)"]
    I --> C["Process Improvement + Safer, Faster Releases"]
```

---

## 1. Production-Ready Template (Copy-Paste Ready)

```markdown
# Engineering Quality Metrics Framework — <Product / Organization Name>

| Attribute | Details |
| --- | --- |
| **Owner** | `<Senior QA / QA Lead + Engineering Manager>` |
| **Reporting Cadence** | `<Per Sprint (CI Health) & Quarterly (Executive Review)>` |
| **Automated Data Sources** | `<Jira / GitHub Actions / Incident Tracker / Monitoring>` |
| **Governance Principle** | **Used strictly to improve systems and processes — PROHIBITED for individual performance ranking.** |

## 1. Six Core Engineering Quality Metrics
| Metric | Standard Formula | Target | Action Trigger | Governance Purpose |
| --- | --- | :---: | :---: | --- |
| **1. Defect Escape Rate (DER)** | `Prod Bugs / (Pre-Prod Bugs + Prod Bugs) × 100%` *(segment P0/P1 separately)* | `< 5%` overall, `0%` P0 money/security | `>= 8%` or `>= 1` P0 in Prod | Measures real-world defense effectiveness of the whole team (Dev + QA) |
| **2. Change Failure Rate (CFR)** | `Deploys causing Incident/Rollback/Hotfix / Total Deploys × 100%` | `< 10%` | `>= 15%` | Measures true release safety (DORA standard) |
| **3. MTTR (Mean Time to Restore)** | Median (`p50`) & `p95` duration from incident detection to restoration | `p50 < 30 min` | `p50 > 60 min` | Measures Observability, Kill-Switch, and Rollback readiness |
| **4. Automation Flaky Rate** | `Retry-Pass Runs / Total Auto Runs × 100%` *(kept separate from `Passed 1st try`)* | `< 2%` | `>= 5%` → trigger Flaky Freeze | Eliminates "false-green" runs and protects Dev trust in CI Gates |
| **5. CI Feedback Time (`p50` / `p95`)** | Elapsed time from PR push to PR Quality Gate verdict | `p50 < 5m`, `p95 < 8m` | `p95 > 12 min` | Protects Dev velocity and discourages skipping or disabling tests |
| **6. Honest Requirement Coverage** | Fixed shared denominator **`N`** (total in-scope requirements): **`D/N`** (Designed), **`A/N`** (Automated), **`V/N`** (Freshly verified on RC), **`VA/A`** (Healthy automated & verified) | P0: `D/N=100%`, `V/N=100%`, `VA/A>=95%` | `V/N < 100%` for P0 or `VA/A < 90%` | Prevents denominator manipulation and exposes unverified/unautomated gaps |

## 2. Prohibited Vanity Metrics & Guardrails (Anti-Metrics)
| Vanity Metric | Cultural Damage (Goodhart's Law) | Healthy Replacement |
| --- | --- | --- |
| Bugs filed per QA | Incentivizes ticket splitting and withholding risks during Refinement just to file bugs post-code | **Team Defect Escape Rate** + **Shift-Left Defects Prevented** |
| Total test cases authored | Bloats redundant documentation and drives up useless maintenance cost | **Honest Coverage (`D/N · A/N · V/N`)** segmented by P0/P1 risk |
| Blended `% Pass` rate | Conceals `Retry-Pass` flakes and buries P0 failures inside 1–2% failed runs | Separate **`Passed 1st try` vs `Flaky (Retry-Pass)` vs `Product Fail`** |
| Mandated `100% Code Coverage` | Pushes Devs to write assertion-free tests solely to satisfy the gate | **Mutation / Branch coverage on core business logic + API/DB Oracles** |

## 3. Quarterly Quality Dashboard
| Metric | Prior Quarter | Current Quarter | Target | Trend | Systemic Improvement Action |
| --- | :---: | :---: | :---: | :---: | --- |
| Defect Escape Rate (Total / P0) | `<%>` | `<%>` | `< 5% / 0%` | ↗ / ↘ | `<Root-cause action>` |
| Change Failure Rate (CFR) | `<%>` | `<%>` | `< 10%` | ↗ / ↘ | `<Root-cause action>` |
| MTTR (`p50` / `p95`) | `<min>` | `<min>` | `< 30m` | ↗ / ↘ | `<Root-cause action>` |
| Flaky Rate (`Retry-Pass`) | `<%>` | `<%>` | `< 2%` | ↗ / ↘ | `<Root-cause action>` |
| CI Feedback Time (`p50` / `p95`) | `<min>` | `<min>` | `< 5m / 8m` | ↗ / ↘ | `<Root-cause action>` |
| Honest Coverage (`D/N · A/N · V/N · VA/A`) | `<...>` | `<...>` | `<...>` | ↗ / ↘ | `<Root-cause action>` |
```

---

## 2. Filled Real-World Example (MiniShop ↔ Wallet ABC — Q4/2026 Quality Review)

> *Context:* Quarterly engineering quality review for **MiniShop ↔ Wallet ABC** (30 Production deployments, `N = 48` business requirements across 6 major Epics).

### Q4/2026 Executive Quality Dashboard (Quarter-over-Quarter vs Q3/2026)

| Engineering Metric | Q3/2026 | Q4/2026 | Target | Status | Root-Cause Analysis & Q1 Action |
| --- | :---: | :---: | :---: | :---: | --- |
| **Defect Escape Rate (Total)** | `8.9%` *(7/79)* | **`5.2%`** *(4/77)* | `< 5.0%` | ⚠️ Nearly Met | Dropped 3.7 percentage points via Shift-Left RFC Reviews; all 4 escapes were P2 UI/copy defects. |
| **Defect Escape Rate (P0 Money/Authz)** | `1 bug` | **`0%`** *(0/19)* | `0%` | ✅ Met | Enforced mandatory DB transaction & BOLA automation on every PR. |
| **Change Failure Rate (CFR)** | `14.3%` *(4/28)* | **`6.7%`** *(2/30)* | `< 10%` | ✅ Met | 2 rollbacks caused by Redis config drift and Wallet ABC timeout; zero data-loss incidents. |
| **MTTR (`p50` / `p95`)** | `42m / 95m` | **`18m / 34m`** | `< 30m / 60m` | ✅ Met | Cut by over 50% after deploying Feature Flag Kill-Switches and Structured JSON Logs. |
| **Automation Health (`1st-try` / `Flaky`)** | `88.5%` / `7.8%` | **`94.8%` / `3.4%`** | `>= 96%` / `< 2%` | ⚠️ Reduce Flaky | Major reduction, but still above `2%` because 2 Playwright specs share the same Flash Sale SKU. |
| **CI PR Feedback Time (`p50` / `p95`)** | `7m 10s / 13m 20s` | **`3m 40s / 6m 15s`** | `< 5m / 8m` | ✅ Met | Shifted 35 validation checks from UI to API and enabled 2-worker Playwright sharding. |

### Honest Requirement Coverage Report (Fixed Denominator `N = 48`)

| Risk Tier | Total Req (`N`) | Designed (`D/N`) | Automated (`A/N`) | Verified on RC (`V/N`) | Healthy Auto & Verified (`VA/A`) | Transparent Notes |
| --- | :---: | :---: | :---: | :---: | :---: | --- |
| **P0 (Payments, Inventory, Authz)** | `16` | `16/16` (100%) | `16/16` (100%) | `16/16` (100%) | **`16/16` (100%)** | Zero flaky tests in the P0 tier |
| **P1 (Cart, Coupon, Search, Orders)** | `20` | `20/20` (100%) | `16/20` (80%) | `20/20` (100%) | **`14/16` (87.5%)** | 2 UI specs quarantined (`QA-315`, `QA-319`); covered by manual verification |
| **P2 (Banners, Copy, Internal Export)** | `12` | `10/12` (83.3%) | `2/12` (16.7%) | `9/12` (75.0%) | **`2/2` (100%)** | Deliberately kept manual per [Automation ROI Matrix](automation-roi-decision-matrix.md); 3 P2 items deferred to Q1 |
| **Product Total** | **`48`** | **`46/48` (95.8%)** | **`34/48` (70.8%)** | **`45/48` (93.8%)** | **`32/34` (94.1%)** | Fixed denominator preserved; `A/N` never conflated with `V/N` |

### Three Data-Driven Engineering Improvements for Q1
1. **Drive Flaky Rate from `3.4%` down to `< 2.0%`:** Isolate SKU data by `runId` in both Playwright specs (`QA-315`, `QA-319`) and enforce the [PR & Automation Review Rubric](pr-and-automation-review-rubric.md) on every test PR.
2. **Lower Overall DER below `4.0%`:** Introduce a 15-minute Visual Spot-Check Checklist for P2 CSS/Responsive changes prior to merge.
3. **Hold CI PR Gate `p95 < 8 min`:** Enforce a runtime budget on any PR adding E2E tests; move low-churn journeys to the Nightly suite.

---

## 3. Best Practices & Anti-Patterns to Avoid

| Best Practice (Do) | Anti-Pattern (Avoid) |
| --- | --- |
| Always track a **balanced pair of metrics** (Speed `CI Time` paired with Reliability `DER / CFR / Flaky`) | Optimizing a single metric in isolation (e.g., hitting a 2-min CI target by turning off integration tests) |
| Separate **`Passed 1st try` vs `Flaky (Retry-Pass)`** on every CI dashboard | Setting `retries: 3` and reporting *"100% stable automation"* |
| Keep a **fixed shared denominator `N`** across `D/N`, `A/N`, `V/N` and report `VA/A` for suite health | Swapping denominators arbitrarily (dividing passed tests by executed tests to claim `100%`) |
| Collect metrics automatically from CI/Jira/Monitoring for objectivity and zero manual toil | Asking QAs to hand-tally numbers into a spreadsheet every Friday |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| SDLC Model / Team Size | How to Apply | Why? |
| --- | --- | --- |
| **Solo QA / Startup (1 QA)** | **Track 3 vital signs:** DER (P0/P1), Flaky Rate, CI Feedback Time | Lightweight enough to avoid overhead while preventing severe escapes and broken CI pipelines. |
| **Agile / Scrum (2–5 QAs)** | **Track all 6 metrics**, reviewed for 15 minutes during monthly/quarterly Retrospectives | Shifts quality discussions from subjective impressions (*"feels buggy lately"*) to actionable engineering data. |
| **Multi-Squad / Engineering Org (6+ QAs)** | **Unified per-Squad Dashboards** (compare each squad only against its own historical trend — never stack-rank squads against each other) | Helps Engineering Leadership spot which squads need test/observability investment rather than fueling blame. |
| **Enterprise / Regulated** | **Pair with full Audit Trail & Honest Coverage (`D/N · A/N · V/N · VA/A`)** | Delivers transparent, auditable quality evidence for internal compliance and external partners. |

---

## 5. Self-Review Checklist Before Publishing Your Quality Dashboard

- [ ] Does every metric on the dashboard measure **system/product quality**, with zero individual-ranking KPIs (like bugs/QA or test cases/QA)?
- [ ] Does Automation Pass Rate explicitly separate **`Passed 1st try`** from **`Flaky (Retry-Pass)`**?
- [ ] Does Requirement Coverage preserve a **single fixed denominator `N`** across `D/N`, `A/N`, `V/N` alongside `VA/A`?
- [ ] Does every metric that crossed its Action Trigger include a **root-cause analysis and concrete systemic action**?
- [ ] Have all figures been cross-checked against the [Automation Test Report](../04-reporting/automation-test-report.md) and Incident Tracker for full consistency?

---

[← Release Go / No-Go Brief](release-go-no-go-brief.md) · [🏠 Home](../README.md) · [Next: Design & RFC Review Checklist →](design-and-rfc-review-checklist.md)
