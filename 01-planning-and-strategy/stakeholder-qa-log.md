# Template: Stakeholder Q&A Log

> **Standard Reference:** ISTQB CTFL v4.0.1 (Chapter 3 — Static Testing / Early Review & Chapter 4 — Test Basis Analysis).  
> **When does this template save you?** When you file a carefully investigated bug only to hear the classic comeback: *"That's a feature, not a bug — the PO and I agreed on it verbally last week!"* A **Stakeholder Q&A Log** surfaces ambiguities during Refinement and gets PO, Dev, and external partners to lock in written decisions **before a single line of code is written**.

> [!TIP]
> **Mid / Senior QA Mindset (Shift-Left):** One sharp question raised during Refinement prevents a defect that would cost 3 days of coding and re-testing later. **Never silently guess an expected result and log bugs based on personal assumptions.**

---

## 1. Production-Ready Template (Copy-Paste Ready)

```markdown
# Stakeholder Q&A Log — <Feature / Epic / Release Name>

| Attribute | Details |
| --- | --- |
| Epic / PRD / Spec | <PRD vX.Y / Figma / OpenAPI Link> |
| QA Owner | <QA Name> |
| Stakeholders | <PO / BA / Tech Lead / Partner> |
| Last Updated | <YYYY-MM-DD> |

## Question Tracker (Q&A Log)

| ID | Area / Spec Ref | Question & Context (Include Proposed Options) | Risk if Unresolved | Owner | Status | Agreed Decision (Answer) | Resolved Date & Impact |
| --- | --- | --- | --- | --- | :---: | --- | --- |
| QA-01 | <Section 3.2> | <Describe ambiguity + Option A vs Option B> | <High/Med/Low + impact> | <@PO / @Dev> | `Open` / `Clarified` / `Assumed` | <Official decision> | <YYYY-MM-DD · Update PRD/TC> |

## Status Conventions
- **`Open (Blocking)`:** Cannot finalize expected behavior; blocks implementation or release sign-off.
- **`Assumed (Pending Confirm)`:** QA proposes a sensible default to avoid stalling progress, with an explicit deadline after which silence counts as agreement.
- **`Clarified`:** Formally answered and synced back into the PRD/Spec and affected Test Cases.
- **`Deferred`:** Pushed to a future release (moved to `Out-of-Scope` in the Test Plan).
```

---

## 2. Filled Real-World Example (MiniShop ↔ Wallet ABC)

| ID | Area / Spec Ref | Question & Proposed Options | Risk if Unresolved | Owner | Status | Agreed Decision (Answer) | Resolved Date & Impact |
| --- | --- | --- | --- | --- | :---: | --- | --- |
| `QA-01` | `POST /orders` · PRD §2.1 | When a buyer double-clicks **Pay Now**, does the frontend resend the **same `Idempotency-Key`** or generate a new key per click? If a new key is generated, should one `cartId` be allowed to create 2 separate orders? | **High (P0)** — Risk of duplicate orders & double inventory deduction | `@PO-Alex` & `@FE-Lead` | `Clarified` | FE reuses the same `intentKey` for an unchanged cart and only mints a new key when the cart changes or the user starts a new order. BE returns `200/201` with the original `orderId` for matching key + payload. | `2026-12-01` · Updated `ORD-IDEM-01`, `UI-02` |
| `QA-02` | `POST /orders` · OpenAPI v1.1 | Sending the **same `Idempotency-Key` with a different payload** (e.g., changing `quantity` from `1` to `2`) or reordered `items` array: should the API return `409 Conflict` or ignore the diff? | **High (P0)** — Misaligned expectations across FE/BE/QA | `@BE-Lead` | `Clarified` | Mismatched payload returns `409 idempotency_conflict` without mutating the original order. Reordered array elements are treated as different payloads (no canonicalization in v1). | `2026-12-01` · Updated `ORD-IDEM-02` |
| `QA-03` | `GET /orders/{id}` · Security | When buyer `U-102` tries to read or cancel `U-101`'s order (BOLA), should the API return **`404 Not Found`** (hiding resource existence) or **`403 Forbidden`**? | **High (P0)** — Leaks order ID existence & breaks test assertions | `@BE-Lead` & `@SecOps` | `Clarified` | Return **`404 not_found`** to prevent resource enumeration. | `2026-12-02` · Updated `AUTH-BOLA-01/02` |
| `QA-04` | `POST /webhooks/wallet-abc` · State Machine | If a buyer successfully **cancels an order** (`CANCELLED`), but 5 seconds later Wallet ABC delivers a valid `PAID` webhook (because the user had already authorized payment): do we keep `CANCELLED` and trigger an **auto-refund**, or transition the order to `PAID`? | **Critical (P0)** — Lost customer funds or shipping a canceled order | `@PO-Alex` & `@Partner-ABC` | `Open (Blocking)` | *Awaiting PO & Wallet ABC partner sign-off by 2026-12-06.* QA has marked `PAY-RACE-01` as `BLOCKED`. | Unresolved · Blocks Release v2.4 sign-off |
| `QA-05` | `GET /products` · Caching | An admin `PATCH`es the Red Shirt price from `120,000 → 130,000 VND`. With a 60s catalog cache TTL, if a buyer checks out at second 30, which price is charged (`120,000 VND` or `130,000 VND`)? | **Medium (P1)** — Price mismatch dispute between catalog and checkout | `@PO-Alex` | `Assumed` | Proposal: Checkout always fetches real-time DB price (`130,000 VND`) and shows a price-change banner if it differs from the cart price. *(Confirm by 17:00 on 2026-12-05).* | Pending confirmation |

---

## 3. Best Practices & Anti-Patterns to Avoid

| Best Practice (Do) | Anti-Pattern (Avoid) |
| --- | --- |
| **Ask questions with concrete proposals (Option A vs Option B)** and spell out business risk so POs can decide quickly | Asking vague questions like *"How should this work?"* or merely complaining *"The spec is incomplete"* |
| **Maintain a single centralized record** (Confluence / Jira comment / Sheet linked to the Epic) as the source of truth | Having hallway conversations or private Slack DMs that nobody can trace weeks later |
| Flag P0 impacts as **Open (Blocking)** and escalate them in the Daily Report and Test Plan risk table | Guessing expected behavior silently, then arguing *"It's a feature, not a bug"* on the final day of the sprint |
| Once a question is `Clarified`, ensure the decision is **synced back into the PRD/Spec** (or linked directly) | Leaving final decisions buried in chat so new devs or other QAs follow the stale spec |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| Model / Team Size | How to Apply Effectively | Why? |
| --- | --- | --- |
| **Agile / Scrum (All sizes)** | **Highly Recommended** (during Backlog Refinement / 3 Amigos) | User Stories are intentionally brief and often omit negative/edge cases; a Q&A Log catches requirement defects at the cheapest stage. |
| **Outsourcing / Distributed Client Projects** | **Mandatory (Formal Q&A Sheet with Response SLA)** | Time-zone gaps and contractual boundaries make timestamped questions and answers essential for protecting timelines. |
| **Third-Party Integrations (Payments, Logistics, Banking)** | **Mandatory** | Critical edge cases (timeouts, webhook retries, clock skew, refunds) are rarely fully specified in initial partner API docs. |
| **Solo QA on Small Features** | **Condense into a numbered comment right on the Jira Ticket** | No need for a separate spreadsheet; a structured `Q1 / Q2` comment tagging `@PO` preserves full audit history effortlessly. |

---

## 5. Self-Review Checklist Before Sharing

- [ ] Have I thoroughly read the PRD, Figma, API spec, and existing system behavior before asking?
- [ ] Does every question cite the exact reference (`Section / Screen / Endpoint`) and **propose Option A/B**?
- [ ] Is risk level (`Blocking` vs `Non-blocking`) clearly marked and routed to the right decision-maker?
- [ ] Have all resolved answers been synced back into the corresponding Test Scenarios and Test Cases?

---

[← Test Plan](test-plan.md) · [🏠 Home](../README.md) · [Next: Test Scenario →](../02-test-design/test-scenario.md)
