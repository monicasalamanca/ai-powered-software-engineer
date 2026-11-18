# 1.1 Red, Green, Refactor

## Why TDD exists

Tests written _after_ code tend to confirm what the code does. Tests written _before_ code
describe what it **should** do, and they force you to design the interface from the caller's side
before you're attached to an implementation. TDD is mostly a **design technique** that happens to
leave a regression suite behind.

What you actually get from it:

- **An executable spec.** The tests are the most accurate documentation of behaviour you have.
- **Small, safe steps.** You're never more than one change away from green.
- **Testable design by construction.** Code that was born under test has seams: injected
  dependencies, pure functions, small units. Hard-to-test code is usually hard-to-change code.
- **Confidence to refactor**, which is the step most teams skip, and why codebases rot.

## The loop

1. **Red.** Write the _smallest_ test that fails for the _right reason_. Run it and watch it fail.
   A test you never saw fail might not be testing anything.
2. **Green.** Write the _least_ code that makes it pass. Hard-coding is allowed. The next test
   will force you to generalise ("triangulation").
3. **Refactor.** With everything green, improve names, remove duplication, extract functions, in
   both production code **and tests**. Run the tests after every change. No new behaviour here.

Then pick the next test. The order matters: start with the **simplest degenerate case** (empty
input), then the **happy path**, then **variations**, then **edge cases and errors**. Each test
should push the design one small step.

## Failure modes to watch for in yourself

| Smell                      | What it looks like                         | Fix                                                                   |
| -------------------------- | ------------------------------------------ | --------------------------------------------------------------------- |
| Skipping red               | Writing a test that passes immediately     | Break the code on purpose, or question whether the test adds anything |
| Big leaps                  | One test forces you to write 40 lines      | Find a smaller test in between                                        |
| Skipping refactor          | Green → next test, forever                 | Make refactor a separate commit so it's visible                       |
| Testing the implementation | Asserting on private helpers or call order | Assert on observable behaviour: return values, state, outputs         |
| Gold plating               | Code for cases no test asks for            | Delete it, or write the test first                                    |

## Your history is evidence

From this lesson on, commit at every step of the loop, with a prefix:

```
red: rejects maxLength below 1
green: validate maxLength
refactor: extract option validation
```

It feels slow for about a day. After that it shows you, and your reviewer, exactly how you
think. The `l1-slugify` rubric reads your `git log`.

## Exercise

[`exercises/src/l1-slugify`](../exercises/src/l1-slugify/): build a `slugify` function, test-first.

## concept-scout card

Write `tools/concept-scout/concepts/c1-l1-tdd-candidates.md` (start from `_TEMPLATE.md`).

**Concept:** _code in a repo that is a good candidate to bring under test next._ Think about what
makes code high-value to test (logic density, change frequency, bug history, money or data at
risk) and what makes it a poor first target (glue code, framework wiring, code about to be deleted).
Remember that signals must be **observable**: think `git log --format= --name-only | sort | uniq -c`,
branching depth, files with no sibling `.test.ts`.

## Further reading

- Kent Beck, _Test-Driven Development: By Example_. Part I is the clearest walkthrough of the loop.
- Martin Fowler, ["Test-Driven Development"](https://martinfowler.com/bliki/TestDrivenDevelopment.html) and ["Refactoring"](https://refactoring.com/).
