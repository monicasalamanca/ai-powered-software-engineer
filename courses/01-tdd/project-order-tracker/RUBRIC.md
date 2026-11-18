# Rubric: `order-tracker` (Course 1 project)

All criteria must **Meet** to pass. "Not yet" comes with specific notes; fix and re-request review.

## Correctness

| #   | Criterion     | Meets when                                                                                            |
| --- | ------------- | ----------------------------------------------------------------------------------------------------- |
| 1   | Acceptance    | `pnpm verify` passes                                                                                  |
| 2   | Test strength | `pnpm mutate` ≥ 80%; surviving mutants listed in the PR with a reason                                 |
| 3   | Runs for real | `pnpm dev` starts; the PR includes a short `curl` session or screenshot of create → transition → list |

## Testing

| #   | Criterion   | Meets when                                                                                                                                                                                            |
| --- | ----------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4   | Levels      | Lifecycle and validation rules are covered by fast domain unit tests; HTTP tests cover status codes, the error envelope, the check order (400 → 404 → 409) and routing, without re-testing every rule |
| 5   | Doubles     | The clock and ids come from injected fakes; there's no `vi.mock` of your own modules                                                                                                                  |
| 6   | Readability | `describe`/`test` names read as a spec of the API; fixtures or helpers remove repeated setup; `test.each` where cases differ only by data                                                             |
| 7   | TDD trail   | `git log` shows red → green → refactor throughout, not "all tests at the end"                                                                                                                         |

## Design

| #   | Criterion   | Meets when                                                                                                                       |
| --- | ----------- | -------------------------------------------------------------------------------------------------------------------------------- |
| 8   | Separation  | The domain module(s) have no Hono imports; handlers are thin (parse → call → map)                                                |
| 9   | Errors      | Domain errors are typed; mapping to HTTP happens in one place; 500s leak nothing                                                 |
| 10  | Validation  | Zod schemas at the boundary; types inferred from schemas rather than duplicated by hand                                          |
| 11  | `DESIGN.md` | Explains the layout, one decision a test changed, and a credible path to Postgres (what interface you'd implement, what changes) |
