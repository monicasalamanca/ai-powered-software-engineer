# 1.2 What to Test, at Which Level

## Levels are about what you're willing to fake

Forget the labels for a moment. Every test sits somewhere on one spectrum: **how much of the real
system runs** versus **how much is replaced**.

| Level           | Real                                                                         | Faked / absent                                                | Catches                                                   | Costs                            |
| --------------- | ---------------------------------------------------------------------------- | ------------------------------------------------------------- | --------------------------------------------------------- | -------------------------------- |
| **Unit**        | One module's logic                                                           | Collaborators (or there are none, since it's a pure function) | Logic errors, edge cases                                  | Very cheap; but blind to wiring  |
| **Integration** | Several real modules together (service + real repository, app + real router) | External systems (network, third-party APIs)                  | Wiring, contracts between your own modules, serialisation | Moderate; slower, more setup     |
| **End-to-end**  | The whole thing, through its real entry point (HTTP, CLI, UI)                | Ideally nothing                                               | "Does the feature work for a user?"                       | Slow, flaky, painful to diagnose |

A bug is best caught at the **lowest level that can see it**. A wrong discount calculation is a unit
bug. Catching it with an E2E test works, but the failure message points at "total was wrong" from
three layers away. A route that forgets to call the repository is invisible to unit tests of either
piece, so it needs integration.

## Pyramid, trophy, whatever: think in costs

The "test pyramid" (many unit, fewer integration, few E2E) and the "testing trophy" (mostly
integration) are both heuristics. The question underneath them is the same: **for this risk,
what's the cheapest test that would catch it?**

- **Logic-heavy code** (pricing, validation, state machines) → mostly unit tests.
- **Glue code** (handlers that parse, call, serialise) → integration tests. Unit-testing glue with
  mocks mostly tests your mocks.
- **Critical user journeys** (checkout, sign-up) → a _few_ E2E tests, only on the happy path and the
  most expensive failure.

## In TypeScript with Hono

Hono gives you an unusually cheap "E2E-ish" level: `app.request('/path', init)` runs the full
middleware → routing → handler → serialisation stack **in-process**, with no port and no network.
That pushes the cost of HTTP-level tests close to integration tests, which changes the trade-off.
Notice that when you choose.

## Signs a test is at the wrong level

- A unit test with **five mocks** → it's really an integration concern; test it at that level.
- An E2E test with **twenty permutations** of input validation → push the permutations down to a
  unit test of the validator; keep one E2E test proving validation is wired.
- An integration test that **breaks on every refactor** of internals → it's coupled to
  implementation; assert on outputs, not calls.

## Exercise

[`exercises/src/l2-checkout`](../exercises/src/l2-checkout/). The code already exists and works.
You'll write one test suite at each level, defend your choices, and Stryker will tell you how much
of the code your tests actually protect.

## concept-scout card

Write `tools/concept-scout/concepts/c1-l2-test-level-mismatch.md`.

**Concept:** _tests that sit at the wrong level._ Over-mocked unit tests, E2E tests doing a unit
test's job, logic with only E2E coverage. Think about what's observable: mock counts per test file,
`vi.mock` of your own modules, test files whose cases differ only by input data.

## Further reading

- Martin Fowler, ["The Practical Test Pyramid"](https://martinfowler.com/articles/practical-test-pyramid.html)
- Kent C. Dodds, ["Write tests. Not too many. Mostly integration."](https://kentcdodds.com/blog/write-tests)
