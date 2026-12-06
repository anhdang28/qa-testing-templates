# Template: Automation PR & Test Code Review Rubric (Khung Đánh Giá PR Kiểm Thử Tự Động)

> **Chuẩn tham chiếu:** ISTQB CTFL v4.0.1 (Chương 3.2 — Static Reviews & Chương 6 — Test Automation Engineering) · ISO/IEC 25010 (Maintainability, Reliability, Security).  
> **Khi nào template này cứu bạn?** Khi Junior/Mid QA hoặc Dev gửi một Pull Request (PR) thêm 25 test Playwright/API mới, CI hiện màu xanh nhưng 1 tuần sau suite bắt đầu flaky liên tục, lộ token staging trong log, hoặc tệ hơn: **test luôn xanh kể cả khi API tính sai tiền** vì chỉ assert `status === 200`. **Automation PR & Test Code Review Rubric** cung cấp thang điểm 6 chiều khách quan giúp Senior QA **chặn đứng test "xanh giả" ngay tại PR Gate** đồng thời **mentor đồng đội nâng trình kỹ thuật** qua phản hồi cụ thể, mang tính xây dựng.

> [!WARNING]
> **Quy tắc chặn cứng (Zero-Tolerance Blocking Rule):**
> Bất kỳ PR kiểm thử nào bị **`0 điểm` ở bất kỳ chiều nào trong 6 chiều** (đặc biệt là *False-Green Oracle*, *Hardcoded Secret/PII*, *Shared Mutable Data*, hay *Arbitrary `waitForTimeout`*) đều phải nhận quyết định **`Request Changes`** — **bất kể tổng điểm các chiều khác cao đến đâu**. Một bài test tệ được merge vào `main` sẽ tạo nợ kỹ thuật cho cả team suốt nhiều tháng.

```mermaid
flowchart LR
    PR["Pull Request mới (Playwright / API / DB Tests)"] --> CI["Automated CI Checks (Lint, Typecheck, Secret Scan, Test Run)"]
    CI -->|"Fail"| F1["Tác giả tự sửa lỗi CI trước khi nhờ Review"]
    CI -->|"Pass"| R["Senior QA chấm 6 chiều Rubric (0-3 điểm/chiều)"]
    R --> B{"Có chiều nào = 0 điểm?"}
    B -->|"Có (Blocker)"| RC["Request Changes + Mentoring Comment (Before/After)"]
    B -->|"Không và Tổng >= 14/18"| AP["Approve (Merge vào main)"]
    B -->|"Không nhưng Tổng < 14/18"| PR2["Pair-Refactor cùng tác giả 15 phút"]
```

---

## 1. Mẫu Template Chuẩn (Copy-Paste Ready)

```markdown
# Automation PR Review — <PR #ID & Tiêu Đề PR>

| Thuộc tính | Nội dung |
| --- | --- |
| **Pull Request** | `<#PR-ID>` · Tác giả: `<Tên QA / Dev>` · Reviewer: `<Senior QA>` |
| **Phạm vi thay đổi** | `<Unit / API / DB / Playwright E2E · Số spec thêm/sửa>` |
| **Thời gian chạy thêm trên CI** | `<+XX giây trên PR Gate / Nightly>` |
| **Tổng điểm Rubric** | `<X / 18>` · Số chiều bị 0 điểm (Blocker): `<0 / N>` |
| **Quyết định Review** | `✅ Approve` / `💬 Approve with Minor Comments` / `🛑 Request Changes` |

## 1. Bảng chấm điểm 6 chiều (6-Dimension Scoring Rubric — 0 đến 3 điểm/chiều)

| Chiều đánh giá | 0 điểm (Blocker — Chặn merge) | 1 điểm (Cần sửa lớn) | 2 điểm (Đạt chuẩn) | 3 điểm (Xuất sắc / Mẫu mực) | Điểm |
| --- | --- | --- | --- | --- | :---: |
| **1. Independent Oracle vs False-Green** | Chỉ assert `status === 200`, assert thừa (`expect(true)`), hoặc nuốt lỗi trong `try/catch` | Assert 1–2 trường bề mặt nhưng bỏ qua side effect quan trọng | Assert đầy đủ response contract + trạng thái nghiệp vụ | Kiểm chứng **Oracle độc lập** (DB state, tồn kho, ledger, audit count) ngoài HTTP response | `<0-3>` |
| **2. Test-Data Isolation & Cleanup** | Dùng chung tài khoản/SKU cố định gây đụng độ khi chạy song song; không cleanup | Tạo dữ liệu mới nhưng không dọn rác nếu test fail giữa chừng | Dùng `runId` / fixture riêng biệt, có cleanup sau test | Hoàn toàn worker-safe, cleanup trong `finally` / `test.afterEach`, chạy lặp 10 lần liên tiếp không đụng độ | `<0-3>` |
| **3. Locator & Async Determinism** | Dùng **`waitForTimeout` / `sleep` cứng**, XPath tuyệt đối hoặc selector CSS dễ vỡ (`.btn > div:nth-child(3)`) | Vẫn còn `networkidle` lạm dụng hoặc locator phụ thuộc text hay đổi | Dùng `getByRole` / `getByTestId` + web-first auto-retry assertions | 100% deterministic, chờ đúng điều kiện sự kiện/response cụ thể, không có race condition | `<0-3>` |
| **4. Negative, Boundary & Security Coverage** | Chỉ có 1 happy path duy nhất cho tính năng có rủi ro cao | Có 1 case lỗi cơ bản nhưng thiếu biên/auth | Phủ Happy Path + Negative + Boundary theo EP/BVA | Phủ thêm Security/Idempotency (BOLA, invalid payload, retry, timeout) đúng mức rủi ro | `<0-3>` |
| **5. CI Runtime Budget & Layer Placement** | Nhồi hàng loạt validation vào UI chậm, login qua UI lặp lại ở mọi test, kéo PR Gate > ngân sách | Đúng tầng nhưng setup dư thừa làm tăng thời gian chạy không cần thiết | Đặt đúng tầng (Unit/API/UI), tạo state/login qua API hoặc `storageState` | Tối ưu song song hóa, gắn tag `@smoke` / `@nightly` chuẩn, giữ PR Gate cực nhanh | `<0-3>` |
| **6. Secret & PII Hygiene** | Hardcode token/password/API key trong code hoặc in thông tin nhạy cảm ra log/trace | Dùng file config local dễ commit nhầm | Đọc 100% từ biến môi trường / CI Secrets, không log secret | Kết hợp data synthetic an toàn + sanitizer `<REDACTED>` cho mọi log/attachment khi fail | `<0-3>` |

## 2. Quy ước gắn nhãn nhận xét Mentoring (Constructive Review Prefixes)
- **`[Blocker]`:** Bắt buộc sửa trước khi merge (liên quan chiều 0 điểm, rủi ro flaky/false-green/lộ secret).
- **`[Major]`:** Nên sửa trong PR này để đảm bảo độ bền và dễ bảo trì lâu dài.
- **`[Suggestion]`:** Gợi ý tối ưu code sạch hơn (không chặn merge).
- **`[Praise]`:** Ghi nhận điểm làm tốt của tác giả để củng cố thói quen tốt!

## 3. Nhận xét chi tiết cho tác giả (Actionable Feedback)
- **`[Praise]`** `<Điểm làm tốt cụ thể>`
- **`[Blocker]`** `<File:dòng>` — `<Giải thích TẠI SAO có rủi ro + gợi ý code mẫu thay thế>`
- **`[Major]`** `<File:dòng>` — `<Giải thích + đề xuất>`
```

---

## 2. Ví Dụ Thực Tế Đã Điền (Review PR #418: MiniShop Checkout & Ví ABC Playwright + API Suite)

> *Bối cảnh:* Một bạn Mid QA mở **PR `#418`** thêm bài test kiểm tra luồng đặt hàng thanh toán Ví ABC trên MiniShop. Dưới đây là đoạn code trích từ PR `#418` trước khi review:

```ts
// tests/e2e/wallet-checkout.spec.ts (Trích đoạn trong PR #418 — CÓ NHIỀU RỦI RO)
import { test, expect } from '@playwright/test';

const STAGING_TOKEN = 'Bearer msp_stg_998120aabbccdd_hardcoded_demo';

test('user can checkout with Wallet ABC', async ({ page, request }) => {
  await page.goto('/login');
  await page.fill('#email', 'shared-qa@minishop.local');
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

### Bảng Chấm Điểm Rubric Cho PR `#418`

| Chiều đánh giá | Điểm | Nhận xét ngắn |
| --- | :---: | --- |
| **1. Independent Oracle vs False-Green** | **`0`** | Chỉ check `res.status() === 200` (thậm chí API tạo đơn chuẩn trả `201`), không kiểm tra `order_id`, trạng thái `PENDING_PAYMENT`, không kiểm tra tồn kho đã trừ hay tổng tiền tính đúng! |
| **2. Test-Data Isolation & Cleanup** | **`0`** | Dùng tài khoản `shared-qa@minishop.local` và `SKU-SHARED-001` dùng chung — chạy 2 worker song song sẽ đụng nhau và không cleanup sau test. |
| **3. Locator & Async Determinism** | **`0`** | Dùng `await page.waitForTimeout(3000)` cứng và CSS selector dễ vỡ `.login-form > button:nth-child(2)`. |
| **4. Negative, Boundary & Security Coverage** | **`1`** | Mới có 1 happy path; chưa có case idempotency key trùng hoặc `qty <= 0` / hết tồn kho (`409`). |
| **5. CI Runtime Budget & Layer Placement** | **`1`** | Login qua UI rồi lại gọi API `request.post` nhưng không dùng session từ UI — tốn thêm 5 giây trình duyệt vô ích. |
| **6. Secret & PII Hygiene** | **`0`** | Hardcode `STAGING_TOKEN` và mật khẩu trực tiếp trong mã nguồn git! |
| **TỔNG ĐIỂM** | **`2 / 18`** | **4 Blocker → `🛑 Request Changes`** |

### Phản Hồi Mentoring Mẫu Của Senior QA Gửi Tác Giả Trên PR `#418`

- **`[Praise]`** Cảm ơn bạn đã nhanh chóng bao phủ luồng tích hợp Ví ABC ngay trong sprint và tách spec riêng rõ ràng theo module `wallet-checkout`!
- **`[Blocker]` (Chiều 6 — Secret Hygiene):** Xóa ngay `STAGING_TOKEN` và mật khẩu hardcode khỏi file test (và rotate token staging ngay nếu đã push lên remote). Chuyển sang đọc từ `process.env.QA_API_TOKEN` cấu hình qua GitHub Actions Secrets.
- **`[Blocker]` (Chiều 1 — Independent Oracle):** Chỉ assert `expect(res.status()).toBe(200)` rất dễ bị **xanh giả** (API trả `201` kèm giá tiền sai hoặc không trừ tồn kho test vẫn không bắt được). Hãy assert đủ `201`, đối chiếu `totalAmount` với giá catalog gốc, và gọi endpoint kiểm tra tồn kho (hoặc DB oracle) xác nhận `stockAfter === stockBefore - 1`.
- **`[Blocker]` (Chiều 2 — Isolation & Cleanup):** Không dùng `SKU-SHARED-001` chung giữa các worker. Hãy tạo SKU/user riêng qua `seedTestFixture(runId)` và dọn sạch trong `finally`.
- **`[Blocker]` (Chiều 3 & 5 — Determinism & Layer):** Vì đây là bài test API tạo đơn, bỏ luôn bước mở trình duyệt UI login + `waitForTimeout(3000)` để giảm thời gian chạy từ ~6 giây xuống `< 400ms` và loại bỏ 100% nguyên nhân flaky.

#### Code Gợi Ý Sau Khi Refactor (Before → After Cho Tác Giả Tham Khảo)

```ts
// tests/api/wallet-checkout.spec.ts (Sau khi áp dụng 6 chiều Rubric)
import { test, expect } from '@playwright/test';
import { createIsolatedCheckoutFixture } from '../helpers/fixtures';

test.describe('MiniShop Checkout — Wallet ABC @smoke', () => {
  test('POST /orders tạo đơn hợp lệ, trừ đúng tồn kho và hỗ trợ Idempotency-Key', async ({ request }) => {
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

      // Independent Oracle: xác minh tồn kho thực tế đã giảm đúng 2 đơn vị
      const productRes = await request.get(`/api/v1/products/${fixture.sku}`, {
        headers: { Authorization: `Bearer ${fixture.accessToken}` },
      });
      expect(productRes.status()).toBe(200);
      expect((await productRes.json()).stock).toBe(3);

      // Idempotency retry check: gửi lại cùng key không trừ tồn kho lần 2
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

## 3. Best Practices & Anti-patterns Cần Tránh

| Nên làm (Best Practice) | Tránh làm (Anti-pattern) |
| --- | --- |
| Tự động hóa các lỗi hình thức (formatting, lint, cấm `waitForTimeout`, secret scan) bằng **ESLint/CI** để con người tập trung review **Oracle, Isolation & Risk** | Tốn 30 phút comment lỗi thụt lề và dấu chấm phẩy nhưng lại bỏ qua bài test bị xanh giả |
| Luôn giải thích **TẠI SAO** (tác động thực tế đến CI/Flaky/Security) và đính kèm **1 ví dụ code gọn** khi mentoring Junior/Mid QA | Comment cụt lủn *"Sửa lại dòng này đi, viết thế này sai rồi"* khiến đồng đội nản chí và không học được tư duy |
| Áp dụng **cùng một Rubric** cho cả PR test của QA lẫn PR test của Dev | Review gắt với QA nhưng bấm `LGTM` qua loa khi Dev sửa test |
| Dành 15 phút **Pair-Refactor** nếu PR có từ 3 Blocker trở lên thay vì đẩy qua đẩy lại 5 vòng comment trên GitHub | Biến PR review thành cuộc chiến bình luận kéo dài 4 ngày gây tắc sprint |

---

## 4. Phù Hợp Với Mô Hình SDLC & Quy Mô Team Nào?

| Mô hình / Quy mô | Hình thức áp dụng | Vì sao? |
| --- | --- | --- |
| **Team Agile (2–5 QA, có Junior/Mid QA)** | **Bắt buộc trên mọi PR thêm/sửa Automation Test** (gắn rút gọn 6 mục vào `.github/pull_request_template.md`) | Là đòn bẩy nhanh nhất để nâng mặt bằng kỹ thuật cả team và ngăn suite biến thành "bãi rác flaky". |
| **Multi-Squad / Engineering Org (Dev + QA cùng viết test)** | **Chuẩn hóa thành Codeowners Review Policy** + ESLint custom rules chặn `waitForTimeout` | Bảo vệ chất lượng chung của hệ thống test khi có hàng chục kỹ sư đóng góp vào cùng repo. |
| **Solo QA / Startup** | **Dùng như Self-Review Checklist 3 phút trước khi tự merge PR** | Ngay cả khi làm một mình, tự kiểm tra 6 chiều giúp bạn không tự tạo ra test flaky cho chính mình tháng sau. |
| **Outsourcing / Vendor QA** | **Dùng làm tiêu chí nghiệm thu chất lượng mã nguồn Automation (DoD)** | Tránh nhận bàn giao 500 bài test "xanh giả" chạy không ổn định khi kết thúc hợp đồng. |

---

## 5. Checklist Tự Review Cho Senior QA Trước Khi Bấm Approve

- [ ] Tôi đã kiểm tra chắc chắn bài test **thực sự đỏ (FAIL)** nếu logic nghiệp vụ bị phá hỏng (không phải False-Green)?
- [ ] Không có bất kỳ `waitForTimeout`, `sleep`, selector mỏng manh hay dữ liệu dùng chung không có cleanup?
- [ ] Không có secret, token hay PII thật nào lọt vào diff, fixture hoặc snapshot?
- [ ] Bài test nằm đúng tầng kiểm thử (Unit/API/DB/UI) và không phá vỡ ngân sách thời gian chạy của PR CI Gate?
- [ ] Phản hồi review của tôi đã ghi nhận điểm làm tốt (`[Praise]`) và phân tách rõ `[Blocker]` vs `[Suggestion]`?

---

[← Incident Post-Mortem Template](incident-post-mortem-template.md) · [🏠 Trang chủ](../README.md) · [Ma trận chọn Template theo SDLC & Quy mô →](../guides/sdlc-and-team-size-matrix.md)
