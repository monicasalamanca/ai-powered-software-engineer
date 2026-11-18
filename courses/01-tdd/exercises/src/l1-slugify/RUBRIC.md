# Rubric: `l1-slugify`

| #   | Criterion     | Meets when                                                                                                                           |
| --- | ------------- | ------------------------------------------------------------------------------------------------------------------------------------ |
| 1   | Acceptance    | `pnpm verify l1-slugify` passes                                                                                                      |
| 2   | Test strength | Mutation score ≥ 80%; each surviving mutant is explained in the PR                                                                   |
| 3   | TDD trail     | `git log` shows red → green (→ refactor) cycles; no green step adds untested behaviour; ≥ 12 red and ≥ 3 refactor commits            |
| 4   | Test ordering | Early tests are degenerate/simple cases; complexity grows gradually (no "big leap" where one test forces most of the implementation) |
| 5   | Names as spec | Reading only the test names explains the behaviour without opening `README.md`                                                       |
| 6   | Refactoring   | Refactor commits touch tests too (duplication removed, helpers or `test.each` where tests differ only by data)                       |
| 7   | Code quality  | Small named functions; no dead code; no options validated in more than one place                                                     |
