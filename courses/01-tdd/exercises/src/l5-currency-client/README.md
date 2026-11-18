# 1.5 Exercise B: a currency client, tested at the boundary

Build a small client for the free [Frankfurter](https://frankfurter.dev) exchange-rate API, and
test it with **MSW** so the client's real HTTP code runs in every test.

## The API

```
GET {baseUrl}/latest?base=USD&symbols=EUR
→ 200 {"amount":1.0,"base":"USD","date":"2026-11-18","rates":{"EUR":0.91174}}

GET {baseUrl}/latest?base=XXX&symbols=EUR
→ 404 {"message":"not found"}
```

Try them yourself with `curl` before you start; that's step zero of any integration.

## Spec

> **Async errors reject.** `getRate` and `convert` return promises, and every error in this spec
> is a **rejection**, never a synchronous `throw`. (A sync throw from an `async`-looking API is a
> classic bug: `promise.catch()` never sees it.)

**Input**

1. Currency codes are case-insensitive (`'usd'` = `'USD'`) and are sent upper-case.
2. A code that isn't three letters (after trimming) → `UnsupportedCurrencyError` (`.currency` = the
   original argument) **before any request**.
3. `getRate(x, x)` (same currency) resolves `1` without a request.

**Requests**
4. `getRate(from, to)` requests `{baseUrl}/latest?base=FROM&symbols=TO` and resolves `rates[TO]`.
5. A **4xx** response → `UnsupportedCurrencyError` with `.currency` = the upper-cased `from` code.
No retry.
6. A **5xx** response, a network error, or a timeout (per attempt, `timeoutMs`) is retried **once**.
If the retry also fails → `CurrencyApiError` with `cause` set to the last underlying error (for a
5xx, any `Error` whose message includes the status code).
7. A 200 response whose body doesn't contain a positive finite number at `rates[TO]` →
`CurrencyApiError`. No retry (the server answered; retrying won't help).

**Caching**
8. A successful rate is cached per `(from, to)` pair for `cacheTtlMs`, measured with `options.now()`.
A request at exactly `fetchedAt + cacheTtlMs` is a fresh fetch. Failures are never cached.
`(USD, EUR)` and `(EUR, USD)` are separate entries.

**Conversion**
9. `convert(amountCents, from, to)` = `amountCents × rate`, rounded to the nearest whole cent (halves
up). `amountCents` must be an integer ≥ 0, else the promise rejects with `RangeError` (before any request).

## Tests you'll write

- **`currency-client.test.ts`**: MSW handlers for every case above. Use
  `server.listen({ onUnhandledFrame: 'error' })` so an unexpected request fails loudly.
  Use `server.use(...)` for per-test overrides; use `delay()` from `msw` for timeouts.
- **`currency-client.contract.test.ts`**: hits the **real** API (`pnpm test:contract`). Assert the
  _shape_ your client and your MSW handlers depend on (for example, `rates.EUR` is a positive
  number for USD→EUR, and an unknown base returns 404). Never assert on actual rate values. This
  file is excluded from `pnpm test` and CI.

**Constraint:** no `vi.mock`, no `vi.spyOn(globalThis, 'fetch')`. Network-level only.

## Done when

- [ ] `pnpm verify l5-currency-client` passes
- [ ] `pnpm mutate l5-currency-client` ≥ 80%
- [ ] `pnpm test:contract` passes against the real API
- [ ] PR opened, review requested
- [ ] concept-scout card written (lesson 1.5)
