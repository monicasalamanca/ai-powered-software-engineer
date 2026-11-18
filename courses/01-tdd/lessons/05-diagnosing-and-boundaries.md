# 1.5 Diagnosing Failures and Testing at the Boundary

## Bug reports become tests first

When a bug is reported, the fix is the _second_ thing you write:

1. **Reproduce** it by hand. Can you trigger it?
2. **Minimise:** the smallest input that still shows it.
3. **Write a failing test** that encodes the _correct_ behaviour. Watch it fail **for the reported reason**.
4. **Hypothesise and fix.** Change one thing at a time.
5. **Look for siblings.** The reported symptom is rarely the only bug from that cause. Ask "what
   else would this mistake break?" and test those too.

The regression test means this exact bug can never come back silently.

## Debugging with a debugger, not `console.log`

- **VS Code:** open a test file → click the ▷ in the gutter → "Debug Test" (Vitest extension), or use
  a JavaScript Debug Terminal and run `pnpm vitest run path/to/file`.
- **CLI:** `pnpm vitest --inspect-brk --no-file-parallelism path/to/file`, then attach Chrome DevTools
  (`chrome://inspect`).
- Use **conditional breakpoints** (`people === 3`) and **logpoints** instead of editing code.

## Mock the network, not your code

Code that calls an HTTP API has a boundary: your client ↔ the network. Mock _at that boundary_
and your client's real logic (URL building, parsing, error handling, retries) still runs in tests.

**MSW** (Mock Service Worker) intercepts `fetch` at the network level:

```ts
import { http, HttpResponse } from 'msw';
import { setupServer } from 'msw/node';

const server = setupServer(
  http.get('https://api.example.com/rates', ({ request }) => {
    const base = new URL(request.url).searchParams.get('base');
    return HttpResponse.json({ base, rates: { EUR: 0.9 } });
  }),
);
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

// per-test override for an error case:
server.use(
  http.get('https://api.example.com/rates', () => new HttpResponse(null, { status: 503 })),
);
```

Compare with `vi.mock('./http')` or stubbing `fetch` directly: those skip the very code most likely
to be wrong.

## …but mocks drift from reality

Your MSW handlers encode _your belief_ about the API. If the provider changes a field, every test
stays green and production breaks. That's what a **contract test** is for: a small test that hits
the **real** API and checks the response still has the shape your code and mocks assume. Keep it out
of the normal run (it's slow and needs the network) and run it on a schedule or before releases.
Here: `*.contract.test.ts` files and `pnpm test:contract`.

## Coverage: a smoke detector, not a goal

`pnpm coverage` tells you which lines **ran**, not which behaviours were **checked**. 100% coverage
with no assertions is 100% coverage. Use it to find **untested regions**, then use mutation testing
to judge **test strength**. Never set "coverage ≥ X%" as a goal for its own sake.

## Pre-merge checklist

Before you open a PR:

- [ ] Every new behaviour has a test I watched fail.
- [ ] Bug fixes have a regression test that fails without the fix.
- [ ] Test names read as a spec.
- [ ] No `.only`, `.skip` or leftover `console.log`.
- [ ] `pnpm test`, `pnpm verify <id>` and `pnpm mutate <id>` pass locally.
- [ ] Surviving mutants: each one is either killed or explained in the PR.

## Exercises

1. [`l5-bug-hunt`](../exercises/src/l5-bug-hunt/): a real bug report against provided code.
2. [`l5-currency-client`](../exercises/src/l5-currency-client/): an HTTP client tested with MSW, plus a contract test.

## concept-scout card

Write `tools/concept-scout/concepts/c1-l5-untested-boundaries.md`.

**Concept:** _external boundaries with no test strategy_: `fetch`/SDK calls with no network-level
mocks, mocks with no contract test, retry/timeout logic never exercised, error branches for
4xx/5xx that no test hits.
