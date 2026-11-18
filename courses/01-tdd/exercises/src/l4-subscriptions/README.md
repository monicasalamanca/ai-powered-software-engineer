# 1.4 Exercise: subscription billing

A subscription service whose every side effect (time, payments, notifications, IDs) is
**injected**. That makes it fully testable, and it's this lesson's playground for fixtures,
parameterisation, doubles and time.

The types, signatures and error classes in `index.ts` are the fixed contract.

## Spec: `priceFor(plan, seats, billing)` → cents

| Plan   | Seats allowed | Monthly price |
| ------ | ------------- | ------------- |
| `free` | exactly 1     | 0             |
| `pro`  | exactly 1     | 1200          |
| `team` | integer ≥ 3   | 1000 × seats  |

1. Seats outside the allowed range, or not an integer → `RangeError`.
2. `annual` = monthly × 12 × 0.8 (20% off), rounded to the nearest cent.

## Spec: `SubscriptionService`

**Async errors reject.** `subscribe`, `renewDue` and `cancel` return promises, and every error
below is a **rejection**, never a synchronous `throw`.

**Time.** All "now" comes from `deps.clock.now()`. Dates are handled in **UTC**.

**Period ends** are computed from `startedAt`: the end of period _n_ is `startedAt` plus _n_ months
(monthly) or _n_ × 12 months (annual). When the target month is shorter, the day is **clamped** to
that month's last day, and the clamp never "sticks": a subscription started on **Jan 31, 2026**
has period ends **Feb 28, Mar 31, Apr 30, …** (time of day preserved).

### `subscribe(customerId, plan, seats, billing)`

3. Invalid plan/seats → rejects with the `RangeError` from `priceFor`. Nothing is charged.
4. Gets a new id from `deps.idGenerator()`.
5. If the price is > 0, charges `gateway.charge(customerId, price, '<id>:1')`.
   - If declined (`{ ok: false, reason }`) → rejects with `PaymentDeclinedError` (`.reason`). Nothing
     is stored and nothing is sent.
   - If the gateway **throws**, the error propagates. Nothing is stored and nothing is sent.
6. On success, stores and resolves a subscription: `status: 'active'`, `startedAt: now`,
   `period: 1`, `failedAttempts: 0`, `currentPeriodEnd` = end of period 1.
7. Sends `notifier.send(customerId, 'welcome', { subscriptionId: id, plan })`.

### `get(id)`

8. Returns the subscription, or `undefined`. Returned objects (here and everywhere) are copies:
   mutating them, including their `Date`s, never affects stored state.

### `renewDue()`

9. Processes every subscription with status `active` or `past_due` whose `currentPeriodEnd <= now`,
   in creation order. Each one advances **at most one period per call**.
10. Charges `priceFor(...)` with idempotency key `'<id>:<period + 1>'`. Retries within the same period
    use the **same** key. Free plans skip the charge and count as successful.
11. **Success:** `period + 1`, `currentPeriodEnd` = end of the new period, `status: 'active'`,
    `failedAttempts: 0`. Sends `'renewed'` with `{ subscriptionId, period }` (the new period).
12. **Failure** (declined **or** the gateway throws): `failedAttempts + 1`, period unchanged.
    - Fewer than 3 failures: `status: 'past_due'`; sends `'payment_failed'` with
      `{ subscriptionId, attempt }` (attempt = the new `failedAttempts`).
    - The 3rd consecutive failure: `status: 'cancelled'`; sends `'cancelled'` with
      `{ subscriptionId, reason: 'payment_failed' }`.
13. Resolves `{ renewed, failed }`: arrays of ids in processing order. One subscription failing
    never stops the others, and `renewDue` never rejects because of a gateway error.

### `cancel(id)`

14. Unknown id → rejects with `SubscriptionNotFoundError` (`.id`).
15. Sets `status: 'cancelled'`, sends `'cancelled'` with `{ subscriptionId, reason: 'customer_request' }`,
    and resolves the subscription.
16. Cancelling an already-cancelled subscription resolves it unchanged and sends **nothing**.

### Notifications are best-effort

17. If `notifier.send` rejects, the state change still happens and the method still resolves
    normally. Never await a notification in a way that can fail the operation.

## Requirements for your tests

- Use **`test.extend`** fixtures for the clock, gateway, notifier and service.
- Use **`test.each`** for `priceFor`.
- Use **`vi.fn`** only where the call _is_ the behaviour (charges, notifications).
- Write your own small `FakeClock` (in `test-helpers.ts`, which Stryker leaves alone) rather than reaching for `vi.useFakeTimers`.
  The clock is injected, so you don't need global fakes.

## Done when

- [ ] `pnpm verify l4-subscriptions` passes
- [ ] `pnpm mutate l4-subscriptions` ≥ 80%
- [ ] PR opened, review requested
- [ ] concept-scout card written
