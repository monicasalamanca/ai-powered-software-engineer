---

concept: named-constants
lesson: example
status: approved
reviewed: 2026-11-18
---

# Named constants for magic values

> **Example card**, written by the instructor to show what a finished, approved card looks like.
> It isn't part of any lesson. Your cards follow the same shape.

## In one sentence

Replace unexplained literal values with named constants, so the _meaning_ of a value lives in one
place, and changing it is a one-line edit that can't miss a copy.

## Signals: it probably applies when…

- The **same non-trivial literal** (number or string) appears in **2+ places** with the same meaning,
  e.g. `86400000`, `0.08`, `'pending'`, `25` as a page size.
- A literal **needs a comment** to be understood: `if (retries > 3) // max retries`.
- **Business rules** are literals inline: tax rates, thresholds, limits, durations, status names.
- Literals are **compared across modules** (`status === 'shipped'` in a route and in a job), where a
  typo would silently never match.
- **Derived arithmetic** on literals: `60 * 60 * 24 * 7`, `1000 * 30`.

## Anti-signals: don't apply it when…

- The value is **self-explanatory where it's used**: `0` / `1` as start/increment, `index + 1`,
  `array.length - 1`, `/ 2` for halving, `100` in a percentage formula.
- It's used **once** and the surrounding name already explains it:
  `const timeoutMs = 5_000` _is_ the named constant.
- It's **test data**: literals in tests should usually stay inline so each test reads on its own.
- The constant would only be a **rename of the value** (`const TWO = 2`), which adds a hop and no meaning.
- The values form a **closed set the type system should own**: prefer a union type
  (`type Status = 'pending' | 'shipped'`) or `as const` object over a loose bag of string constants.

## Examples

**Applies:**

```ts
// routes/orders.ts
if (order.items.length > 50) throw new Error('Too many items');
// jobs/import.ts
const chunks = chunk(rows, 50); // also the max items per order
```

**Doesn't apply (looks similar, but…):**

```ts
const half = Math.floor(list.length / 2); // the 2 *is* the meaning
expect(total(items)).toBe(1250); // test data stays inline
```

## Scope

Application and library source. Ignore tests, fixtures, migrations, generated code and config files
whose keys already name the values.
