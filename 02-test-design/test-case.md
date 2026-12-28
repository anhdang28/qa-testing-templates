# Template: Test Case (Detailed & Lightweight Agile Variants)

> **Reference Standard:** ISTQB CTFL v4.0.1 (Chapter 4 — Test Analysis & Design: EP, BVA, Decision Table, State Transition; ISO/IEC/IEEE 29119-3 Low-Level Test Case).  
> **When does this template save you?** When a teammate is on leave—or a client asks you to re-verify a payment test from three months ago—and the old note only says *"Enter valid data → OK"*. A **well-engineered Test Case** lets any QA engineer pick it up and execute it identically without guessing, while verifying down to the **side effects in the database, inventory, and ledger**.

> [!IMPORTANT]
> **Middle/Senior QA Rule Against "False Greens":** An API or business-logic Test Case must **NEVER** limit its Expected Result to *"System returns 201 Created"* or *"Success toast is displayed"*. Always assert the **final persisted state** (order count, before/after inventory, ledger rows) and include a **Cleanup/Teardown** step.

---

## 1. Production-Ready Template (Copy-Paste Ready)

### 1.1 Detailed Test Case Template (ISTQB / ISO 29119-3 Standard)

```markdown
| Field | Details |
| --- | --- |
| **Test Case ID** | `<MODULE>-<TYPE>-<NUM>` (e.g., `ORD-IDEM-01`) |
| **Title** | <Concise summary stating action + expected outcome> |
| **Requirement / Scenario Ref** | `<REQ-ID>` · `<TS-ID>` |
| **Priority / Risk** | `P0 (Critical)` / `P1 (High)` / `P2 (Medium)` / `P3 (Low)` |
| **Test Type & Technique** | <Functional / Security / Integration> · <EP / BVA / Decision Table / State Transition> |
| **Layer & Automation Status** | <API / UI / DB> · `Manual` / `Automated (<file:title>)` / `Candidate` |
| **Expected Source (Source of Truth)** | <PRD vX.Y §... / OpenAPI Spec / Approved Q&A-01> |
| **Preconditions** | <Test accounts, data state, baseline inventory, environment> |
| **Test Data (Concrete Inputs)** | <Exact values and boundaries — NEVER write "enter valid data"> |

### Test Steps
| Step | Action | Test Data Used | Expected Result |
| :---: | --- | --- | --- |
| 1 | <...> | <...> | <Exact status / UI / payload> |
| 2 | <...> | <...> | <...> |

### Post-Conditions / Independent Oracle (Side-Effect Verification)
- <Verify DB / Audit API / Inventory / Ledger state after execution>

### Cleanup / Teardown
- <How to restore inventory / cancel test order / purge data tagged with runId>

### Execution Record (Filled During Execution)
- **Build / Env:** `<Staging · Commit SHA>` · **Actual Result:** `<...>` · **Evidence:** `<Link to redacted log/trace/screenshot>` · **Status:** `PASS / FAIL / BLOCKED / NOT RUN`
```

### 1.2 Lightweight Agile / BDD Test Case Template (Given–When–Then)

```markdown
### `<TC-ID>`: <Risk-Focused Title> `[P0 · API · Automated]`
- **Ref:** `REQ-102` / `TS-CHK-02` · **Source:** `MiniShop Contract v1.1`
- **Given:** Buyer `U-101` is authenticated; `SKU-RED` costs `120,000 VND` with stock `2`; cart `cartId` contains `2` units of `SKU-RED`.
- **When:** Send `POST /orders` with `Idempotency-Key: K-001`, receive `201`, then resend the exact same request with the same key and payload.
- **Then (Response):** Both calls return `201`/`200` with the **same `orderId`**, `status = PENDING_PAYMENT`, and `totalAmount = 240000`.
- **And (Independent Oracle):** `GET /qa/orders?cartId=...` returns exactly **1** order; `GET /inventory/SKU-RED` returns `availableQty = 0` (deducted once only).
- **Cleanup:** `POST /orders/{orderId}/cancel` → `200`, confirm `availableQty` returns to `2`.
```

---

## 2. Filled Real-World Example (3 Cases Across Distinct ISTQB Techniques)

### Example A — Decision Table (`ORD-IDEM-01`: Checkout Retry with Same Key)

| Field | Details |
| --- | --- |
| **Test Case ID** | `ORD-IDEM-01` |
| **Title** | Retrying `POST /orders` with the same `Idempotency-Key` and identical payload returns the same `orderId` and deducts inventory only once |
| **Requirement / Scenario Ref** | `REQ-102` · `TS-CHK-02` |
| **Priority / Risk** | `P0 (Critical)` — Risk of duplicate order creation and double inventory deduction |
| **Test Type & Technique** | Reliability / API Integration · **Decision Table (ISTQB 4.2.3)** |
| **Layer & Automation Status** | API · `Automated` (`tests/orders.spec.ts :: ORD-IDEM-01`) |
| **Expected Source** | `MiniShop OpenAPI v1.1` + `Stakeholder Q&A-01 (2026-12-01)` |
| **Preconditions** | Clean Staging environment; `SKU-RED` stock = `2` (unit price `120,000 VND`); Buyer `U-101` has an active `cartId` containing `quantity = 2`. |
| **Test Data** | `sku = "SKU-RED"`, `quantity = 2`, `Idempotency-Key = "qa-idem-20261204-001"` |

| Step | Action | Data | Expected Result |
| :---: | --- | --- | --- |
| 1 | Call `GET /inventory/SKU-RED` to record baseline | Token `U-101` | `200 OK`, `availableQty = 2` |
| 2 | Call `POST /orders` (attempt 1) | `{ "cartId": "<cartId>" }`, Header `Idempotency-Key: qa-idem-20261204-001` | `201 Created`, non-empty `orderId`, `status = "PENDING_PAYMENT"`, `totalAmount = 240000` |
| 3 | Resend `POST /orders` (attempt 2) **identical to Step 2** | Same body & same `Idempotency-Key` | `201` (or `200` per spec), returns the **exact same `orderId` from Step 2**, `totalAmount = 240000` |
| 4 | Using Admin token, call `GET /qa/orders?cartId=<cartId>` | Token `U-900 (admin)` | `200 OK`, `total = 1`, `data[0].orderId` matches Step 2 |
| 5 | Call `GET /inventory/SKU-RED` to verify post-retry stock | Token `U-101` | `200 OK`, `availableQty = 0` (decremented by exactly 2; neither negative nor errored) |

- **Cleanup:** Call `POST /orders/{orderId}/cancel` → `200 OK`, confirm `GET /inventory/SKU-RED` restores `availableQty = 2`.
- **Known Scope Limitation:** This case does not simulate a *network drop after server commit* (covered separately via proxy fault injection in `ORD-IDEM-04`).

---

### Example B — Boundary Value Analysis (BVA) Matrix for `quantity`

Instead of writing 8 repetitive Test Cases with identical structure, Middle/Senior QA engineers consolidate them into a **Data-Driven Test Case Matrix** applying **EP & 3-Value BVA**:

| Sub-Case ID | Input `quantity` (Stock = `2`) | Partition (EP / BVA) | Expected at Cart (`POST /carts/{id}/items`) | Expected at Checkout (`POST /orders`) | Side-Effect Oracle |
| --- | :---: | --- | --- | --- | --- |
| `ORD-BVA-01` | `-1`, `0` | Invalid / Below min (`1-1`) | `422 invalid_item` | Not called | Cart stays empty, stock remains `2` |
| `ORD-BVA-02` | `"2"`, `1.5`, `null` | Invalid type | `422 invalid_item` | Not called | Cart stays empty, stock remains `2` |
| `ORD-BVA-03` | `1` | Valid min boundary | `200 OK` | `201 Created`, `total = 120000` | 1 order created, stock `2 → 1` |
| `ORD-BVA-04` | `2` | Valid max boundary (`= stock`) | `200 OK` | `201 Created`, `total = 240000` | 1 order created, stock `2 → 0` |
| `ORD-BVA-05` | `3` | Invalid max+1 (`stock + 1`) | `200 OK` *(stock not yet deducted)* | `409 insufficient_stock` | **0 orders**, stock remains `2` |

### Example C — Requirement Traceability Matrix (RTM, ISTQB 1.4.4)

An RTM links **Business Requirement → Scenario → Test Case → Automation → Defect**, letting you answer in 10 seconds: *"If Dev modifies `REQ-102` logic, which exact cases must we re-run?"*

| Req ID | Requirement Summary | Scenario | Test Case IDs | Automation Spec | Defect Found | Status (`v2.4.0-rc2`) |
| --- | --- | --- | --- | --- | --- | :---: |
| `REQ-101` | Place multi-item order, calculate total & deduct stock | `TS-CHK-01` | `ORD-01`, `ORD-BVA-01..05` | `tests/orders.spec.ts` | — | `VERIFIED` |
| `REQ-102` | Prevent duplicate orders on retry with same key | `TS-CHK-02`, `TS-CHK-03` | `ORD-IDEM-01`, `ORD-IDEM-02` | `tests/orders.spec.ts` + `UI-02` | `BUG-2408` *(Closed)* | `VERIFIED` |
| `REQ-103` | Prevent overselling when 2 buyers race for last stock | `TS-CHK-04` | `INV-RACE-01` | `tests/concurrency.spec.ts` | — | `VERIFIED` |
| `REQ-104` | Prevent BOLA & client-side price tampering | `TS-CHK-05` | `AUTH-BOLA-01/02`, `ORD-SEC-01` | `tests/auth.spec.ts` + `orders.spec.ts` | — | `VERIFIED` |
| `REQ-105` | Verify HMAC signature & deduplicate Wallet ABC webhooks | `TS-CHK-06` | `PAY-WEBHOOK-03` | `tests/webhook.spec.ts` | — | `VERIFIED` |
| `REQ-106` | Show clear error UX on backend `503` / slow network | `TS-CHK-07` | `UI-07`, `UI-08`, `EXP-01` | `tests/ui/errors.spec.js` *(mock)* | `BUG-2412` *(Deferred)* | `VERIFIED (with P2)` |

---

## 3. Best Practices & Anti-Patterns to Avoid

| Do (Best Practice) | Avoid (Anti-Pattern) |
| --- | --- |
| Specify **concrete test data** (`quantity = 3`, `total = 240000`, `409 insufficient_stock`) | Writing vague prose: *"Enter quantity greater than stock → System shows an appropriate error"* |
| Keep each Test Case focused on **one clear objective or variation group** (atomic & independent) | Cramming 25 steps from sign-up → login → checkout → payment → cancel → password change into one mega-case |
| Attach an **Expected Source** (Spec/PRD/Q&A ID) so defect triage stays objective and dispute-free | Guessing expected status codes (`400` vs. `422`) without checking the API contract |
| Use **Data-Driven Tables** for EP/BVA so cases stay concise, reviewable, and easy to automate (`for...of` / parametrize) | Copy-pasting 15 twenty-line test cases that differ only by a single `quantity` number |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| SDLC Model / Team Size | Recommended Variant | Why? |
| --- | --- | --- |
| **Waterfall / V-Model / Fintech / Healthcare / Outsourcing** | **Template 1.1 (Detailed ISO 29119-3)** | Requires formal audit trails (Traceability) and self-contained handoff so UAT or client teams can execute independently without asking the author. |
| **Agile / Scrum (2–5 QA Engineers, Evolving Product)** | **Template 1.2 (BDD Given–When–Then) for P0/P1 + [Checklist](test-checklist.md) for P2** | Fast to write, readable for Devs/POs, and translates straight into Playwright/Jest code without bloated documentation upkeep. |
| **Solo QA / Early-Stage Startup (Weekly UI Pivots)** | **Write Test Cases only for P0 flows (money/access/data); use Scenarios + Checklists elsewhere** | Rapid UI churn makes click-by-click detailed Test Cases obsolete within two weeks. |

---

## 5. Self-Review Checklist (Peer Review)

- [ ] Can another QA engineer who has never touched this feature execute the case 100% identically without asking verbal questions?
- [ ] Does the Expected Result state exact values, error codes, and statuses, including **side effects beyond the HTTP/UI response**?
- [ ] Is a **Cleanup / Teardown** step defined so test data does not pollute subsequent runs?
- [ ] Have duplicate cases within the same equivalence partition been consolidated to avoid artificial test-count inflation?

---

[← Test Scenario](test-scenario.md) · [🏠 Home](../README.md) · [Next: Test Checklist →](test-checklist.md)
