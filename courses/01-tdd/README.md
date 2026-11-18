# Course 1: Test-Driven Development (≈14 h)

**Goal:** by the end you write tests that _specify_ behaviour, catch regressions, and survive
refactors, and you can prove it with a mutation score rather than a feeling.

## How this course is graded

In this course **you write every test**. Each exercise is checked two ways:

| Check            | Command (run inside `exercises/` or the project) | Question it answers                                                          |
| ---------------- | ------------------------------------------------ | ---------------------------------------------------------------------------- |
| Acceptance suite | `pnpm verify <exercise>`                         | Did you build what the spec says?                                            |
| Mutation testing | `pnpm mutate <exercise>`                         | If someone broke your code, would **your** tests notice? Pass bar: **≥ 80%** |

A mutation score is the share of deliberately planted bugs ("mutants": `>` flipped to `>=`, a
`return` replaced with `undefined`, a condition forced to `true`…) that at least one of your tests
caught. Surviving mutants are a precise to-do list: open `reports/mutation/index.html` to see each one.

## Path

| #   | Read                                                                                 | Then do                                                                                                     | Est.  |
| --- | ------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------- | ----- |
| 1.1 | [`lessons/01-red-green-refactor.md`](lessons/01-red-green-refactor.md)               | [`exercises/src/l1-slugify`](exercises/src/l1-slugify/)                                                     | 2 h   |
| 1.2 | [`lessons/02-test-levels.md`](lessons/02-test-levels.md)                             | [`exercises/src/l2-checkout`](exercises/src/l2-checkout/)                                                   | 2 h   |
| 1.3 | [`lessons/03-unit-tests.md`](lessons/03-unit-tests.md)                               | [`exercises/src/l3-inventory`](exercises/src/l3-inventory/)                                                 | 2 h   |
| 1.4 | [`lessons/04-maintainable-suites.md`](lessons/04-maintainable-suites.md)             | [`exercises/src/l4-subscriptions`](exercises/src/l4-subscriptions/)                                         | 2.5 h |
| 1.5 | [`lessons/05-diagnosing-and-boundaries.md`](lessons/05-diagnosing-and-boundaries.md) | [`l5-bug-hunt`](exercises/src/l5-bug-hunt/), then [`l5-currency-client`](exercises/src/l5-currency-client/) | 2.5 h |
| 1.6 | [`project-order-tracker/README.md`](project-order-tracker/README.md)                 | The project                                                                                                 | 4 h   |

Each lesson ends with a **concept-scout card** to write. Its prompt is at the bottom of the lesson.

## Daily loop

```sh
cd courses/01-tdd/exercises
pnpm test:watch                 # keep this running while you work
pnpm verify l3-inventory        # when you think you're done
pnpm mutate l3-inventory        # then prove your tests are strong
```
