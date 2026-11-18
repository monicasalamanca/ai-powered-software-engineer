# 1.2 Exercise: test a checkout at three levels

The code in this folder **already works**. Don't change it. Your job is to protect it with tests,
choosing the right level for each behaviour.

| File                  | What it is                                     |
| --------------------- | ---------------------------------------------- |
| `pricing.ts`          | Pure functions: subtotal, discount codes, tax  |
| `cart-repository.ts`  | In-memory cart storage                         |
| `checkout-service.ts` | Validation + orchestration over the repository |
| `app.ts`              | Hono HTTP API (`createCheckoutApp`)            |

## Task

Write three test files in this folder:

1. **`pricing.test.ts`**: **unit** tests of `calculateTotals`. No other modules involved.
2. **`checkout-service.integration.test.ts`**: **integration** tests: a real `CheckoutService`
   over a real `CartRepository`. No mocks.
3. **`app.http.test.ts`**: **HTTP-level** tests through `createCheckoutApp().request(...)`, the full
   request → response cycle, in-process.

Then fill in [`DECISIONS.md`](DECISIONS.md).

### Constraints

- **No `vi.mock` and no `vi.fn`** in this exercise. Every level here can use real objects; that's the point.
- Each behaviour gets tested at the **one level that fits it best**, not all three. Exhaustive
  discount-code permutations through HTTP is the classic mistake.
- Read the code to learn its behaviour, but **write test names as a spec**, not as descriptions of
  the code ("SAVE10 takes 10% off the subtotal", not "discountFor switch case 1").

## Done when

- [ ] `pnpm mutate l2-checkout` ≥ 80% (there's no acceptance suite: the code is given, so your tests are what's graded)
- [ ] `DECISIONS.md` complete
- [ ] [`RUBRIC.md`](RUBRIC.md) self-check, PR, review
- [ ] concept-scout card written

> Hint without spoiling anything: run `pnpm mutate l2-checkout` **early**, after your first few tests,
> and open `reports/mutation/index.html`. The surviving mutants show you exactly what's unprotected.
