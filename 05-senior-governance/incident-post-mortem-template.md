# Template: Blameless QA Incident Post-Mortem

> **Standards Reference:** ISTQB CTFL v4.0.1 (Chapter 5.5 — Defect Management & Root Cause Analysis) · ISO/IEC/IEEE 29119-2 (Continuous Test Process Improvement) · SRE Blameless Post-Mortem Principles.  
> **When does this template save you?** A P0 Production incident just hit (duplicate orders, negative inventory, or a payment outage). If the post-incident meeting devolves into *"Which QA missed testing this?"*, engineers hide facts and the same outage repeats next month. The **Blameless QA Incident Post-Mortem** redirects focus from **blaming individuals** to **uncovering systemic failures and test gaps ("Why Did Our Tests Miss This?")** — turning every incident into a **permanent automated defense guard** in CI/CD.

> [!IMPORTANT]
> **The Blameless Principle:**
> Humans inevitably make mistakes under pressure; it is the job of engineering systems (Architecture, Code Review, Test Suites, Canary, Alerting) to **catch mistakes before they reach customers**. Throughout every Post-Mortem, reference roles, systems, and objective log evidence — never write *"QA X forgot to test."*

```mermaid
sequenceDiagram
    participant User as "Mobile Client (MiniShop)"
    participant API as "Order Service"
    participant DB as "PostgreSQL (Orders and Stock)"
    participant Wallet as "Wallet ABC Gateway"
    User->>API: "POST /orders (Idempotency-Key: key-1)"
    API->>Wallet: "Charge request (15s configured timeout)"
    Note over Wallet: "Wallet ABC latency spikes to 12 seconds"
    Note over User: "Client times out at 5s -> generates fresh key-2 and retries!"
    User->>API: "POST /orders (Idempotency-Key: key-2)"
    API->>DB: "2 requests read stock = 1 concurrently (READ COMMITTED)"
    DB-->>API: "Both see stock >= 1 and commit successfully!"
    Note over DB: "Impact: Duplicate Order and Stock Oversell (-1)"
```

---

## 1. Production-Ready Template (Copy-Paste Ready)

````markdown
# Blameless Incident Post-Mortem — <INC-YYYY-MMDD: Incident Title>

| Attribute | Details |
| --- | --- |
| **Incident ID** | `<INC-YYYY-MMDD>` · Severity: `SEV-1 (Critical)` / `SEV-2 (High)` |
| **Timeline (UTC+7)** | Start: `<HH:MM>` · Detected: `<HH:MM>` · Restored: `<HH:MM>` (Total: `<X min>`) |
| **Incident Commander** | `<SRE / Engineering Lead>` |
| **QA Post-Mortem Lead** | `<Senior QA>` |
| **Document Status** | `Reviewed & Action Items Tracked` |

## 1. Executive Summary & Customer Impact
- **3-Line Summary:** What happened, the core systemic root cause, and how service was restored.
- **Quantified Impact:**
  - Affected users / transactions: `<N users / M orders>`
  - Financial / reconciliation impact: `<Amount / orders requiring refund>`
  - SLA / Error Budget burn: `<% of error budget consumed>`

## 2. Timestamped Timeline & Sanitized Log Evidence
| Timestamp (UTC+7) | Event / Action | Evidence Source (`trace_id` / Alert) |
| --- | --- | --- |
| `<HH:MM:SS>` | `<Triggering event>` | `<Alert / Metric link>` |
| `<HH:MM:SS>` | `<Detection & incident channel opened>` | `<PagerDuty / Slack>` |
| `<HH:MM:SS>` | `<Kill-Switch / Rollback executed>` | `<Deploy / Config log>` |
| `<HH:MM:SS>` | `<Service stability & reconciliation confirmed>` | `<Reconciliation query>` |

### Sanitized Structured JSON Log (PII/Secrets Redacted)
```json
{
  "timestamp": "2026-04-12T13:02:14.281Z",
  "level": "ERROR",
  "service": "minishop-order-svc",
  "trace_id": "trc-20260412-9f4a21c",
  "order_id": "ORD-882910",
  "user_id": "<REDACTED_USER_ID>",
  "idempotency_key": "idem-client-retry-02",
  "event": "STOCK_OVERSELL_DETECTED",
  "sku": "MS-FLASH-01",
  "stock_after": -1,
  "wallet_latency_ms": 12410
}
```

## 3. Root Cause Analysis (5-Whys — System-Focused)
1. **Why 1:** `<What was the direct symptom observed in Production?>`
2. **Why 2:** `<What technical mechanism allowed that symptom to occur?>`
3. **Why 3:** `<Why did application / DB safeguards fail to block it?>`
4. **Why 4:** `<Why did pre-release design or test environments fail to expose it?>`
5. **Why 5 (Root Cause):** `<Underlying architectural, process, or tooling root cause>`

## 4. "Why Did Our Tests Miss This?" (Test Gap Analysis)
| Defense Layer | State Before Incident | Actual Gap | How We Close the Gap |
| --- | --- | --- | --- |
| **Unit Tests** | `<Existing coverage>` | `<Missing scenario>` | `<New test to add>` |
| **API / Contract Tests** | `<Existing coverage>` | `<Missing scenario>` | `<New test to add>` |
| **DB / Concurrency Tests** | `<Existing coverage>` | `<Missing scenario>` | `<New test to add>` |
| **Performance / Chaos Tests** | `<Existing coverage>` | `<Missing scenario>` | `<New test to add>` |
| **Staging Parity / Config** | `<Differences vs Prod>` | `<Missing condition>` | `<Environment upgrade>` |
| **Monitoring & Alerting** | `<Time to detect>` | `<Missing alert>` | `<New alert rule>` |

## 5. Action Items & Mandatory Verification Guards
| ID | Type (Prevent / Detect / Mitigate) | Concrete Engineering Action | Owner | Due Date | Mandatory Verification Guard | Status |
| --- | :---: | --- | --- | :---: | --- | :---: |
| `AI-01` | `Prevent` | `<Code / DB / Contract fix>` | `<Name>` | `<YYYY-MM-DD>` | `<Automated test proving the defect cannot recur>` | `Open` |
````

---

## 2. Filled Real-World Example (`INC-2026-0412`: MiniShop ↔ Wallet ABC Duplicate Order & Stock Oversell During Flash Sale Webhook Delay)

### Incident Record `INC-2026-0412` (SEV-1 — Critical)

| Attribute | Details |
| --- | --- |
| **Incident Window** | `2026-04-12 20:00:05` → `2026-04-12 20:24:10 UTC+7` (**24 minutes**) |
| **Incident Commander** | Hoang Nam Le (SRE Lead) · **QA Post-Mortem Lead:** Minh Anh Nguyen (Senior QA) |
| **Customer Impact** | **37 duplicate orders** created (Wallet ABC charged twice), SKU `MS-FLASH-01` (200-unit allocation) **oversold down to `-14` units**. All 37 affected customers received automated refunds plus compensation vouchers within 3 hours. |

#### 1. Timeline & Correlated Log Evidence (`trace_id`)

| Timestamp (UTC+7) | Event & Action | Evidence / Trace |
| --- | --- | --- |
| `20:00:00` | Flash Sale opens for SKU `MS-FLASH-01` (200 units, traffic surges to 190 RPS). | Grafana `MiniShop-FlashSale` |
| `20:01:42` | Wallet ABC confirmation API & webhook latency spikes from `150ms` to **`9.2s–14.1s`**. | `wallet_abc_p99 = 13840ms` |
| `20:02:14` | Mobile App times out after `5s`; users tap "Retry" — App **generates a fresh UUID `Idempotency-Key`** for the same cart → 2 requests run concurrently and bypass inventory checks. | `trace_id: trc-20260412-9f4a21c` |
| `20:07:30` | Reconciliation job triggers `STOCK_NEGATIVE` (`stock = -14`) and `DUPLICATE_WALLET_CAPTURE` (37 orders). | Alert `PD-99412` |
| `20:09:15` | SRE flips Kill-Switch `ff_wallet_abc_flash_sale = false`, routing all checkout traffic to COD/Card. | Config Audit Log `#4418` |
| `20:24:10` | Duplicate orders locked, Wallet ABC refunds initiated, and zero new oversells confirmed. | Reconciliation Report `#2026-0412` |

```json
{
  "timestamp": "2026-04-12T13:02:14.281Z",
  "level": "ERROR",
  "service": "minishop-order-svc",
  "trace_id": "trc-20260412-9f4a21c",
  "order_id": "ORD-882910",
  "duplicate_of_order_id": "ORD-882904",
  "user_id": "<REDACTED_USER_ID>",
  "idempotency_key_first": "idem-7a1c-first",
  "idempotency_key_retry": "idem-9b4e-regenerated",
  "sku": "MS-FLASH-01",
  "stock_before_tx": 1,
  "stock_after_tx": -1,
  "wallet_abc_latency_ms": 12410
}
```

#### 2. 5-Whys Analysis (Blameless — Systemic Root Cause)
1. **Why 1:** Customers were double-charged and SKU `MS-FLASH-01` inventory dropped to `-14` during Flash Sale.
2. **Why 2:** Two `POST /orders` requests from the same shopper (plus competing shoppers on the final unit) executed concurrently against `stock = 1`.
3. **Why 3:** (a) The Mobile Client regenerated a brand-new `Idempotency-Key` after its `5s` timeout, defeating Backend deduplication; and (b) Backend ran `SELECT stock FROM products` followed by `UPDATE products SET stock = stock - qty` under default `READ COMMITTED` isolation without `AND stock >= qty` or a `CHECK (stock >= 0)` constraint.
4. **Why 4:** Pre-release `k6` load tests used a **fixed `150ms` Wallet ABC stub**, never simulating `10–14s` partner stalls that trigger client-side retry behavior.
5. **Why 5 (Root Cause):** Missing defense-in-depth standards: DB lacked `CHECK (stock >= 0)` + atomic conditional `UPDATE`, Mobile-Backend lacked a durable `Idempotency-Key` contract bound to `cart_version`, and the test suite lacked **Chaos Latency + High-Concurrency Oversell** coverage.

#### 3. "Why Did Our Tests Miss This?" (6-Layer Test Gap Analysis)

| Defense Layer | State Before Incident | Actual Gap (Why We Missed It) | How We Close the Gap |
| --- | --- | --- | --- |
| **Unit Tests** | Single-threaded stock deduction tests existed | Mocked repository ran sequentially, hiding concurrent race conditions | Keep Unit tests for pricing logic; enforce concurrency tests at the real DB integration layer |
| **API / Contract Tests** | Tested replaying the **same** `Idempotency-Key` | No contract test for **client timeout + retry** verifying `Idempotency-Key` stays pinned to `cart_id` | Add Playwright Mobile/API contract test injecting a `5s` timeout and asserting the retry sends the **identical key** |
| **DB / Concurrency Tests** | SQL tests ran sequentially over 1 connection | Missing `CHECK (stock >= 0)` constraint and zero concurrent `POST /orders` contention tests on `stock = 5` | Add `CHECK (stock >= 0)`, switch to `UPDATE ... WHERE stock >= $qty`, and run 20 concurrent requests verifying exactly 5 succeed and 15 receive `409` |
| **Performance / Chaos Tests** | Ran `k6` at 150 RPS with a flat `150ms` stub | Missing **Chaos Slow Dependency** profile (`12s` stub stall on 15% of traffic), hiding Client (`5s`) < Server (`15s`) timeout inversion | Add a `k6` fault-injection profile (`latency = 12s`) and align the timeout chain: Client `8s` > Order API `6s` > Wallet Call `4s` |
| **Staging Parity** | Staging had sparse SKUs and a single worker | No pre-campaign hot-SKU contention drill on Staging | Mandate a hot-SKU concurrency drill before every Flash Sale |
| **Monitoring & Alerting** | Reconciliation job ran every `15 min` | Took `5 min 16 sec` to detect overselling | Add real-time metric `stock_below_zero_events` (alert `< 30 sec`) and `wallet_abc_p95 > 3s` alert |

#### 4. Action Items & Permanent Verification Guards

| ID | Type | Concrete Engineering Action | Owner | Due Date | Mandatory Verification Guard | Status |
| --- | :---: | --- | --- | :---: | --- | :---: |
| `AI-01` | `Prevent` | Add DB constraint `ALTER TABLE products ADD CONSTRAINT chk_stock_non_negative CHECK (stock >= 0)` and update query to atomic `UPDATE products SET stock = stock - $1 WHERE id = $2 AND stock >= $1` | Quoc Bao Tran | `2026-04-15` | `tests/db/stock-concurrency.spec.js`: fire 20 parallel requests for SKU with `stock = 5` → assert exactly 5 succeed, 15 return `409`, final `stock = 0` | Completed |
| `AI-02` | `Prevent` | Mobile App derives deterministic `Idempotency-Key = hash(user_id, cart_id, cart_version)` instead of regenerating UUIDs on Retry | Gia Huy Do (Mobile) | `2026-04-16` | `tests/e2e/checkout-retry-timeout.spec.ts`: stub `5s` timeout on attempt 1 → tap Retry → assert `Idempotency-Key` matches attempt 1 & DB holds exactly `1` order | Completed |
| `AI-03` | `Prevent` | Align timeout hierarchy (`Wallet 4s` < `Order API 6s` < `Client 8s`) + Circuit Breaker when Wallet ABC latency > `3s` | Quoc Bao Tran | `2026-04-17` | `tests/perf/k6-wallet-chaos-delay.js`: inject `12s` delay in Wallet ABC stub → assert API fails fast within `4.2s` with zero dangling orders | Completed |
| `AI-04` | `Detect` | Add real-time Prometheus alerts `minishop_wallet_p95_ms > 3000` (1 min) and `minishop_duplicate_payment_total > 0` (immediate) | Hoang Nam Le | `2026-04-15` | Fire fault-injection drill on Staging; verify PagerDuty pages within `< 45 sec` | Completed |
| `AI-05` | `Prevent` | Add Concurrency & Timeout Chain checks to [Shift-Left Design & RFC Review Checklist](design-and-rfc-review-checklist.md) | Minh Anh Nguyen | `2026-04-18` | PR merged updating checklist and applied to all Q2 RFCs | Completed |

---

## 3. Best Practices & Anti-Patterns to Avoid

| Best Practice (Do) | Anti-Pattern (Avoid) |
| --- | --- |
| Break down **"Why Did Our Tests Miss This?"** layer by layer (Unit/API/DB/Perf/Alerting) to upgrade your test strategy | Writing empty takeaways like *"QA needs to test more carefully next time"* (completely ineffective!) |
| Bind every `Prevent` Action Item to an **automated Verification Guard** running in CI | Pushing a hotfix and closing the incident with no regression test → the same bug returns 3 months later |
| Redact all PII and tokens (`<REDACTED>`) before pasting JSON logs into the Post-Mortem | Pasting raw customer phone numbers, wallet tokens, or emails onto the internal wiki |
| Publish and review the Post-Mortem within **48 hours** while logs and context are fresh | Waiting two weeks until timelines are fuzzy and momentum to fix root causes has faded |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| SDLC Model / Team Size | How to Apply | Why? |
| --- | --- | --- |
| **Agile / Scrum / Kanban (Production SaaS / E-Commerce)** | **Mandatory for every SEV-1 / SEV-2 incident** (or any Production escape touching money/data) | Converts painful real-world outages into durable test assets that continuously harden the platform. |
| **Multi-Squad / Microservices** | **Joint Cross-Squad Post-Mortem** (Backend + Mobile + QA + SRE) | Most severe outages (like `INC-2026-0412`) happen at the boundaries between Client, Server, DB, and third-party gateways. |
| **Solo QA / Startup** | **1-Page Compact Post-Mortem** (5-line Timeline + 5-Whys + 2 Action Items + 1 Regression Test) | Startups cannot afford to suffer the same Production outage twice. |
| **Enterprise / Fintech** | **Formal Incident Audit Record** + SLA tracking for Action Item completion | Satisfies operational risk governance and demonstrates continuous improvement (ISO/IEC/IEEE 29119). |

---

## 5. Self-Review Checklist Before Holding Your Post-Mortem Review

- [ ] Is the entire document strictly **Blameless**, focusing exclusively on systemic, tooling, and process gaps?
- [ ] Have all attached JSON logs and traces been **scrubbed of PII and Secrets (`<REDACTED>`)**?
- [ ] Does **"Why Did Our Tests Miss This?"** pinpoint concrete gaps across layers (Unit, API, DB, Perf, Alerting) instead of vague generalizations?
- [ ] Does every Action Item specify a **Named Owner, Due Date**, and a concrete **Verification Test / Alert Rule** to prevent recurrence?
- [ ] Have all Action Items been converted into tracked Jira/GitHub tickets scheduled into the upcoming sprint rather than left sitting in a doc?

---

[← Design & RFC Review Checklist](design-and-rfc-review-checklist.md) · [🏠 Home](../README.md) · [Next: PR & Automation Review Rubric →](pr-and-automation-review-rubric.md)
