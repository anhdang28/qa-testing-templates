# Template: Test Scenario & Exploratory Testing Charter

> **Reference Standard:** ISTQB CTFL v4.0.1 (Chapter 1.4 — Test Analysis: *Test Conditions & High-Level Test Cases*, Chapter 4.4 — Exploratory Testing).  
> **When does this template save you?** Have you ever spent two full days writing 80 detailed Test Cases, only for the PO to say during review, *"Oh, that flow changed"*? **Test Scenarios** let you sketch out **"WHAT needs to be tested?"** in 15 minutes so the PO and Dev Lead can approve coverage upfront—saving hours of rework and exposing missing risk branches immediately.

> [!NOTE]
> **Quick Comparison — Scenario vs. Test Case vs. Checklist:**
> - **Test Scenario (WHAT):** A one-line description of a business situation or verification objective (*"Verify checkout retry on flaky network does not create duplicate orders"*). One Scenario typically expands into 3–8 Test Cases.
> - **[Test Case](test-case.md) (HOW):** Concrete input data, step-by-step actions, measurable Expected Results, and an independent Oracle so anyone can reproduce the exact same execution.
> - **[Test Checklist](test-checklist.md) (QUICK VERIFY):** A fast tick-box verification list (`Pass/Fail/N/A`) built for high-speed Regression, Release Gates, or QA engineers who already know the domain inside out.

---

## 1. Production-Ready Template (Copy-Paste Ready)

### 1.1 High-Level Test Scenario Table

```markdown
# Test Scenarios — <Feature / Module Name>

| Attribute | Details |
| --- | --- |
| Requirement / Epic | <PRD / Jira Epic Link> |
| Designed By | <QA Name> |
| Reviewed By (3 Amigos) | <PO / Dev Lead> |

| Scenario ID | Req ID | Group / Module | Scenario Description (WHAT to verify) | Test Type | Planned ISTQB Technique | Risk Level | Suggested Test Layer | Status |
| --- | --- | --- | --- | --- | --- | :---: | --- | :---: |
| TS-01 | REQ-01 | <Checkout> | <Verify happy path flow...> | Functional (Positive) | Equivalence Partitioning | P0 | API + UI | Approved |
| TS-02 | REQ-02 | <Checkout> | <Verify retry behavior...> | Reliability / Negative | Decision Table | P0 | API + DB | Approved |
```

### 1.2 Session-Based Exploratory Testing Charter (ISTQB 4.4.2)

```markdown
# Exploratory Charter — <Charter ID>

- **Explore (Target):** <Feature / Screen / Endpoint>
- **With (Tools / Techniques / Data):** <DevTools, Slow 3G, 2 parallel tabs, special inputs...>
- **To discover (Target Risks):** <Race conditions, state corruption on reload, UX defects, or data leaks>
- **Timebox:** <30 – 60 minutes> · **Tester:** <QA Name> · **Build/Env:** <Staging / Commit>
- **Findings & Notes (Notes / Bugs / Questions):**
  1. <Finding 1 — Bug / Open Question / Regression Candidate>
```

---

## 2. Filled Real-World Example (MiniShop Checkout & Wallet ABC Payment)

### 2.1 Test Scenarios — Epic Checkout v2.4

| Scenario ID | Req ID | Module | Scenario Description (WHAT to verify) | Test Type | ISTQB Technique | Priority | Test Layer | Status |
| --- | --- | --- | --- | --- | --- | :---: | --- | :---: |
| `TS-CHK-01` | `REQ-101` | Checkout | Verify a buyer placing a valid multi-item order gets the exact total calculated, creates exactly 1 order, and decrements inventory accordingly | Functional (Positive) | EP / BVA | **P0** | API + UI + DB | Approved |
| `TS-CHK-02` | `REQ-102` | Idempotency | Verify retrying `POST /orders` (due to timeout or double-click) with the same key and payload does not create a second order or deduct inventory twice | Reliability | Decision Table | **P0** | API + UI + DB | Approved |
| `TS-CHK-03` | `REQ-102` | Idempotency | Verify reusing an existing `Idempotency-Key` with a modified cart payload is rejected with a conflict (`409`) while keeping the original order intact | Negative | Decision Table | **P0** | API | Approved |
| `TS-CHK-04` | `REQ-103` | Inventory | Verify two buyers concurrently purchasing the last remaining inventory units do not cause negative stock or overselling | Concurrency | BVA / Concurrency | **P0** | API + DB | Approved |
| `TS-CHK-05` | `REQ-104` | Security | Verify a buyer cannot read or cancel another buyer's order (BOLA) and cannot override price or status in the request payload (Mass Assignment) | Security (OWASP API1/3) | Error Guessing | **P0** | API | Approved |
| `TS-CHK-06` | `REQ-105` | Webhook | Verify MiniShop rejects webhooks with an invalid HMAC signature, expired timestamp (`>300s`), or mismatched amount, and records only 1 payment ledger entry on duplicate Wallet ABC events | Integration / Security | State Transition | **P0** | API + DB | Approved |
| `TS-CHK-07` | `REQ-106` | Resilience | Verify the UI displays a clear error message, does not freeze the page, and does not persist invalid tokens when the backend returns `503` | Negative / UX | Error Guessing | **P1** | UI Mock | Approved |

### 2.2 Sample Exploratory Charter (30 Minutes)
- **Explore:** Shopping cart and Place Order flow on MiniShop Web UI (`http://staging.../checkout`).
- **With:** 2 Chrome tabs logged in as the same user `U-101`, DevTools throttled to **Slow 3G**, keyboard navigation (`Tab/Enter`), and browser `F5/Back` actions while requests are in flight.
- **To discover:** Duplicate `intentKey` generation when editing the cart in tab 2, cart loss after page reload, or the Place Order button staying permanently disabled after a network error.
- **Timebox:** 30 minutes · **Outcome:** Discovered 1 UX defect (the "Place Order" button shows no loading state on Slow 3G → buyers tend to click 3–4 times) → logged ticket `BUG-2412 (Medium / P2)`.

---

## 3. Best Practices & Anti-Patterns to Avoid

| Do (Best Practice) | Avoid (Anti-Pattern) |
| --- | --- |
| **Share the Test Scenario table with the PO & Dev Lead during Sprint Planning / Refinement** (a 10-minute review catches major coverage gaps early) | Spending days writing 150 detailed Test Cases in isolation, only to hear *"the requirements changed"* |
| Name Scenarios around **system behavior and business outcomes** (*"Verify retry does not deduct inventory twice"*) | Writing vague labels like *"Test payment feature"* or *"Test orders API"* |
| Cover all 4 risk pillars: **Positive, Negative, Boundary/Concurrency, and Security/Integration** | Listing only Happy Path flows following the exact order of Figma screens |
| Use **timeboxed Exploratory Charters** for complex interactive areas instead of forcing rigid scripts | Ad-hoc clicking with no mission or notes, followed by *"I clicked around and it looks fine"* |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| SDLC Model / Team Size | Suitability | Why? |
| --- | --- | --- |
| **Agile / Scrum (All Team Sizes)** | **Ideal (#1 choice at Sprint start)** | Lightweight, fast, and easy to review in 3 Amigos sessions; for simple Stories, **Test Scenarios + Checklist** can completely replace verbose Test Cases. |
| **Kanban / High-Velocity Startups** | **Highly Suitable** | Adding 5–10 Scenario lines directly inside a Jira/Linear ticket secures risk coverage without slowing release cadence. |
| **Waterfall / Enterprise / Regulated** | **Mandatory bridge before Test Cases** | Serves as the **Test Analysis** artifact feeding into a formal Traceability Matrix (`Requirement → Scenario → Test Case`). |

---

## 5. Self-Review Checklist

- [ ] Is every Requirement / Acceptance Criterion in the PRD mapped to at least 1 Scenario (with a `Req ID`)?
- [ ] Do the scenarios cover Negative paths, Boundary conditions, Security (Auth/BOLA), and Error Recovery (Timeout/Retry)?
- [ ] Does every Scenario specify a clear **Priority (P0/P1/P2)** and **Suggested Test Layer** (Unit/API/UI/DB)?
- [ ] Have the PO and Dev Lead reviewed the list and confirmed no critical business flows are missing?

---

[← Stakeholder Q&A Log](../01-planning-and-strategy/stakeholder-qa-log.md) · [🏠 Home](../README.md) · [Next: Test Case →](test-case.md)
