# 1.5 Exercise A: bug hunt

`split-bill.ts` is production code with a bug report against it: [`BUG-REPORT.md`](BUG-REPORT.md).
The doc comment at the top of the file is the spec.

## Task

1. **Reproduce** the reported bug. Use the debugger at least once (a breakpoint or logpoint inside
   `splitBill`), not just `console.log`.
2. **Write a failing regression test first** in `split-bill.test.ts`. Commit it as `red: …`.
3. **Fix** the bug. Commit as `green: …`.
4. **Hunt siblings.** The reported symptom is rarely the only bug. Compare the code against
   **every line** of the spec in the doc comment. For each sibling: failing test first, then fix.
5. Fill in [`BUGLOG.md`](BUGLOG.md).

Keep the exported signature: `splitBill(totalCents, people, tipPercent = 0): number[]`.

## Done when

- [ ] `pnpm verify l5-bug-hunt` passes (it checks the whole spec, not just the reported case)
- [ ] Every bug fixed has a test that fails without the fix
- [ ] `BUGLOG.md` complete
- [ ] [`RUBRIC.md`](RUBRIC.md) self-check, PR, review
