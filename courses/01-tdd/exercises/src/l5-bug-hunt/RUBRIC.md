# Rubric: `l5-bug-hunt`

| #   | Criterion         | Meets when                                                                                                                                         |
| --- | ----------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Acceptance        | `pnpm verify l5-bug-hunt` passes                                                                                                                   |
| 2   | Test-first        | `git log` shows each `red:` regression test committed before its fix                                                                               |
| 3   | Root cause        | `BUGLOG.md` names the actual root cause(s), not just the symptom ("rounding each share independently loses or adds cents" vs. "it was off by one") |
| 4   | Siblings          | All bugs found are listed, each with input → wrong output → pinning test                                                                           |
| 5   | Minimal fix       | The fix changes what's needed and nothing else; no rewrite of working parts                                                                        |
| 6   | Property thinking | At least one test checks an invariant across many inputs (e.g. shares always sum to the grand total) rather than single examples only              |
