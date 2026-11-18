# 1.4 Maintainable Test Suites

A test suite is code that's read far more often than it's written, usually by someone in a hurry
because something just went red. Optimise for that reader.

## Structure as a spec

Group with `describe` by **unit and scenario**, name with `test` by **behaviour**:

```ts
describe('SubscriptionService', () => {
  describe('renewDue', () => {
    describe('when the payment fails', () => {
      test('marks the subscription past due');
      test('notifies the customer with the attempt number');
      test('cancels after the third consecutive failure');
    });
  });
});
```

Vitest's output then reads like a requirements document. (`test.todo` is great for sketching this
outline _before_ you start the red-green loop.)

## Fixtures: `test.extend`

Repeated setup belongs in a fixture, not copy-pasted `beforeEach` state:

```ts
const it = test.extend<{ clock: FakeClock; gateway: FakeGateway }>({
  clock: async ({}, use) => use(new FakeClock('2026-01-31T00:00:00Z')),
  gateway: async ({}, use) => use(new FakeGateway()),
});

it('…', ({ clock, gateway }) => {
  /* fresh instances per test, created only if used */
});
```

Fixtures are **lazy** (built only when a test asks for them) and **isolated** (fresh per test). Shared
mutable state between tests is the #1 cause of order-dependent, flaky suites.

## Parameterisation: `test.each`

When tests differ only by data, make the data the test:

```ts
test.each([
  { plan: 'pro', seats: 1, billing: 'monthly', expected: 1200 },
  { plan: 'team', seats: 3, billing: 'monthly', expected: 3000 },
])('$plan × $seats seats ($billing) costs $expected', ({ plan, seats, billing, expected }) => {
  expect(priceFor(plan, seats, billing)).toBe(expected);
});
```

But don't parameterise tests whose **setup or assertions** differ. A table with a `shouldThrow`
column is two tests pretending to be one.

## Test doubles: pick the weakest one that works

| Double                   | What it is                                               | Use it when                                                               |
| ------------------------ | -------------------------------------------------------- | ------------------------------------------------------------------------- |
| **Stub**                 | Returns canned answers                                   | You need a collaborator to _say_ something                                |
| **Fake**                 | A working lightweight implementation (in-memory gateway) | Many tests need realistic behaviour                                       |
| **Spy / mock** (`vi.fn`) | Records calls so you can assert on them                  | The _call itself_ is the behaviour (an email was sent, a charge was made) |

Assert on calls **only when the call is the observable outcome**. "The notifier was called with
`'payment_failed'`" is behaviour. "The helper was called before the formatter" is implementation.

## Time is a dependency

Code that reads `new Date()` directly can't be tested at month boundaries, leap years or "30 days
later". Two options:

1. **Inject a clock** (`{ now(): Date }`). This is explicit and works everywhere, and it's the design
   this lesson's exercise requires.
2. **Fake timers** (`vi.useFakeTimers(); vi.setSystemTime(...)`). Good for code you don't own or for
   `setTimeout`-driven logic. Always restore them (`vi.useRealTimers()` in `afterEach`).

## When mocking hurts

- **Mocking what you don't own** (e.g. `vi.mock('node:fs')` in ten places) couples tests to a
  library's API. Wrap it in your own small interface and fake _that_.
- **Mocks that re-implement the logic** they replace prove nothing.
- **Every test has `vi.mock` of your own modules** → the design wants dependency injection.

## Exercise

[`exercises/src/l4-subscriptions`](../exercises/src/l4-subscriptions/): subscription billing with a
clock, a payment gateway and a notifier, all injected.

## concept-scout card

Write `tools/concept-scout/concepts/c1-l4-hidden-dependencies.md`.

**Concept:** _hidden dependencies that make code hard to test_: direct `new Date()` / `Date.now()`,
`Math.random()`, `crypto.randomUUID()`, `fetch`, `process.env`, module-level singletons imported
into business logic. Include anti-signals: where reading the clock directly is fine (logging, metrics,
the composition root).
