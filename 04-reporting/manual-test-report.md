# Template: Manual Test Execution / Progress Report

> **Reference Standard:** ISTQB CTFL v4.0.1 (Chapter 5.3 — Test Progress Report: *Monitoring & Control*).  
> **When does this template save you?** Mid-cycle, your PM asks, *"How are we looking—are we still on track for Friday's release?"* If you reply with a gut-feel *"Pretty good, just a few minor issues left,"* hidden risks blow up right before launch. A **Manual Test Report** gives the entire team the real picture in 30 seconds: what has been tested, what is stuck, and who needs to unblock it today.

> [!NOTE]
> **Manual Test Progress Report vs. [Test Completion Report](test-completion-report.md):**
> - A **Manual Test Report (Progress)** is sent **while testing is underway** (end of day / mid-sprint / end of Cycle 1) so the team can clear blockers and adjust plans in time.
> - A **Test Completion Report** is sent **at the end of the test cycle** to consolidate Manual + Automation + Performance results and deliver a **Go / No-Go** recommendation.

---

## 1. Production-Ready Template (Copy-Paste Ready)

```markdown
# Manual Test Report — <Sprint / Feature / Cycle Name>

| Attribute | Details |
| --- | --- |
| **Reporting Period** | `<Cycle X · YYYY-MM-DD (or Sprint NN)>` |
| **Build / Environment** | `<Staging · Build/Commit SHA>` · `<Devices / Browsers>` |
| **Test Scope** | `<List of User Stories / Features / Regression Scope>` |
| **QA Executor** | `<QA Name>` |
| **Overall Status (RAG)** | `🟢 ON TRACK` / `🟡 AT RISK` / `🔴 BLOCKED` |

## 1. Executive Summary (3 Lines for PM / Lead)
- Current progress against plan.
- Biggest bottleneck (Blocker / Environment / Open Question).
- Support needed from Dev / PO / DevOps before `<time/date>`.

## 2. Test Case Execution Progress (Broken Down by Priority)
| Priority | Planned | Executed | Passed | Failed | Blocked | Not Run | % Executed | % Pass (of Executed) |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **P0 (Critical)** | 0 | 0 | 0 | 0 | 0 | 0 | 0% | 0% |
| **P1 (High)** | 0 | 0 | 0 | 0 | 0 | 0 | 0% | 0% |
| **P2 (Medium/Low)** | 0 | 0 | 0 | 0 | 0 | 0 | 0% | 0% |
| **Total** | **0** | **0** | **0** | **0** | **0** | **0** | **0%** | **0%** |

*(Note: Never fold `Blocked` or `Not Run` into `Passed`; always state the denominator explicitly.)*

## 3. Exploratory Testing Sessions Summary
| Charter ID | Area Explored | Duration | Defects Found | Key Observations |
| --- | --- | :---: | :---: | --- |
| EXP-01 | <...> | 30m | 1 | <...> |

## 4. Open Defects
| Bug ID | Severity / Priority | Short Description | Status | Owner | Schedule Impact |
| --- | :---: | --- | :---: | :---: | --- |
| BUG-01 | Critical / P0 | <...> | In Progress | @dev | Blocks 4 payment cases |

## 5. Blocked Items / Risks & Support Requests
- `<Blocked item + Root cause + Action owner + Target deadline>`

## 6. Plan for Next Day / Cycle
- <Retest fixed defects, finish remaining P1 cases, execute Regression...>
```

---

## 2. Filled Real-World Example (MiniShop Release v2.4 — Cycle 1)

### Manual Test Report — Release v2.4 (Cycle 1 · 2026-12-03)
- **Build / Environment:** Staging `v2.4.0-rc1` (`commit a4c91f2`) · Chrome 131 Desktop, Safari iOS 18, Android Chrome.
- **Overall Status:** `🟡 AT RISK` *(1 P0 defect under fix and 3 webhook cases blocked waiting on Wallet ABC Sandbox).*

#### 1. Executive Summary
- Executed **32/42** test cases (**76.2%**): **30 PASS**, **2 FAIL**, **3 BLOCKED**, and **7 NOT RUN**.
- Found 1 **P0 defect (`BUG-2408`)** where checkout retry creates duplicate orders and negative inventory — Dev has acknowledged it and plans to deploy patch `v2.4.0-rc2` before `11:00` on `2026-12-04`.
- **Support needed:** `@PO-Minh` to urgently finalize open question `QA-04` (race condition between Order Cancellation and `PAID` Webhook) and `@DevOps` to restore Staging IP whitelisting to Wallet ABC Sandbox to unblock the 3 `BLOCKED` cases.

#### 2. Execution Progress Table

| Priority | Planned | Executed | Passed | Failed | Blocked | Not Run | % Executed | % Pass / Executed |
| :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| **P0** | 18 | 15 | 14 | 1 | 3 | 0 | 83.3% | 93.3% |
| **P1** | 16 | 13 | 13 | 0 | 0 | 3 | 81.3% | 100.0% |
| **P2** | 8 | 4 | 3 | 1 | 0 | 4* | 50.0% | 75.0% |
| **Total** | **42** | **32** | **30** | **2** | **3** | **7** | **76.2%** | **93.8%** |

*\*Transparency note: `Executed = Passed + Failed = 32`; sum of `Passed (30) + Failed (2) + Blocked (3) + Not Run (7) = 42 (100% Planned)`. The 4 unexecuted P2 cases cover tablet display checks and will be completed in Cycle 2 once P0 is stable.*

#### 3. Exploratory Session & Open Defects
- **Exploratory `EXP-01` (30 min — Checkout on Slow 3G & 2 tabs):** Discovered `BUG-2412 (Medium / P2)` — the "Place Order" button lacks a loading spinner state on slow connections.
- **Open Defects:**
  - `BUG-2408` (**Critical / P0**): Retrying `POST /orders` with the same key creates 2 orders and drives inventory negative → `In Progress (@be-hung)`.
  - `BUG-2412` (**Medium / P2**): Missing loading state on Checkout button under slow network → `Open (@fe-lan)`.

#### 4. Plan for Next Day (`2026-12-04`)
1. Retest `BUG-2408` immediately after `v2.4.0-rc2` lands on Staging and re-run all 6 Idempotency & Inventory cases.
2. Execute the remaining 3 `BLOCKED` cases as soon as Wallet ABC Sandbox connectivity is restored.

---

## 3. Best Practices & Anti-Patterns to Avoid

| Best Practice (Do) | Anti-Pattern (Avoid) |
| --- | --- |
| **Break down the table by priority (`P0 / P1 / P2`)** so the PM sees immediately whether a failure is P0 or merely P2 | Reporting *"95% Pass (40/42)"* when both failing cases are money-losing P0 flows |
| Always put **Executive Summary + RAG Status (`🟢/🟡/🔴`)** at the top of the report (scannable in 30 seconds) | Forcing the PM to scroll down to row 80 of an Excel sheet to discover the project is Blocked |
| Explicitly state **percentage denominators** (`% Executed` vs. `% Pass of Executed`) and list reasons for `Blocked` items | Mixing `Blocked` with `Not Run`, or reporting `% Pass` while hiding how many cases were skipped |
| Assign **one clear owner (`@owner`) + deadline** to every blocker | Writing vaguely *"Environment issue, team please check"* (nobody picks it up) |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| Model / Team Size | Cadence & Format | Why? |
| --- | --- | --- |
| **Waterfall / V-Model / UAT / Major Releases (1–2 week test phase)** | **Daily Manual Test Report** sent at end of each workday | Progress and risk shift daily; stakeholders need live RAG status to reschedule or add bug-fix capacity in time. |
| **Agile / Scrum (2-week Sprint, 2–5 QAs)** | **Twice per sprint** (Mid-sprint check + End-of-sprint summary) or concise Slack/Teams update | Avoids spending an hour every day writing administrative status reports that duplicate Daily Standup. |
| **Solo QA / Kanban** | **5-line mini-report on the Jira ticket / Slack thread** when a feature finishes | Keeps overhead lightweight while preserving test counts, open defects, and evidence. |

---

## 5. Self-Review Checklist

- [ ] Does `Passed + Failed + Blocked + Not Run` equal `Planned` exactly (no arithmetic errors)?
- [ ] Are the **Build/Commit SHA**, environment, and tested devices/browsers clearly stated?
- [ ] Does every `Failed` item reference a Bug ID and every `Blocked` item have an owner + target deadline?
- [ ] Have screenshots and evidence links been checked to ensure zero real PII or tokens are exposed?

---

[← Bug Report](../03-defect-and-execution/bug-report.md) · [🏠 Home](../README.md) · [Next: Automation Test Report →](automation-test-report.md)
