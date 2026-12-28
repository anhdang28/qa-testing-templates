# Template: Test Checklist (Risk-Based Quick Verification)

> **Reference Standard:** ISTQB CTFL v4.0.1 (Chapter 4.4.3 — Checklist-Based Testing).  
> **When does this template save you?** You have 90 minutes before an urgent release cut—nowhere near enough time to run 200 lengthy test cases, yet you cannot afford to miss showstoppers (leaked tokens, BOLA, unconfigured Feature Flags, broken mobile responsive layout). A **Test Checklist** works like a pilot's pre-flight checklist: short, sharp, and forged from your product's hardest-earned lessons.

> [!TIP]
> According to **ISTQB CTFL v4.0.1**, checklist-based testing delivers peak value when items are **built from domain experience, historical defects, and real operational risks**—and **maintained continuously** (adding every serious defect that ever escaped to production, while retiring obsolete checks or items already locked down by reliable CI automation gates).

---

## 1. Production-Ready Template (Copy-Paste Ready)

```markdown
# Test Checklist — <Release / Feature / Verification Pass Name>

| Attribute | Details |
| --- | --- |
| Build / Version | `<vX.Y.Z · Commit SHA>` |
| Environment | `<Staging / Pre-prod>` · `<Chrome 13x / Safari iOS 18>` |
| Executed By | `<QA Name>` · Date: `<YYYY-MM-DD>` |

## Status Conventions
- `[x]` **PASS** · `[!]` **FAIL (with Bug ID)** · `[-]` **N/A (state reason)** · `[?]` **BLOCKED**

| ID | Category | Verification Item | Priority | Status | Notes / Bug ID / Evidence |
| --- | --- | --- | :---: | :---: | --- |
| CL-01 | <Auth & Security> | <Missing or expired token returns 401 with zero data leakage> | P0 | `PASS` | <Run ID / Link> |
| CL-02 | <Core Flow> | <...> | P0 | `FAIL` | <BUG-102> |
```

---

## 2. Filled Real-World Example (Release Readiness Checklist — MiniShop v2.4)

### 2.1 Pre-Release Quick Verification Checklist (Functional + Security + Data + Ops)

| ID | Category | Verification Item | Priority | Status | Notes / Evidence |
| --- | --- | --- | :---: | :---: | --- |
| `CL-01` | **Auth & Access** | Invalid password login returns `401` and issues no token; logout revokes token immediately | P0 | `PASS` | CI Playwright `AUTH-LIFE-01`, `AUTH-LOGOUT-01` |
| `CL-02` | **Security (BOLA/RBAC)** | User `U-102` cannot read or cancel `U-101`'s order (`404`); Buyer cannot call `POST /products` (`403`) | P0 | `PASS` | CI Playwright `AUTH-BOLA-01/02`, `CAT-AUTH-01` |
| `CL-03` | **Security (Tampering)** | Sending tampered `totalAmount: 1` or `status: "PAID"` in `POST /orders` is ignored by server and recalculated from catalog | P0 | `PASS` | CI Playwright `ORD-SEC-01` |
| `CL-04` | **Checkout & Idempotency** | Double-click / retry with same `Idempotency-Key` creates exactly 1 order and deducts stock once; modified payload returns `409` | P0 | `PASS` | Playwright `ORD-IDEM-01/02` + Newman `17/17` |
| `CL-05` | **Webhook & Payment** | Rejects invalid HMAC signature, timestamp drift `>300s`, and mismatched amount (`409`); duplicate Wallet ABC webhook writes exactly 1 ledger row | P0 | `PASS` | Staging sandbox run `#20261204-A` |
| `CL-06` | **Database & Migration** | Migration `002_add_order_source.sql` runs cleanly on Staging clone preserving legacy orders, with 0 reconciliation mismatches across `orders ↔ order_items ↔ payments` | P0 | `PASS` | SQL reconciliation query = `0 rows` |
| `CL-07` | **Cross-Browser / Responsive** | Purchase flow renders cleanly with no broken Checkout CTA on Chrome Desktop, Safari iOS (375px), and Android Chrome | P1 | `PASS` | Manual verification on iPhone 15 / Pixel 8 |
| `CL-08` | **Observability & Hygiene** | Server logs & CI artifacts do **not** print `Authorization: Bearer ...`, passwords, or customer PII; Staging test data cleaned up | P0 | `PASS` | Verified Staging logs & CI artifacts |
| `CL-09` | **Rollback & Feature Flag** | Confirmed toggling Feature Flag `wallet_abc_enabled` disables the Wallet ABC gateway cleanly without impacting COD checkout | P0 | `BLOCKED` | Waiting on DevOps for Staging flag toggle permission (`OPS-88`) |

---

## 3. Best Practices & Anti-Patterns to Avoid

| Do (Best Practice) | Avoid (Anti-Pattern) |
| --- | --- |
| Write each Checklist item with an **explicit pass criterion** (*"Logout revokes token → subsequent API call returns 401"*) | Writing vague reminders like *"Check login"* or *"Check payment"* that two QA engineers interpret differently |
| Convert **every high-severity production escape** into a new Release Checklist item (Retrospective feedback loop) | Reusing a stale 2-year-old Checklist file that is never updated |
| Include an **Evidence / Automation Run Link** column to distinguish CI-verified checks from manual checks | Blindly ticking `PASS` down the list for compliance without attaching evidence |
| Keep the Checklist focused on the 15–30 highest-risk items (scannable in 1–2 hours before release) | Bloating the Checklist to 400 unprioritized rows, causing checklist fatigue and missed P0s |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| SDLC Model / Team Size | Suitability | Why? |
| --- | --- | --- |
| **Startup / Solo QA / Rapid Prototyping** | **Exceptional (Primary daily tool)** | Instead of spending 2 days authoring 100 Test Cases for a UI that changes weekly, a sharp 25-item Checklist covers core risks in a few hours. |
| **Agile / Scrum / Kanban (Daily or Weekly Releases)** | **Highly Suitable for Smoke, Regression & Pre-Release Gates** | Lightweight, repeatable before every deployment, and pairs naturally with CI automation summaries. |
| **Newly Onboarded QA (Junior) or Outsourcing Handoffs** | **NOT recommended standalone for complex business flows** | Checklists omit step-by-step instructions and concrete inputs; newcomers lacking context easily misinterpret or skip preconditions → pair with [Test Case](test-case.md). |
| **Strictly Audited Industries (Healthcare, Aviation, Core Banking)** | **Supplementary only (Release Gate), never a Test Case replacement** | Audits mandate granular step-by-step execution evidence and tighter traceability than a Checklist provides. |

---

## 5. Self-Review Checklist

- [ ] Does every item have an assigned priority (`P0/P1/P2`) and a clear, unambiguous PASS criterion?
- [ ] Is there a clear distinction between items covered by **CI Automation** versus **Manual verification**?
- [ ] Have lessons from recent production incidents been folded into the checklist?
- [ ] Is every `FAIL` or `BLOCKED` item linked to its corresponding Bug ID or Ticket ID?

---

[← Test Case](test-case.md) · [🏠 Home](../README.md) · [Next: Bug Report →](../03-defect-and-execution/bug-report.md)
