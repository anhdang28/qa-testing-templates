# Template: Bug Report (ISTQB-Compliant Defect Report)

> **Reference Standard:** ISTQB CTFL v4.0.1 (Chapter 5.5 — Defect Management) · ISO/IEC/IEEE 29119-3 (Incident Report).  
> **When does this template save you?** When a developer closes your ticket as *"Works on my machine"* because the report lacked concrete steps, input data, or a Request ID. A **Senior-grade Bug Report** speaks through irrefutable evidence (redacted cURL, DB queries, timestamps, and traces) so any engineer can reproduce the defect in under a minute.

> [!IMPORTANT]
> **Golden Rules for Middle / Senior QA Defect Reporting:**
> 1. **Strictly separate Observation from Hypothesis:** *"The response returned two different orderIds and inventory dropped from 2 to -2"* is an observation; *"The service may be skipping the idempotency check before deducting inventory"* is a hypothesis—always label diagnostic hints clearly.
> 2. **Distinguish Severity (technical/business damage) from Priority (urgency to fix):** A typo in the homepage logo has `Low` Severity but `High` Priority right before a major press launch; a crash on a rarely used admin screen has `High` Severity but `Medium` Priority.

---

## 1. Production-Ready Template (Copy-Paste Ready)

````markdown
# [<Module/Component>] <Concise Summary: Action + Location + Observed Consequence>

| Attribute | Details |
| --- | --- |
| **Bug ID / Linked Case** | `BUG-XXXX` · Ref: `<TC-ID / REQ-ID>` |
| **Severity / Priority** | `Critical (Sev1) / High (Sev2) / Medium (Sev3) / Low (Sev4)` · `P0 / P1 / P2 / P3` |
| **Environment / Build** | `<Staging / Pre-prod>` · Build/Commit `<SHA>` · `<Browser/OS/Device>` |
| **Time & Timezone** | `<YYYY-MM-DD HH:mm:ss (+07:00 / UTC)>` |
| **Reproducibility** | `<Always (3/3) / Intermittent (2/5 — timing-dependent)>` |
| **Expected Source** | `<PRD §... / OpenAPI Spec / Q&A-ID Link>` |

## 1. Preconditions
- Test account (PII/passwords redacted), pre-action data state, baseline inventory/balance.

## 2. Steps to Reproduce
1. <Step 1 with exact input data>
2. <Step 2...>
3. <Step 3...>

## 3. Expected vs. Actual Comparison
| Observation Criterion | Expected (Per Contract) | Actual (Observed) |
| --- | --- | --- |
| HTTP Status / UI | <...> | <...> |
| Data / Side Effects (DB/Stock/Ledger) | <...> | <...> |

## 4. Evidence (Tokens/Secrets/PII Redacted)
- **Request / Correlation ID:** `<req-id>`
- **cURL / Request & Response with `<REDACTED>` secrets:**
  ```bash
  curl -X POST ...
  ```
- **Read-Only DB Query / Screenshot / Playwright Trace / HAR:** `<Attach link>`

## 5. Business Impact & Workaround
- Affected user segment, financial or operational risk, and whether any safe workaround exists.

## 6. Additional Investigation Notes (Optional — Hypothesis for Dev)
- *Hint (non-prescriptive):* <Suspected clues observed in logs, network waterfall, or check ordering>
````

---

## 2. Filled Real-World Example (MiniShop — Duplicate Order & Negative Inventory on Retry)

> *Reference example illustrating a production-grade P0 Defect on the Checkout API.*

### `[Checkout API] Retrying POST /orders with the same Idempotency-Key after timeout creates 2 orders and deducts inventory twice`

| Attribute | Details |
| --- | --- |
| **Bug ID / Linked Case** | `BUG-2408` · Ref: `ORD-IDEM-01` / `REQ-102` |
| **Severity / Priority** | **Critical (Sev1)** · **P0 (Release Blocker)** |
| **Environment / Build** | Staging QA (`https://staging.minishop.test`) · Commit `a4c91f2` |
| **Time & Timezone** | `2026-12-03 14:22:10 (+07:00)` |
| **Reproducibility** | Always (`3/3` consecutive runs reproduced) |
| **Expected Source** | `MiniShop OpenAPI v1.1 §POST /orders` + `Q&A-01 (2026-12-01)` |

#### 1. Preconditions
- Test buyer account `U-101` (`buyer@example.test`) is logged in.
- `SKU-RED` unit price is `120,000 VND`, initial stock `availableQty = 2`.
- Cart `cart-8812` contains `2` units of `SKU-RED`.

#### 2. Steps to Reproduce
1. Send `POST /orders` (attempt 1) with header `Idempotency-Key: qa-bug-2408-k1` and body `{ "cartId": "cart-8812" }`.
2. Receive `201 Created` (record `orderId = O-9001`).
3. Resend the **exact same** request from Step 1 with the same `Idempotency-Key: qa-bug-2408-k1` and identical body.
4. Check `GET /inventory/SKU-RED` and query the `orders` table for `cart_id = 'cart-8812'`.

#### 3. Expected vs. Actual

| Criterion | Expected (Per Spec v1.1) | Actual (Observed) |
| --- | --- | --- |
| 2nd Attempt Response | `200`/`201`, returning the **same `orderId = O-9001`** | `201 Created`, generating a new **`orderId = O-9002`** |
| Orders for `cart-8812` | `1` order | **`2` orders** (`O-9001`, `O-9002`) |
| `SKU-RED` Stock After Retry | `0` (deducted once: `2 → 0`) | **`-2`** (deducted twice, violating non-negative stock invariant) |

#### 4. Evidence (Secrets Redacted)
- **Request IDs:** Attempt 1 `x-req-id: 91a0-f1` · Attempt 2 `x-req-id: 91a0-f9`.
- **Reproducible cURL:**
  ```bash
  curl -i -X POST https://staging.minishop.test/orders \
    -H "Authorization: Bearer <REDACTED>" \
    -H "Idempotency-Key: qa-bug-2408-k1" \
    -H "Content-Type: application/json" \
    -d '{"cartId":"cart-8812"}'
  ```
- **Read-Only DB Output:** `SELECT id, total_vnd, status FROM orders WHERE cart_id = 'cart-8812';` returns 2 rows (`O-9001`, `O-9002`), each for `240,000 VND`.
- **Playwright Trace:** Attached `trace-ord-idem-01.zip` (verified free of production tokens).

#### 5. Impact & Investigation Hint
- **Impact:** Customers double-clicking checkout on slow connections will trigger duplicate orders, negative inventory corruption, and potential double-charging via Wallet ABC. No safe workaround exists → **Release v2.4 Blocker**.
- **Hint for Dev *(Hypothesis)*:** Observed that the `Idempotency-Key` header is transmitted intact on attempt 2, yet the server bypasses key lookup (possibly due to case-sensitive header parsing or a missing `UNIQUE(customer_id, idempotency_key)` DB constraint).

---

## 3. Severity vs. Priority Reference Matrix

| Level | Severity (Technical / Business Impact) | Priority (Fix Urgency) |
| --- | --- | --- |
| **Critical / P0** | Financial loss, inventory corruption, data leak/BOLA, complete primary flow outage, no workaround | Fix immediately (Hotfix / Release Blocker) |
| **High / P1** | Major functionality broken or missing, painful workaround | Fix within the current Sprint / before Release |
| **Medium / P2** | Secondary flow defect, unclear validation message, moderate UI glitch | Schedule for the next Sprint |
| **Low / P3** | Minor copy typo, 2px layout shift, zero functional impact | Add to Backlog, fix opportunistically |

---

## 4. Best Practices & Anti-Patterns to Avoid

| Do (Best Practice) | Avoid (Anti-Pattern) |
| --- | --- |
| Follow the title formula **`[Module] Action + Observed Defect`** so Jira backlogs are instantly scannable | Vague titles like *"Checkout bug"*, *"API broken"*, or *"Wrong output"* |
| Attach redacted **cURL / Request ID / Timestamp / Short Video / Trace** | Pasting a cropped screenshot missing the URL, console logs, and error message |
| **1 Bug Report = 1 Independent Root Defect** for clean ownership, cycle-time tracking, and closure | Bundling 5 unrelated bugs into one ticket so 4 get fixed while the ticket stays stuck open |
| Keep an **objective, neutral tone focused strictly on system behavior** | Personal blame (*"Dev wrote sloppy code and forgot a null check"*) |

---

## 5. Which SDLC Models & Team Sizes Fit Best?

| SDLC Model / Team Size | Recommended Usage | Why? |
| --- | --- | --- |
| **All Models (Agile / Waterfall / Kanban)** | **Mandatory for any defect not fixed immediately on the spot** | High-signal Bug Reports eliminate 50–70% of QA–Dev back-and-forth ping-pong. |
| **Co-located Agile Teams / Minor In-Sprint Bugs** | **Streamline to 4 mandatory fields:** Title + Steps + Expected/Actual + Evidence inside a Jira sub-task | Fast and low-ceremony while remaining fully reproducible. |
| **Multi-Squad / Remote / Cross-Timezone / Outsourcing** | **Enforce the full 6-section template** | Engineers in another timezone must reproduce the defect on the first read without waiting for QA to wake up. |

---

## 6. Self-Review Checklist Before Clicking "Create Bug"

- [ ] Have you searched Jira/issue tracker first to verify this bug is not already logged (avoid duplicates)?
- [ ] Have you cross-checked Expected behavior against the **Spec/PRD/Q&A Log** to rule out a requirement misunderstanding?
- [ ] Have you reproduced the defect at least **twice** (and documented the hit rate if intermittent)?
- [ ] Have you scrubbed all `Authorization` tokens, passwords, and customer PII from screenshots, logs, and cURL commands?

---

[← Test Checklist](../02-test-design/test-checklist.md) · [🏠 Home](../README.md) · [Next: Manual Test Report →](../04-reporting/manual-test-report.md)
