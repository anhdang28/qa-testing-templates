# Template: Automation Test Execution Report (CI/CD)

> **Reference Standard:** ISTQB CTFL v4.0.1 (Chapter 5.3 — Test Monitoring & Control, Chapter 6 — Test Automation Reporting).  
> **When does this template save you?** Monday morning you open Slack and see the Nightly CI pipeline red with 6 failing tests—and the team is scrambling to figure out whether new code broke the product or Staging simply lagged. An **Automation Test Report** turns raw CI numbers into clear, actionable decisions: which failures are real Product Bugs that must block merge, which are Flaky tests needing investigation tickets, and which areas rely on Mocks rather than hitting a real backend.

> [!WARNING]
> **Non-Negotiable Rule for Mid / Senior QA Automation Engineers:**
> **NEVER fold `Flaky (Retry-Pass)` into `100% Passed`.** A P0 test that fails on attempt 1 and turns green on retry can mask a **real race condition** in the product or a test-data design flaw in your suite!

---

## 1. Production-Ready Template (Copy-Paste Ready)

```markdown
# Automation Test Report — <Pipeline / Suite Name>

| Attribute | Details |
| --- | --- |
| **Trigger & Branch** | `<PR #123 / Push main / Nightly Schedule / Manual Dispatch>` |
| **Commit SHA & Build** | `<commit-sha>` · CI Run URL: `<GitHub Actions / Jenkins Link>` |
| **Environment & Config** | `<Staging / Ephemeral>` · Workers: `<N>` · Retries: `<0/1>` · Browsers: `<Chromium/...>` |
| **Execution Time** | `<YYYY-MM-DD HH:mm (UTC+7)>` · Total duration: `<Xm Ys>` |
| **Gate Status** | `✅ PASS` / `⚠️ PASS WITH FLAKY` / `❌ FAIL (BLOCKED MERGE)` |

## 1. Layer Breakdown
| Layer / Job | Total | Passed (1st try) | Flaky (Retry-Pass) | Failed | Skipped | Duration | Job Verdict |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Unit / Domain | 0 | 0 | 0 | 0 | 0 | 0s | PASS |
| API Regression | 0 | 0 | 0 | 0 | 0 | 0s | PASS |
| UI E2E (Chromium) | 0 | 0 | 0 | 0 | 0 | 0s | PASS |
| **Total** | **0** | **0** | **0** | **0** | **0** | **0s** | — |

## 2. Failure & Flaky Triage
| Test ID / Spec | Status | Root-Cause Category | Symptom & Evidence (Trace / JUnit) | Owner & Action |
| --- | :---: | :---: | --- | --- |
| `<ID>` | `FAIL` / `FLAKY` | `Product Bug` / `Test Bug` / `Env/CI` / `Spec Drift` | <Actual vs Expected + Link to attempt 1 trace> | `<@owner · Ticket ID>` |

## 3. Stability & Performance Trend (7-Day / Last 5 Runs)
- **First-Pass Rate:** `<X%>` (Target `>= 98%`)
- **Top Flaky Tests:** `<List of recurring flaky tests + Quarantine/Ticket status>`
- **Average Pipeline Duration:** `<Xm Ys>` (vs. previous week: `<+/-Xs>`)

## 4. Unautomated / Residual Scope in This Run
- <List flows using Mocks instead of live services, or tests skipped on Fork PRs / outside this suite>

## 5. Attached Artifacts & Evidence
- HTML Report: `<Link>` · JUnit XML: `<Link>` · Trace ZIP (attempt 1): `<Link>` *(verified free of secrets)*
```

---

## 2. Filled Real-World Example (MiniShop Nightly Regression Run)

### Automation Test Report — MiniShop Nightly QA Pipeline (`2026-12-04`)
- **Trigger:** `schedule (18:17 UTC = 01:17 UTC+7)` · **Branch:** `main` (`commit 4995cde`)
- **Configuration:** Ubuntu 24.04 · Node `v22` · Playwright `1.62.1` (Workers: `1`, Retries: `1`) · Newman `6.2.3`
- **Gate Status:** `⚠️ PASS WITH FLAKY` *(0 new product bugs, but 1 UI test flaked and needs investigation)*

#### 1. Results by Layer

| Job / Suite | Total | Passed (1st try) | Flaky (Retry-Pass) | Failed | Skipped | Duration | Verdict |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: |
| Node Unit / Domain (`node:test`) | 11 | 11 | 0 | 0 | 0 | 0.1s | PASS |
| Playwright API (`project=api`) | 18 | 18 | 0 | 0 | 0 | 1.2s | PASS |
| Newman Collection (`v2.1`) | 17 | 17 | 0 | 0 | 0 | 0.4s | PASS |
| Playwright UI (`project=chromium`) | 8 | 7 | **1** | 0 | 0 | 14.5s | FLAKY |
| **Total** | **54** | **53 (98.1%)** | **1 (1.9%)** | **0** | **0** | **16.2s** | **Triage 1 flaky** |

#### 2. Failure & Flaky Triage

| Test ID | Status | Category | Symptom (Attempt 1 Trace) | Owner & Action |
| --- | :---: | :---: | --- | --- |
| `UI-02` (`checkout.spec.js`) | `FLAKY` (Fail attempt 1 → Pass retry 1) | **Test / Timing Investigation** | `expect.poll(() => responses.length).toBe(2)` received only `1` POST before the `5000ms` timeout because the double-click fired too close to hydration; retry 1 captured both POSTs (`[200, 201]`). | `@qa-annie` · Opened ticket `QA-315` to inspect `trace-attempt-1.zip` and run `--repeat-each=20` today. Do **not** raise `retries` to hide it. |

#### 3. Honest Scope & Boundaries
- `UI-07` and `UI-08` use `page.route()` to **mock `503`** — this verifies Frontend resilience only, not real Backend fault tolerance.
- Reconciliation scenarios against the real **Wallet ABC Sandbox** do not run in Nightly CI (they run on a separate weekly Staging schedule due to partner rate limits).

---

## 3. Best Practices & Anti-Patterns to Avoid

| Best Practice (Do) | Anti-Pattern (Avoid) |
| --- | --- |
| Always classify failures into **4 clear buckets:** `Product Bug`, `Test Bug`, `Env/CI`, `Spec Drift` | Clicking `Re-run all jobs` on a red CI build until it eventually turns green |
| Track **First-Pass Rate** (passing on attempt 1) alongside Final Pass Rate | Setting `retries: 3` and boasting *"Our suite is 100% green"* |
| Attach the **Attempt 1 Trace** (the failed run) with `github.run_attempt` in the artifact name | Uploading only the final retry's artifacts (erasing all forensic evidence of the original failure) |
| Explicitly call out **which tests use Mocks** so stakeholders do not misread integration coverage | Equating mocked UI pass with live backend integration pass |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| Model / Team Size | How to Apply | Why? |
| --- | --- | --- |
| **CI/CD / Agile / DevOps (Teams running PR & Nightly Automation)** | **Automate the metrics table** (`$GITHUB_STEP_SUMMARY` / Slack webhook) + have QA write the **Triage** section for red/flaky runs | Machines generate pass counts in 2 seconds; QA's real value is **root-cause classification and action ownership**. |
| **Multi-Squad / Weekly Releases** | **Weekly Automation Health Report** (Flaky Trend + Execution Time + ROI) | Shows Engineering Managers which tests are slowing down PRs and where maintenance investment is needed. |
| **Teams without Automation / Manual-Only Projects** | **Not applicable** | Use the [Manual Test Report](manual-test-report.md) instead. |

---

## 5. Self-Review Checklist

- [ ] Are `Passed (1st try)` and `Flaky (Retry-Pass)` reported separately?
- [ ] Has every `Failed` and `Flaky` test been assigned a root-cause category and an Owner/Ticket?
- [ ] Are Commit SHA, CI Run URL, and Artifacts (HTML/JUnit/Trace) linked and verified free of secrets?
- [ ] Are mocked scopes and any `Skipped` tests (due to environment or branch rules) explicitly disclosed?

---

[← Manual Test Report](manual-test-report.md) · [🏠 Home](../README.md) · [Next: Performance Test Report →](performance-test-report.md)
