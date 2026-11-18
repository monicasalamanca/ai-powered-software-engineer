# Rubric: `l2-checkout`

| #   | Criterion           | Meets when                                                                                                                                        |
| --- | ------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1   | Test strength       | Mutation score ≥ 80% across the folder; surviving mutants are accounted for in `DECISIONS.md`                                                     |
| 2   | Right level         | Discount, tax and rounding rules are covered at the unit level; HTTP tests cover status codes, error mapping and wiring, not pricing permutations |
| 3   | Integration is real | Integration tests use real `CartRepository` behaviour (merging lines, removal, copies), with no doubles                                           |
| 4   | Boundaries          | Threshold cases (`FLAT5` at 1999 / 2000, `BULK15` at 9999 / 10000) and rounding are pinned                                                        |
| 5   | Decisions           | `DECISIONS.md` names a concrete, different bug per level; the "not tested" section shows judgment                                                 |
| 6   | Readability         | Test names read as a spec; no copy-pasted setup (helpers or fixtures where it repeats)                                                            |
