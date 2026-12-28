# Template: Automation PR & Test Code Review Rubric

> **Standards Reference:** ISTQB CTFL v4.0.1 (Chapter 3.2 — Static Reviews & Chapter 6 — Test Automation Engineering) · ISO/IEC 25010 (Maintainability, Reliability, Security).  
> **When does this template save you?** When a Junior/Mid QA or Dev opens a Pull Request (PR) adding 25 new Playwright/API tests, CI turns green, yet a week later the suite flakes constantly, staging tokens leak in logs, or worse — **tests stay green even when the API miscalculates prices** because they only assert `status === 200`. The **Automation PR & Test Code Review Rubric** provides an objective 6-dimension scoring system so Senior QA can **block "false-green" tests right at the PR Gate** while **mentoring teammates** through constructive, concrete feedback.

> [!WARNING]
> **Zero-Tolerance Blocking Rule:**
> Any test PR scoring **`0` on any of the 6 dimensions** (especially *False-Green Oracle*, *Hardcoded Secret/PII*, *Shared Mutable Data*, or *Arbitrary `waitForTimeout`*) MUST receive **`Request Changes`** — **regardless of how high the total score is**. Merging a single bad test into `main` creates months of flaky maintenance debt for the entire team.

```mermaid
flowchart LR
    PR["New Pull Request (Playwright / API / DB Tests)"] --> CI["Automated CI Checks (Lint, Typecheck, Secret Scan, Test Run)"]
    CI -->|"Fail"| F1["Author Fixes CI Failures Before Requesting Review"]
    CI -->|"Pass"| R["Senior QA Scores 6-Dimension Rubric (0-3 pts each)"]
    R --> B{"Any Dimension = 0?"}
    B -->|"Yes (Blocker)"| RC["Request Changes + Mentoring Comment (Before/After)"]
    B -->|"No and Total >= 14/18"| AP["Approve (Merge to main)"]
    B -->|"No but Total < 14/18"| PR2["15-Min Pair-Refactor with Author"]
```

---

## 1. Production-Ready Template (Copy-Paste Ready)

```markdown
# Automation PR Review — <PR #ID & PR Title>

| Attribute | Details |
| --- | --- |
| **Pull Request** | `<#PR-ID>` · Author: `<QA / Dev Name>` · Reviewer: `<Senior QA>` |
| **Change Scope** | `<Unit / API / DB / Playwright E2E · Specs added/modified>` |
| **CI Runtime Impact** | `<+XX seconds on PR Gate / Nightly>` |
| **Total Rubric Score** | `<X / 18>` · Zero-Score Dimensions (Blockers): `<0 / N>` |
| **Review Verdict** | `✅ Approve` / `💬 Approve with Minor Comments` / `🛑 Request Changes` |

## 1. Six-Dimension Scoring Rubric (0 to 3 Points per Dimension)

| Dimension | 0 Points (Blocker — Do Not Merge) | 1 Point (Major Revision Needed) | 2 Points (Meets Standard) | 3 Points (Exemplary) | Score |
| --- | --- | --- | --- | --- | :---: |
| **1. Independent Oracle vs False-Green** | Only asserts `status === 200`, tautological assertions (`expect(true)`), or swallows errors in `try/catch` | Asserts 1–2 surface fields while ignoring critical side effects | Asserts full response contract + business state transitions | Verifies an **Independent Oracle** (DB state, stock delta, ledger, audit count) beyond the HTTP response | `<0-3>` |
| **2. Test-Data Isolation & Cleanup** | Uses shared static accounts/SKUs that collide under parallel workers; no cleanup | Creates fresh data but leaves orphan records if a test fails mid-way | Uses `runId` / isolated fixtures with post-test cleanup | 100% worker-safe, cleans up in `finally` / `test.afterEach`, passes 10 consecutive repeat runs cleanly | `<0-3>` |
| **3. Locator & Async Determinism** | Uses hardcoded **`waitForTimeout` / `sleep`**, absolute XPath, or brittle CSS chains (`.btn > div:nth-child(3)`) | Overuses `networkidle` or relies on volatile copy selectors | Uses `getByRole` / `getByTestId` + web-first auto-retry assertions | 100% deterministic, awaits explicit events/responses, zero race conditions | `<0-3>` |
| **4. Negative, Boundary & Security Coverage** | Only 1 happy path for a high-risk feature | Includes 1 basic error case but misses boundaries/auth | Covers Happy Path + Negative + Boundary via EP/BVA | Covers Security/Idempotency (BOLA, invalid payload, retry, timeout) proportional to risk | `<0-3>` |
| **5. CI Runtime Budget & Layer Placement** | Packs validation checks into slow UI tests, repeats UI login per test, blows PR Gate budget | Right layer but bloated setup adds unnecessary runtime | Proper layer placement (Unit/API/UI); seeds state/auth via API or `storageState` | Parallel-optimized, tagged cleanly (`@smoke` / `@nightly`), keeps PR Gate blazing fast | `<0-3>` |
| **6. Secret & PII Hygiene** | Hardcodes tokens/passwords/API keys in source or prints sensitive values to logs/traces | Uses local config files prone to accidental commits | Reads 100% from env vars / CI Secrets, never logs secrets | Synthetic test data + `<REDACTED>` sanitizer on all failure logs and attachments | `<0-3>` |

## 2. Constructive Mentoring Comment Prefixes
- **`[Blocker]`:** Mandatory fix prior to merge (0-point dimension, flaky/false-green/secret exposure risk).
- **`[Major]`:** Strongly recommended in this PR for long-term stability and maintainability.
- **`[Suggestion]`:** Optional readability or optimization improvement (non-blocking).
- **`[Praise]`:** Call out strong engineering practices to reinforce good habits!

## 3. Actionable Feedback for the Author
- **`[Praise]`** `<Specific strength observed>`
- **`[Blocker]`** `<file:line>` — `<Explain WHY it poses a risk + provide a clean replacement snippet>`
- **`[Major]`** `<file:line>` — `<Explanation + recommendation>`
```

---

## 2. Filled Real-World Example (PR #418 Review: MiniShop ↔ Wallet ABC Playwright + API Suite)

> *Context:* A Mid QA opened **PR `#418`** adding a test for the MiniShop Wallet ABC checkout flow. Below is the excerpt submitted in PR `#418` prior to review:

```ts
// tests/e2e/wallet-checkout.spec.ts (Excerpt from PR #418 — CONTAINS MULTIPLE RISKS)
import { test, expect } from '@playwright/test';

const STAGING_TOKEN = 'Bearer msp_stg_998120aabbccdd_hardcoded_demo';

test('user can checkout with Wallet ABC', async ({ page, request }) => {
  await page.goto('/login');
  await page.fill('#email', 'shared-qa@minishop.test');
  await page.fill('#password', 'Pass1234!');
  await page.click('.login-form > button:nth-child(2)');
  await page.waitForTimeout(3000);

  const res = await request.post('/api/v1/orders', {
    headers: { Authorization: STAGING_TOKEN },
    data: { sku: 'SKU-SHARED-001', qty: 1, paymentMethod: 'WALLET_ABC' }
  });
  expect(res.status()).toBe(200);
});
```

### Rubric Scorecard for PR `#418`

| Dimension | Score | Brief Assessment |
| --- | :---: | --- |
| **1. Independent Oracle vs False-Green** | **`0`** | Only asserts `res.status() === 200` (and order creation should return `201`), ignores `order_id`, `PENDING_PAYMENT` state, inventory deduction, and total amount accuracy. |
| **2. Test-Data Isolation & Cleanup** | **`0`** | Shares static `shared-qa@minishop.test` and `SKU-SHARED-001` — parallel workers will collide and leave uncleaned data. |
| **3. Locator & Async Determinism** | **`0`** | Uses hardcoded `await page.waitForTimeout(3000)` and fragile positional selector `.login-form > button:nth-child(2)`. |
| **4. Negative, Boundary & Security Coverage** | **`1`** | Covers only 1 happy path; missing duplicate `Idempotency-Key` retry, `qty <= 0`, and out-of-stock (`409`) checks. |
| **5. CI Runtime Budget & Layer Placement** | **`1`** | Performs UI browser login even though the actual call uses `request.post` with a static token — wasting ~5 seconds of browser startup. |
| **6. Secret & PII Hygiene** | **`0`** | Hardcodes `STAGING_TOKEN` and a password directly in Git source! |
| **TOTAL SCORE** | **`2 / 18`** | **4 Blockers → `🛑 Request Changes`** |

### Senior QA Mentoring Feedback Posted on PR `#418`

- **`[Praise]`** Thanks for moving quickly to cover the Wallet ABC checkout integration within the sprint and keeping the spec cleanly scoped under `wallet-checkout`!
- **`[Blocker]` (Dimension 6 — Secret Hygiene):** Remove `STAGING_TOKEN` and the hardcoded password immediately (and rotate the staging token if already pushed to the remote). Read credentials strictly from `process.env.QA_API_TOKEN` injected via GitHub Actions Secrets.
- **`[Blocker]` (Dimension 1 — Independent Oracle):** Checking only `expect(res.status()).toBe(200)` creates a **false-green** risk (the test wouldn't catch miscalculated totals or missing inventory deductions). Assert `201`, verify `totalAmount` against catalog pricing, and query the product endpoint (or DB oracle) to confirm `stockAfter === stockBefore - 1`.
- **`[Blocker]` (Dimension 2 — Isolation & Cleanup):** Avoid sharing `SKU-SHARED-001` across parallel workers. Provision a dedicated SKU/user via `createIsolatedCheckoutFixture` and clean it up in `finally`.
- **`[Blocker]` (Dimensions 3 & 5 — Determinism & Layer Placement):** Since this validates the order-creation API, drop the unnecessary UI login and `waitForTimeout(3000)` — cutting runtime from ~6 seconds to `< 400ms` and eliminating 100% of UI flakiness.

#### Suggested Refactored Code (Before → After Reference for the Author)

```ts
// tests/api/wallet-checkout.spec.ts (After Applying All 6 Rubric Dimensions)
import { test, expect } from '@playwright/test';
import { createIsolatedCheckoutFixture } from '../helpers/fixtures';

test.describe('MiniShop Checkout — Wallet ABC @smoke', () => {
  test('POST /orders creates a valid order, decrements stock accurately, and enforces Idempotency-Key', async ({ request }) => {
    const fixture = await createIsolatedCheckoutFixture(request, { initialStock: 5, unitPrice: 250_000 });
    const idempotencyKey = `idem-${fixture.runId}`;

    try {
      const createRes = await request.post('/api/v1/orders', {
        headers: {
          Authorization: `Bearer ${fixture.accessToken}`,
          'Idempotency-Key': idempotencyKey,
        },
        data: { sku: fixture.sku, qty: 2, paymentMethod: 'WALLET_ABC' },
      });

      expect(createRes.status()).toBe(201);
      const order = await createRes.json();
      expect(order.status).toBe('PENDING_PAYMENT');
      expect(order.totalAmount).toBe(500_000);

      // Independent Oracle: verify actual inventory decreased by exactly 2 units
      const productRes = await request.get(`/api/v1/products/${fixture.sku}`, {
        headers: { Authorization: `Bearer ${fixture.accessToken}` },
      });
      expect(productRes.status()).toBe(200);
      expect((await productRes.json()).stock).toBe(3);

      // Idempotency retry check: replaying the same key must not deduct stock twice
      const retryRes = await request.post('/api/v1/orders', {
        headers: {
          Authorization: `Bearer ${fixture.accessToken}`,
          'Idempotency-Key': idempotencyKey,
        },
        data: { sku: fixture.sku, qty: 2, paymentMethod: 'WALLET_ABC' },
      });
      expect(retryRes.status()).toBe(200);
      expect((await retryRes.json()).orderId).toBe(order.orderId);
    } finally {
      await fixture.cleanup();
    }
  });
});
```

---

## 3. Best Practices & Anti-Patterns to Avoid

| Best Practice (Do) | Anti-Pattern (Avoid) |
| --- | --- |
| Automate mechanical checks (formatting, lint, banning `waitForTimeout`, secret scanning) via **ESLint/CI** so humans focus on **Oracles, Isolation & Risk** | Spending 30 minutes commenting on indentation while letting a false-green test slip through |
| Always explain **WHY** (concrete CI/Flaky/Security impact) and attach **one concise code example** when mentoring Junior/Mid QAs | Leaving terse comments like *"Fix this line, it's wrong"* that discourage teammates and teach nothing |
| Apply the **exact same Rubric** to QA test PRs and Dev test PRs alike | Reviewing QA strictly while rubber-stamping `LGTM` on Dev test changes |
| Jump on a 15-minute **Pair-Refactor** whenever a PR hits 3+ Blockers instead of dragging out 5 rounds of GitHub comments | Turning PR review into a 4-day comment thread that stalls the sprint |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| SDLC Model / Team Size | How to Apply | Why? |
| --- | --- | --- |
| **Agile Team (2–5 QAs with Junior/Mid engineers)** | **Mandatory on every Automation Test PR** (embed a compact 6-item checklist in `.github/pull_request_template.md`) | The fastest lever to level up team engineering quality and stop suites from turning into flaky graveyards. |
| **Multi-Squad / Engineering Org (Devs + QAs co-authoring tests)** | **Enforce via CODEOWNERS Review Policy** + custom ESLint rules banning `waitForTimeout` | Protects shared test-suite integrity when dozens of engineers contribute to the same repo. |
| **Solo QA / Startup** | **Use as a 3-minute Self-Review Checklist before self-merging PRs** | Even working solo, running the 6 checks prevents you from creating flaky debt for your future self next month. |
| **Outsourcing / Vendor QA** | **Adopt as the Automation Code Acceptance Criteria (Definition of Done)** | Prevents inheriting 500 unstable, false-green scripts at contract handoff. |

---

## 5. Self-Review Checklist for Senior QA Before Clicking Approve

- [ ] Have I verified this test would **genuinely FAIL** if the underlying business logic broke (not False-Green)?
- [ ] Are there zero `waitForTimeout`, `sleep`, fragile positional selectors, or shared uncleaned data fixtures?
- [ ] Are zero secrets, tokens, or real PII present in the diff, fixtures, or snapshots?
- [ ] Does the test live at the right layer (Unit/API/DB/UI) without violating the PR CI Gate runtime budget?
- [ ] Does my review acknowledge strengths (`[Praise]`) and clearly separate `[Blocker]` from `[Suggestion]` items?

---

[← Incident Post-Mortem Template](incident-post-mortem-template.md) · [🏠 Home](../README.md) · [Template Selection Matrix by SDLC & Team Size →](../guides/sdlc-and-team-size-matrix.md)
