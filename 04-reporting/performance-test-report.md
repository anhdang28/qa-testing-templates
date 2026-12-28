# Template: Performance Test Report

> **Reference Standard:** ISTQB CTFL v4.0.1 (Non-Functional Testing — ISO/IEC 25010 Performance Efficiency) · ISTQB CT-PT (Performance Testing Syllabus).  
> **When does this template save you?** Every functional test is green, yet at 00:00 on Flash Sale night, 150 shoppers click Checkout in the same second and the system crashes with `503` because the Database Connection Pool is exhausted. A **Performance Test Report** proves load capacity with hard data (`p95/p99`, RPS, DB locks) and pinpoints the exact bottleneck for Backend to optimize before launch day.

> [!IMPORTANT]
> **Core Principles of Mid / Senior Performance QA:**
> 1. **Never rely on `Average Latency` alone** — averages completely hide the 5% of users stuck waiting 8 seconds. Always report **Percentiles (`p50`, `p90`, `p95`, `p99`)**.
> 2. **Never invent thresholds like `p95 < 200ms` out of thin air** — every Pass/Fail gate must come from an **agreed SLO/SLA** signed off with Product/SRE based on real traffic or campaign targets.
> 3. **Always measure both Client-Side (k6/JMeter) AND Server-Side (APM/CPU/DB)** — knowing an API is slow without knowing whether the bottleneck is App CPU or a DB Lock leaves Dev guessing where to optimize.

---

## 1. Production-Ready Template (Copy-Paste Ready)

```markdown
# Performance Test Report — <System / Campaign / Release Name>

| Attribute | Details |
| --- | --- |
| **Test Type** | `Load Test` / `Stress Test` / `Spike Test` / `Soak (Endurance) Test` |
| **Goal & SLO Source** | <Example: 12/12 Flash Sale Campaign · SLO signed off by SRE & PO> |
| **Build / Test Environment** | `<Perf-Staging · Commit SHA>` · Hardware ratio vs. Prod: `<100% / 50% scale>` |
| **Tool & Load Generator** | `<k6 v0.5x / JMeter 5.6>` · Run from: `<Dedicated Runner, CPU/RAM>` |
| **Execution Window** | `<YYYY-MM-DD HH:mm – HH:mm (UTC+7)>` |
| **Overall Verdict** | `✅ PASS SLO` / `⚠️ CONDITIONAL PASS` / `❌ FAIL SLO` |

## 1. Workload Profile & Baseline Data Volume
- **Traffic Mix:** <Example: 70% GET /products, 20% Cart, 10% POST /orders>
- **Ramp-Up / Steady State / Ramp-Down:** <0 → N VUs over 2m · Hold 15m · Ramp down 2m>
- **Baseline DB Row Counts:** <Row counts in `products`, `orders`, `customers` — never test against a 10-row empty DB!>

## 2. Client-Side Results vs. SLO (Pass / Fail Gate)
| Endpoint / Transaction | Target RPS | Actual RPS | p50 (ms) | p90 (ms) | p95 (ms) | p99 (ms) | Error Rate | SLO Threshold | Verdict |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- | :---: |
| `GET /products` | 0 | 0 | 0 | 0 | 0 | 0 | 0% | `p95 < ...ms, err < ...%` | PASS/FAIL |
| `POST /orders` | 0 | 0 | 0 | 0 | 0 | 0 | 0% | `p95 < ...ms, err < ...%` | PASS/FAIL |

## 3. HTTP Error & Timeout Breakdown
| HTTP Status / Error Type | Count | % of Total Requests | Affected Endpoint | Observed Symptom |
| --- | :---: | :---: | :---: | --- |
| `504 Gateway Timeout` / `409` / `500` | 0 | 0% | <...> | <...> |

## 4. Server-Side Observability
| Component | CPU Peak (%) | Memory Peak (%) | Specific Metrics (DB Conn Pool / Lock Wait / GC / Queue Lag) | Status |
| --- | :---: | :---: | --- | :---: |
| App Service Pods (`N` replicas) | 0% | 0% | Event loop lag / Heap trend | OK / Bottleneck |
| Database (PostgreSQL / MySQL) | 0% | 0% | Active connections / Slow queries / Row lock wait | OK / Bottleneck |
| Load Generator (Verify not saturated) | 0% | 0% | Must stay `< 75%` to ensure trustworthy measurements | OK |

## 5. Bottlenecks Found & Optimization Recommendations (Action Items)
1. **Bottleneck #1:** <Symptom + APM/DB Evidence + Recommended Fix + Owner>

## 6. Environment Limitations & Baseline Comparison
- <Document differences between Perf-Env and Production (e.g., Wallet ABC uses a stub with fixed 150ms latency)>
```

---

## 2. Filled Real-World Example (MiniShop — Pre-Flash Sale Load & Spike Test)

### Performance Test Report — MiniShop Checkout v2.4 (150 RPS Load Test)
- **Test Type:** Load Test (15-minute steady state) + Spike Test (jump to 300 RPS for 2 minutes).
- **Environment:** `perf-staging` (`commit 7e57e01`) · 2 App pods (`2 vCPU / 4GB RAM`), PostgreSQL 16 (`4 vCPU / 16GB RAM`, max pool `40`). *Sized at 50% of Production.*
- **Baseline DB Data:** `50,000` products, `2,000,000` historical orders, `200,000` customers.
- **Tooling:** `k6 v0.54` running on a dedicated Load Generator (CPU peak `32%` — no client-side saturation).
- **Verdict:** `❌ FAIL SLO` *(Catalog meets SLO, but **`POST /orders` breaches both `p95` and `error rate`** above 120 RPS due to inventory row-lock contention on hot SKUs).*

#### 1. Results vs. SLO (Steady State 150 RPS · 15 Minutes)

| Endpoint | Mix | Actual RPS | p50 (ms) | p90 (ms) | p95 (ms) | p99 (ms) | Error Rate | Agreed SLO Threshold | Verdict |
| --- | :---: | :---: | :---: | :---: | :---: | :---: | :---: | --- | :---: |
| `GET /products?page=1&pageSize=20` | 70% | 105.2 | 24 | 52 | **78** | 145 | 0.00% | `p95 < 150ms`, `err < 0.1%` | **PASS** |
| `POST /carts` + `POST /carts/{id}/items` | 20% | 29.8 | 41 | 88 | **124** | 230 | 0.04% | `p95 < 250ms`, `err < 0.5%` | **PASS** |
| `POST /orders` *(10% Hot SKU)* | 10% | 14.6 | 190 | 640 | **1,180** | 2,850 | **3.40%** | `p95 < 400ms`, `err < 0.5%` | **FAIL** |

#### 2. Server-Side Analysis & Root Cause
- **App Service Pods:** CPU peak `48%`, RAM steady at `56%` (no memory leak) → App tier is not the bottleneck.
- **PostgreSQL 16:** CPU peak `62%`, but **`active_connections` maxed out at `40/40`** and `lock_wait_time` spiked on `UPDATE products SET stock = stock - $1 WHERE id = 'SKU-HOT'` while concurrent transactions held row locks during a synchronous outbound call to the Wallet ABC stub (`150ms` latency)!
- **Error Breakdown (`3.40%` on `POST /orders`):** `2.9%` `503 DB Connection Pool Exhausted`, `0.5%` `504 Gateway Timeout`. *(Note: expected `409 insufficient_stock` responses when stock runs out are tracked separately and excluded from system error rate.)*

#### 3. Recommended Action Plan
1. **Decouple the Wallet ABC call from the row-locking DB Transaction (`@be-lead` — P0):** Commit `PENDING_PAYMENT` order creation + stock reservation first, then invoke `POST /payments/intents` outside the transaction.
2. **Tune `pgbouncer` / connection pool + add index `idx_orders_customer_idempotency` (`@sre` — P1).**
3. **Run Confirmation Load Test (Retest):** After optimization, re-run the exact `150 RPS` profile and compare delta `p95` / `error rate`.

---

## 3. Best Practices & Anti-Patterns to Avoid

| Best Practice (Do) | Anti-Pattern (Avoid) |
| --- | --- |
| **Seed production-like DB volumes** (hundreds of thousands/millions of rows) before measuring performance | Running a Load Test against a 5-row DB where full table scans still return in 5ms (illusory numbers!) |
| **Monitor the Load Generator's own resources** (`CPU < 75%`, no ephemeral port exhaustion) | Saturating the load generator and blaming the server for slow latency |
| **Separate valid business rejections** (`409` out of stock, intentional `429` rate limits) from **system errors (`5xx` / timeouts)** | Lumping `409` out-of-stock responses into `Error Rate`, distorting system health |
| Document **test-environment hardware vs. Production** and avoid assuming linear scaling (`50% hardware = 50% capacity`) | Extrapolating *"Staging with 2 pods handles 150 RPS, so Production with 4 pods will handle 300 RPS"* (the shared DB is usually the true bottleneck!) |

---

## 4. Which SDLC Models & Team Sizes Fit Best?

| Model / Team Size | When to Use | Why? |
| --- | --- | --- |
| **E-Commerce / Fintech / High-Traffic / SLA-Bound SaaS** | **Mandatory before Flash Sales, write-heavy DB features, or architecture changes** | Concurrency bottlenecks and DB lock contention never appear in single-user functional testing. |
| **Mature CI/CD Teams (k6 / Artillery)** | **Lightweight automated trend** (weekly smoke performance) + **Full report** before major releases | Catches query speed regressions early (e.g., an accidental N+1 query introduced in a PR). |
| **Early MVP Startups (< 100 users) / Low-Traffic Internal Tools** | **Skip full-scale Load Testing** (focus on basic slow-query checks and pagination limits) | Invest effort at the right stage instead of premature optimization. |

---

## 5. Self-Review Checklist

- [ ] Does the report include **`p50 / p90 / p95 / p99`, RPS, and Error Rate** measured against an **agreed SLO**?
- [ ] Are baseline DB data volumes, test environment hardware specs, and the ratio to Production clearly stated?
- [ ] Is **Server-Side telemetry** (CPU, RAM, DB connections, lock wait) included to explain the bottleneck rather than showing latency numbers alone?
- [ ] Has the **Load Generator** been verified free of resource saturation during the test run?

---

[← Automation Test Report](automation-test-report.md) · [🏠 Home](../README.md) · [Next: Test Completion / Release Summary Report →](test-completion-report.md)
