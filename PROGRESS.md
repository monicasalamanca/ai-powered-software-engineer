# Progress

**Target pace:** 8 h/week · **Started:** 2026-11-25 · **Course 1 target:** ≈2 weeks

Status: ⬜ not started · 🟨 in progress · 🟦 in review · ✅ done

**Hints** column: `N` nudge · `A` approach · `W` worked example · `U` unblock (e.g. `N,N,A`).
**Card** column: concept-scout card status (`draft` / `changes` / `✅`).

## Course 1: Test-Driven Development (≈14 h)

| Lesson                                | Exercise             | Status | Done       | Hours (est → actual) | Verify | Mutation | Hints                     | Card |
| ------------------------------------- | -------------------- | ------ | ---------- | -------------------- | ------ | -------- | ------------------------- | ---- |
| 1.1 Red, Green, Refactor              | `l1-slugify`         | ✅     | 2026-12-29 | 2 → 8                | 49/49  | 88%      | N,A,N,A,N,A,W,U,A,W,A,U,W |      |
| 1.2 What to Test, at Which Level      | `l2-checkout`        | ⬜     |            | 2 →                  | n/a    |          |                           |      |
| 1.3 Unit Tests that Specify Behaviour | `l3-inventory`       | ⬜     |            | 2 →                  |        |          |                           |      |
| 1.4 Maintainable Test Suites          | `l4-subscriptions`   | ⬜     |            | 2.5 →                |        |          |                           |      |
| 1.5 Diagnosing & the Boundary         | `l5-bug-hunt`        | ⬜     |            | 1 →                  |        | n/a      |                           |      |
| 1.5 Diagnosing & the Boundary         | `l5-currency-client` | ⬜     |            | 1.5 →                |        |          |                           |      |
| 1.6 Project                           | `order-tracker`      | ⬜     |            | 4 →                  |        |          |                           | —    |

## Course 2: Design Patterns (≈11 h)

_Built when Course 1 is done._

## Course 3: Software Architecture Patterns (≈15 h)

_Built when Course 2 is done._

## Course 4: Vibe Engineering (≈18 h)

_Built when Course 3 is done._

## Course 5: Shipping AI Features (≈15 h)

_Built when Course 4 is done._

## Trends

_Updated at each course handoff: mutation score over time, hint patterns, recurring review notes._

### Review notes

- **`l1-slugify`** (merged 2026-12-29 by learner choice, before final approval). Final rubric: 1 ✅ · 2 Not yet · 3 Not yet · 4 ✅ · 5 Not yet · 6 ✅ · 7 Not yet.
  - Open: no test where `maxLength` ≥ slug length (2 real survivors at `index.ts:45`); survivors not explained in PR; redundant `startsWith` branch; helper names; JSDoc not restored; hard-cut and apostrophe test names; no `’` / `'R&D'` / empty-input-validation cases.
  - Weak spots to target in `l2-checkout`: one red → one green per cycle (stacked reds, greens without reds); refactors that change behaviour; running format before commit; naming functions by what they return.
