# Template: Shift-Left Design & RFC Review Checklist

> **Standards Reference:** ISTQB CTFL v4.0.1 (Chapter 3 — Static Testing & Shift-Left Reviews) · ISO/IEC/IEEE 29119-2 (Early Defect Prevention) · ISO/IEC 25010 (Reliability, Security, Maintainability).  
> **When does this template save you?** When Devs spend two weeks implementing a feature, hand it to QA, and you discover there is no way to control system time to test midnight coupon expiration, the DB migration locks the `orders` table during deploy, or inventory deduction has a race condition requiring a full rewrite. The **Shift-Left Design & RFC Review Checklist** enables Senior QA to audit **Technical Design Docs / RFCs before the first line of code is written** — eliminating architectural defects at 10–50× lower cost than Staging or Production fixes.

> [!TIP]
> **Senior QA's Shift-Left Mindset During RFC Reviews:**
> Look beyond *"Does the UI have this button?"* Challenge the design across 6 high-impact engineering pillars: **Testability (can we automate it cleanly?) · Observability (can we diagnose failures fast?) · DB Migration (will deploy crash old pods?) · Idempotency (will retries double-charge?) · Fallback (what happens when a partner goes down?) · Security/Authz (can a tampered client payload slip through?)**.

```mermaid
sequenceDiagram
    participant Dev as "Backend / Tech Lead"
    participant QA as "Senior QA Reviewer"
    participant PO as "Product Owner"
    Dev->>QA: "Share RFC / Technical Design (pre-Sprint)"
    QA->>QA: "Audit 6 Pillars (Testability, Observability, DB, Idempotency, Fallback, Authz)"
    QA->>Dev: "Submit Findings tagged Blocker / High / Medium"
    QA->>PO: "Log business edge-case questions in Stakeholder Q&A Log"
    Dev->>QA: "Update RFC (Expand-and-Contract, Atomic SQL, Clock Hook)"
    QA->>Dev: "Sign off RFC (Approved) -> Begin implementation"
```

---

## 1. Production-Ready Template (Copy-Paste Ready)

```markdown
# Shift-Left RFC / Technical Design Review — <RFC ID & Feature Name>

| Attribute | Details |
| --- | --- |
| **RFC / Design Doc** | `<Link RFC-YYYY-XXX>` · Author: `<Tech Lead / Dev>` |
| **Reviewer (Senior QA)** | `<Full Name>` · Review Date: `<YYYY-MM-DD>` |
| **Review Verdict** | `✅ Approved` / `⚠️ Approved with Conditions` / `🛑 Changes Requested` |
| **Top Architectural Risk Summary** | `<1–2 lines highlighting the highest-impact design risk to resolve before coding>` |

## 1. Six-Pillar Technical Audit

### Pillar 1: Testability Hooks
- [ ] Is there a **Seed / Reset API** (enabled strictly in `local/ci/staging`, hard-disabled in Production) to create isolated test state keyed by `runId`?
- [ ] Do time-dependent rules (coupon expiry, Flash Sale windows, token TTL) support **Deterministic Clock Injection** rather than scattered `Date.now()` / `NOW()` calls?
- [ ] Is a **Feature Flag** planned to decouple code deployment from feature activation?
- [ ] Do external dependencies (payment gateways, SMS, email) support **configurable stub/base URL injection** so timeout/`503` failures can be tested without relying on flaky sandboxes?

### Pillar 2: Observability & PII Hygiene
- [ ] Do all cross-service requests propagate and log a consistent **`X-Correlation-Id` / `trace_id`**?
- [ ] Are logs emitted in **Structured JSON** with explicit business error codes (never bare `Internal Server Error`)?
- [ ] Is **ZERO PII / Secret leakage** enforced (tokens, passwords, card numbers, raw phone numbers masked as `<REDACTED>`) across logs and error responses?
- [ ] Are **business metrics and alerts** designed upfront (e.g., payment decline rate, negative stock, reconciliation mismatch)?

### Pillar 3: Zero-Downtime Database Evolution (Expand-and-Contract Migration)
- [ ] Does the schema migration follow **Expand-and-Contract** (add nullable or safe-default columns first; **never** `DROP` / `RENAME` / enforce bare `NOT NULL` while older pods are still live)?
- [ ] Are indexes on large tables created using non-blocking operations (e.g., PostgreSQL `CREATE INDEX CONCURRENTLY`)?
- [ ] Is there a safe **code rollback strategy** that preserves newly written data without breaking older app versions?

### Pillar 4: Idempotency & Concurrency Safety
- [ ] Do state-mutating financial/order endpoints require **`Idempotency-Key`** and handle all 3 cases properly: first call (`201`), replay with identical payload (return original result), replay with different payload (`409 Conflict`)?
- [ ] Do inventory deductions, coupon quotas, and wallet balances use **atomic SQL / row locking / unique constraints** instead of read-modify-write (`check-then-act` race conditions)?
- [ ] Are Webhooks and message consumers resilient to **duplicate delivery** and **out-of-order events**?

### Pillar 5: Third-Party Fallback & Circuit Breaker
- [ ] Do all outbound HTTP calls define explicit **connect timeouts and read timeouts** (no unbounded defaults)?
- [ ] Is retry behavior bounded with exponential backoff + jitter, retrying **only safe transient errors** (timeout/`502`/`503`/`504`, never `400`/`409`)?
- [ ] Are a **Circuit Breaker**, graceful degradation path, and async reconciliation job defined for slow or unavailable partners?

### Pillar 6: Security & Authz Boundaries
- [ ] Are all prices, discounts, and shipping fees **recalculated server-side** (preventing client Mass Assignment)?
- [ ] Does every read/update/cancel resource endpoint enforce **object-level authorization (BOLA/IDOR)** against the authenticated token's `user_id`?
- [ ] Do partner webhooks verify **HMAC signatures** plus a **timestamp replay window**?
- [ ] Are sensitive endpoints (coupon redemption, login, checkout) protected by **Rate Limiting** against brute-force and scraping?

## 2. RFC Findings & Required Design Revisions Log
| ID | Pillar | Severity | Design Risk / Gap | Requested RFC Change | Owner | Status |
| --- | --- | :---: | --- | --- | --- | :---: |
| `RFC-QA-01` | `<Pillar>` | `Blocker / High / Medium` | `<Brief real-world impact>` | `<Concrete engineering fix>` | `<Dev>` | `Open / Resolved` |
```

---

## 2. Filled Real-World Example (RFC-2026-018: MiniShop ↔ Wallet ABC Tiered Coupon Engine)

> *Context:* The Backend Team submitted draft `RFC-2026-018` for the **MiniShop Tiered Coupon Engine** (tiered promo codes: orders >= 500,000 VND get 10% off capped at 100,000 VND, stackable with free-shipping vouchers, capped at 500 redemptions during Flash Sale windows, syncing discounts to Wallet ABC). Senior QA reviewed the RFC **4 days ahead of Sprint Planning**.

- **Review Verdict:** **`🛑 Changes Requested`** *(1 Race-Condition Blocker and 3 High risks must be resolved prior to coding).*

### Detailed Findings Log for `RFC-2026-018`

| ID | Pillar | Severity | Risk in Draft RFC | Requested Fix Before Coding | Owner | Status |
| --- | --- | :---: | --- | --- | --- | :---: |
| `RFC-QA-01` | **Idempotency & Concurrency** | **`Blocker`** | Draft performs app-level check: `SELECT used_count FROM coupons` → verify `< 500` in Node.js → `UPDATE used_count = used_count + 1`. At 150 RPS during Flash Sale, this will oversubscribe the 500-use budget and allow retried orders to consume 2 redemptions. | Switch to atomic `UPDATE coupons SET used_count = used_count + 1 WHERE id = $1 AND used_count < max_uses RETURNING id` paired with a `coupon_redemptions` table enforcing `UNIQUE (coupon_id, order_id)` inside the order creation transaction. | Quoc Bao Tran | Resolved (v1.1) |
| `RFC-QA-02` | **Testability Hooks** | **`High`** | Draft calls `new Date()` directly to check the `00:00–02:00` Flash Sale validity window. QA cannot automate boundary timestamps (`23:59:59`, `00:00:00`, `02:00:01`) without waiting for real wall-clock midnight. | Inject `ClockProvider` into `CouponService`; allow `X-Test-Clock` header override strictly in `ci/staging` (hard-blocked by middleware when `NODE_ENV=production`). | Minh Khoa Nguyen | Resolved (v1.1) |
| `RFC-QA-03` | **DB Migration** | **`High`** | Draft proposes `ALTER TABLE orders ADD COLUMN discount_amount INT NOT NULL` and mutating `total_amount` in place. During rolling deploy, existing `v2.4` pods will crash on `NOT NULL constraint` violations when inserting orders. | Apply **Expand-and-Contract**: Phase 1 adds `discount_amount INT DEFAULT 0` (safe default) and nullable `coupon_code VARCHAR(32) NULL`; Phase 2 deploys new code writing both; Phase 3 backfills and tightens constraints in a subsequent release. | Tung Pham (DBA) | Resolved (v1.1) |
| `RFC-QA-04` | **Security & Authz** | **`High`** | `POST /orders` request schema accepts both `coupon_code` and `discount_amount` from the Frontend "for display convenience." An attacker can tamper with `discount_amount = 999999` (Mass Assignment) to check out for 0 VND. | Remove `discount_amount` entirely from the `POST /orders` request schema; Backend accepts only `coupon_code[]` and always recomputes discounts server-side from `coupons` and `products`. | Quoc Bao Tran | Resolved (v1.1) |
| `RFC-QA-05` | **Observability & PII** | **`Medium`** | Sample logs in the RFC dump the raw `req.body` containing `customer_phone`, `shipping_address`, and the `Authorization` header — violating PII security policy. | Standardize Structured JSON Logs to emit only `trace_id`, `order_id`, `coupon_code`, `rejection_reason`, `latency_ms`; apply a log sanitizer masking sensitive fields as `<REDACTED>`. | Minh Khoa Nguyen | Resolved (v1.1) |
| `RFC-QA-06` | **Third-Party Fallback** | **`Medium`** | Draft invokes `POST /wallet-abc/sync-discount` synchronously during coupon application with no timeout or Circuit Breaker. If Wallet ABC stalls for 10s, MiniShop's entire cart page hangs. | Enforce a hard `2000ms` timeout + Circuit Breaker (opens if timeouts > 15% over 30s); offload analytics syncing to an async queue so shoppers are never blocked from applying coupons. | Quoc Bao Tran | Resolved (v1.1) |

> [!NOTE]
> **Measured Impact of a 60-Minute RFC Review:** Prevented **1 P0 promotional budget leak**, **1 zero-downtime deployment outage**, and **1 Mass Assignment vulnerability** — while enabling 100% automated Flash Sale boundary-time tests the moment the API hits Dev.

---

## 3. Best Practices & Anti-Patterns to Avoid

| Best Practice (Do) | Anti-Pattern (Avoid) |
| --- | --- |
| Read the RFC and post written findings **at least 24 hours before the Review Meeting**, complete with concrete engineering proposals | Staying silent in design review, then opening a bug two weeks later saying *"This design isn't testable"* |
| Clearly distinguish **`Blocker`** items (must fix before coding) from **`Suggestion`** items (nice-to-have polish) | Turning an RFC review into nitpicking variable names or stylistic preferences |
| Route ambiguous business rules (e.g., does a partial refund restore coupon usage?) to the [Stakeholder Q&A Log](../01-planning-and-strategy/stakeholder-qa-log.md) | Guessing business rules on behalf of the Product Owner |
| Lock down the **Testability Contract** (seed API, test clock, `data-testid`) right inside the RFC | Treating testability as an afterthought *"if we have spare time"* |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| SDLC Model / Team Size | How to Apply | Why? |
| --- | --- | --- |
| **Agile / Scrum (Epics with DB / Payment / Integration changes)** | **Mandatory during Technical Refinement / Architecture Review** | One hour of RFC review saves an entire sprint of rework and blocks structural bugs before coding starts. |
| **Multi-Squad / Microservices** | **Mandatory on Cross-Squad RFCs** (especially Contract, Idempotency, and Observability pillars) | Catches cross-service contract drift early and ensures end-to-end `trace_id` propagation. |
| **Kanban / Startup (Solo QA)** | **Condensed into 6 rapid questions during a 20-minute 3 Amigos huddle** on the Ticket/Draft PR | Zero heavy paperwork while preserving all 6 critical engineering safeguards pre-implementation. |
| **Waterfall / Enterprise** | **Embedded directly into Technical Design Sign-Off (V-Model)** | Aligns directly with ISTQB Static Testing standards and establishes auditable early defect prevention. |

---

## 5. Self-Review Checklist Before Submitting Your RFC Review

- [ ] Is every finding backed by a **concrete engineering failure scenario** rather than personal opinion?
- [ ] Have all **6 pillars** (Testability, Observability/PII, Expand-and-Contract DB, Idempotency/Concurrency, Third-Party Fallback, Security/Authz) been checked?
- [ ] Are **`Blocker`** issues clearly separated from lower-priority recommendations?
- [ ] Have business/partner questions been logged in the [Stakeholder Q&A Log](../01-planning-and-strategy/stakeholder-qa-log.md) for written confirmation?
- [ ] Is the tone **collaborative and solution-oriented**, partnering with Dev to harden the design?

---

[← Quality Metrics Framework](quality-metrics-framework.md) · [🏠 Home](../README.md) · [Next: Incident Post-Mortem Template →](incident-post-mortem-template.md)
