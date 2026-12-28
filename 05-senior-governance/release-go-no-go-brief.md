# Template: Release Go / No-Go Decision Brief

> **Standards Reference:** ISTQB CTFL v4.0.1 (Chapter 5.2 — Risk Management & Chapter 5.3.2 — Test Completion) · ISO/IEC/IEEE 29119-3 (Release Readiness & Residual Risk Sign-Off).  
> **When does this template save you?** Only 12 hours remain before a major campaign launch, business leadership is asking *"Are we good to ship?"*, the partner sandbox does not support full load testing, and 1–2 minor defects remain open. Instead of giving a risky gut-feel *"Probably fine"* or issuing an unconstructive hard block, the **Release Go / No-Go Decision Brief** condenses everything into **one executive page**: **Blast Radius**, **Rollout Guardrails (Feature Flag, Canary, Kill-Switch, Rollback)**, and **Named Residual Risk Owners** — enabling a decisive, risk-informed `GO`, `CONDITIONAL GO (WITH CONTROLS)`, or `NO-GO` call.

> [!NOTE]
> **How this differs from the [Test Completion Report](../04-reporting/test-completion-report.md):**
> - **Test Completion Report** is the comprehensive record of all testing activities (Manual, Automation, DB, Performance, Traceability, Lessons Learned) built for archival and audit.
> - **Release Go / No-Go Decision Brief** is a **1-page executive decision document** built for a 15-minute Go/No-Go meeting under deadline pressure, focusing tightly on **Blast Radius, Rollout Guardrails, and Rollback Safety**.

```mermaid
flowchart LR
    FF["Feature Flag OFF (Safe Code Deploy)"] --> C1["Canary 1% (15 min)"]
    C1 -->|"Metrics Green"| C5["Canary 5% (30 min)"]
    C5 -->|"Metrics Green"| C25["Canary 25% (60 min)"]
    C25 -->|"Metrics Green"| GA["GA 100% + 48h Monitoring"]
    C1 -->|"SLO Breach / Ledger Mismatch"| KS["Kill-Switch OFF (< 2 min) + Rollback"]
    C5 -->|"SLO Breach / Ledger Mismatch"| KS
    C25 -->|"SLO Breach / Ledger Mismatch"| KS
```

---

## 1. Production-Ready Template (Copy-Paste Ready)

```markdown
# Release Go / No-Go Decision Brief — <Release Name / Version>

| Attribute | Details |
| --- | --- |
| **Release / Artifact** | `<vX.Y.Z>` · Commit `<SHA>` · Tag `<git-tag>` |
| **Scheduled Go-Live** | `<YYYY-MM-DD HH:MM UTC+7>` |
| **Prepared By (QA Lead)** | `<Full Name>` |
| **QA Recommendation** | `✅ GO` / `⚠️ CONDITIONAL GO (WITH CONTROLS)` / `🛑 NO-GO` |
| **One-Sentence Executive Summary** | `<Why GO / CONDITIONAL GO / NO-GO is recommended and the core control condition>` |

## 1. Blast Radius Assessment
| Risk Dimension | Severity | Specific Analysis |
| --- | :---: | --- |
| **User Exposure** | `<Low / Medium / High>` | `<% of traffic / customer segment impacted if a defect manifests>` |
| **Financial & Revenue Risk** | `<Low / Medium / High>` | `<Whether payments, refunds, pricing, or promotions are touched>` |
| **Data Integrity & DB Schema** | `<Low / Medium / High>` | `<Whether migrations are backward-compatible (Expand-only) or breaking>` |
| **Reversibility** | `<Instant / < 15 min / Complex>` | `<Feature Flag toggle vs full app + SQL rollback>` |

## 2. Testing Evidence Snapshot
| Verification Area | Target | Actual on RC Build | Status |
| --- | --- | --- | :---: |
| P0 Flows (Money / Authz / Data) | 100% PASS, 0 Open Blockers | `<X/X PASS, 0 Blockers>` | ✅ / ❌ |
| Automation CI Gate | 0 Product Fails, Flaky separated | `<Passed 1st try / Flaky>` | ✅ / ⚠️ |
| Performance SLO | `p95 < ...ms`, `err < ...%` | `<p95 = ...ms, err = ...%>` | ✅ / ❌ |
| DB Migration & Rollback Dry-Run | 0 mismatches on Staging snapshot | `<Dry-run verified clean>` | ✅ / ❌ |

## 3. Mitigation Controls & Rollout Guardrails
| Safeguard Layer | Concrete Configuration | Halt / Reversal Trigger | Owner |
| --- | --- | --- | --- |
| **Feature Flag** | `<Flag name, defaulted to OFF on deploy>` | Toggle OFF immediately on any P0 defect | `<Backend Lead>` |
| **Canary Rollout** | `1% (15m) → 5% (30m) → 25% (60m) → 100%` | Pause ramp if any alert threshold trips | `<SRE / Release Mgr>` |
| **Kill-Switch SLA** | `<Disable in < 2 min with zero redeploy>` | Any ledger mismatch or 5xx spike | `<On-Call Engineer>` |
| **Rollback Plan (App + SQL)** | `<Helm/Deploy undo to prior tag; no DROP columns>` | If disabling the flag does not isolate the fault | `<SRE + DBA>` |
| **Monitoring & Alerts** | `<SLO dashboard, 5xx rate, payment reconciliation>` | `5xx > 0.5%`, `p95 > 400ms`, `mismatch > 0` | `<QA + SRE>` |

## 4. Residual Risks & Named Owners
| ID | Residual Risk | Why It Cannot Be 100% Eliminated Pre-Release | Mitigation Control | Named Owner |
| --- | --- | --- | --- | --- |
| `RR-01` | `<Risk description>` | `<Environment limitation / Known P2 defect>` | `<Canary + Alert + Support Workaround>` | `<Specific Person — NEVER "Team">` |

## 5. Formal Release Sign-Off
| Role | Full Name | Decision | Conditions / Notes | Timestamp |
| --- | --- | :---: | --- | :---: |
| **QA Lead** | `<Name>` | `CONDITIONAL GO (WITH CONTROLS)` | `<Ramp to 100% only after clean 25% Canary>` | `<YYYY-MM-DD HH:MM>` |
| **Engineering Lead** | `<Name>` | `Approved` | `<Kill-Switch & Rollback dry-run confirmed>` | `<YYYY-MM-DD HH:MM>` |
| **SRE / On-Call Lead** | `<Name>` | `Approved` | `<5xx/latency/reconciliation alerts armed>` | `<YYYY-MM-DD HH:MM>` |
| **Product Owner / Release Owner** | `<Name>` | `Approved Go-Live` | `<Accepts Residual Risks RR-01, RR-02>` | `<YYYY-MM-DD HH:MM>` |
```

---

## 2. Filled Real-World Example (MiniShop `v2.4` Flash Sale Release — Wallet ABC Checkout)

### Release Go / No-Go Decision Brief — MiniShop `v2.4.0-rc2` (`commit 9c3e11a`)

| Attribute | Details |
| --- | --- |
| **Flash Sale Launch Time** | `2026-12-12 00:00 UTC+7` (Code deployed 12 hours early at `2026-12-11 12:00`) |
| **Prepared By** | Minh Anh Nguyen (Senior QA Lead) |
| **QA Recommendation** | **`⚠️ CONDITIONAL GO (WITH CONTROLS)`** |
| **Executive Summary** | All 18/18 P0 tests (Idempotency, BOLA, DB inventory locking, Webhook HMAC) and k6 Load Tests PASSED. However, the Wallet ABC Sandbox caps load below 150 RPS and one P2 UX defect (`BUG-2412`) remains deferred; therefore, **release is approved strictly under mandatory Feature Flag + Canary (`1% → 5% → 25% → 100%`) + 5-minute reconciliation alerting**. |

#### 1. Blast Radius Assessment
| Risk Dimension | Severity | Specific Analysis |
| --- | :---: | --- |
| **User Exposure** | **High** | Projected 18,000 concurrent shoppers during the first 15 minutes of Flash Sale; Wallet ABC accounts for ~35% of order volume. |
| **Financial Risk** | **High** | Touches Wallet ABC payment capture and Flash Sale SKU inventory reservations; double-charge or oversell triggers direct refunds. |
| **DB & Schema Integrity** | **Low** | Migration `002_add_idempotency_index.sql` uses `CREATE INDEX CONCURRENTLY` and adds only nullable columns (Expand-only), fully backward-compatible with `v2.3.9`. |
| **Reversibility** | **Instant (< 90 sec)** | Disabling Feature Flag `ff_wallet_abc_flash_sale` immediately hides Wallet ABC at checkout, seamlessly routing shoppers to COD/Card with zero redeploy. |

#### 2. Testing Evidence Snapshot
- **P0 Functional & Security:** `18/18 PASS` (including verification of `BUG-2408` inventory lock fix and 4 BOLA/Mass Assignment checks). Full details in [Test Completion Report](../04-reporting/test-completion-report.md).
- **CI Automation Suite:** `54/54 PASS` (`53` passed 1st try + `1` isolated UI flake `UI-02` confirmed non-product defect).
- **Performance SLO (`k6`):** `POST /orders` achieved `p95 = 215ms` (SLO `< 400ms`), `error rate = 0.08%` (SLO `< 0.5%`) at 150 RPS with a `150ms` wallet stub.
- **DB Rollback Dry-Run:** Executed deploy `v2.4.0-rc2` → rollback to `v2.3.9` on Staging PG 16 snapshot — `0` query errors, `0` reconciliation discrepancies.

#### 3. Mitigation Controls & Rollout Guardrails
| Safeguard Layer | Concrete Configuration | Automatic Halt / Kill-Switch Trigger | Owner |
| --- | --- | --- | --- |
| **Feature Flag** | `ff_wallet_abc_flash_sale = false` at `12:00` deploy | Set `false` immediately on any ledger mismatch or wallet timeout spike | Quoc Bao Tran (Backend Lead) |
| **Canary Rollout** | `14:00`: `1%` (15m) → `14:15`: `5%` (30m) → `14:45`: `25%` (60m) → `16:00`: `100%` | Freeze ramp if `5xx > 0.3%` or `wallet_timeout > 1%` | Hoang Nam Le (SRE Lead) |
| **Kill-Switch SLA** | Config Console toggle (propagates within `30 sec`, no pod restart) | `payment_mismatch_count >= 1` over any 5-minute window | Hoang Nam Le (On-Call) |
| **Rollback Plan** | `kubectl rollout undo deployment/minishop-order-svc` to `v2.3.9`; **do not** run `DROP COLUMN` to preserve new order logs | If disabling the Feature Flag fails to restore `5xx < 0.1%` within 5 minutes | Hoang Nam Le + Tung Pham (DBA) |
| **Monitoring Alerts** | Grafana `MiniShop-FlashSale-v2.4` + PagerDuty + `orders ↔ wallet_ledger` reconciliation job every 5 min | P1 alert when `p95 > 400ms`, `5xx > 0.5%`, `db_lock_wait > 2s`, or `stock < 0` | Minh Anh Nguyen + Hoang Nam Le |

#### 4. Residual Risks & Named Owners
| ID | Residual Risk | Root Cause | Mitigation Control | Named Owner |
| --- | --- | --- | --- | --- |
| `RR-01` | Live Wallet ABC latency may exceed `2s` at Flash Sale peak (Sandbox blocks 150 RPS load testing) | Partner environment limit | Hard `2.5s` timeout + Circuit Breaker (opens at > 20% error over 30s) + fallback prompt to COD/Card + Canary starting `14:00` | Quoc Bao Tran (Backend Lead) |
| `RR-02` | "Place Order" button lacks a loading spinner on Slow 3G (`BUG-2412` — Medium/P2) | Deferred to `v2.4.1` to preserve code freeze | Backend Idempotency Key blocks 100% of duplicate orders on repeated taps; Customer Support briefed with guidance | Thao Vy Vo (Product Owner) |

#### 5. Formal Release Sign-Off
| Role | Full Name | Decision | Notes | Timestamp |
| --- | --- | :---: | --- | :---: |
| **QA Lead** | Minh Anh Nguyen | `CONDITIONAL GO (WITH CONTROLS)` | P0 Exit Criteria met; clean Canary required before `18:00` | `2026-12-11 09:30` |
| **Engineering Lead** | Quoc Bao Tran | `Approved` | Verified Circuit Breaker & Kill-Switch on Staging | `2026-12-11 09:35` |
| **SRE Lead** | Hoang Nam Le | `Approved` | PagerDuty alerts & 5-min reconciliation job active | `2026-12-11 09:40` |
| **Release Owner (PO)** | Thao Vy Vo | `Approved Go-Live` | Accepts `RR-01`, `RR-02` and agrees to Kill-Switch triggers | `2026-12-11 09:45` |

---

## 3. Best Practices & Anti-Patterns to Avoid

| Best Practice (Do) | Anti-Pattern (Avoid) |
| --- | --- |
| Keep the brief to **one crisp page** with the verdict (`GO` / `CONDITIONAL GO` / `NO-GO`) right at the top | Sending a 500-row Excel test matrix expecting executives to deduce release readiness themselves |
| Assign a **real Named Owner** to every Residual Risk and every Rollout Control | Listing vague labels like *"Dev team"* or *"QA team"* so nobody triggers the Kill-Switch during an outage |
| Pre-define quantitative **Kill-Switch thresholds** (`5xx > 0.5%`, `mismatch >= 1`) before opening traffic | Waiting until Production is on fire to debate *"Is this bad enough to roll back?"* |
| Rehearse a **Rollback dry-run** (both App and DB) on Staging before Go-Live | Writing *"Rollback plan available"* on paper without ever validating migration backward compatibility |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| SDLC Model / Team Size | How to Apply | Why? |
| --- | --- | --- |
| **Agile / Scrum (Major Releases / Big Campaigns)** | **Mandatory** for any release touching payments, DB migrations, or peak-traffic campaigns | Drives a sharp 15-minute Go/No-Go meeting grounded in risk data rather than deadline pressure. |
| **Kanban / Continuous Deployment** | **Use selectively for high-risk Epics** (routine PRs rely on Automated CI Gates + automated Canary) | Preserves daily deployment speed while maintaining strict governance for major architectural changes. |
| **Waterfall / Fintech / Enterprise** | **Mandatory alongside [Test Completion Report](../04-reporting/test-completion-report.md)** for Change Advisory Board (CAB) review | Meets rigorous operational risk governance and pre-release audit requirements. |
| **Solo QA / Startup** | **Ultra-compact 10-line Slack/Notion brief** (Blast Radius + Kill-Switch + Rollback + Owner) | Even as a team of one, you must establish an escape hatch before hitting deploy on Friday evening. |

---

## 5. Self-Review Checklist Before Presenting Your Go / No-Go Brief

- [ ] Does the QA recommendation (`GO` / `CONDITIONAL GO` / `NO-GO`) honestly reflect actual risk rather than bowing to schedule pressure?
- [ ] Does the Blast Radius cover **user exposure, financial impact, data integrity, and reversibility**?
- [ ] Does every guardrail (**Feature Flag, Canary %, Kill-Switch SLA, App/SQL Rollback, Alerting**) specify concrete thresholds and an owner?
- [ ] Does every Residual Risk have a **Named Owner** and written acceptance from the Release Owner?
- [ ] Are links to primary evidence (CI Run, Performance Report, Jira Filter) attached for executive drill-down if requested?

---

[← Automation ROI Decision Matrix](automation-roi-decision-matrix.md) · [🏠 Home](../README.md) · [Next: Quality Metrics Framework →](quality-metrics-framework.md)
