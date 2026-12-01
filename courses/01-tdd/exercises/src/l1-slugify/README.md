# 1.1 Exercise: `slugify`

Build a function that turns arbitrary text into a URL slug, **test-first**, committing at every
red, green and refactor step.

```ts
slugify('Café Déjà Vu: The Sequel!'); // 'cafe-deja-vu-the-sequel'
slugify('Salt & Pepper', { separator: '_' }); // 'salt_and_pepper'
slugify('the quick brown fox', { maxLength: 12 }); // 'the-quick'
```

Write your tests in `src/l1-slugify/slugify.test.ts` (any `*.test.ts` in this folder works).

## Spec

**Words and characters**

1. The result is lowercase.
2. Accents and diacritics are removed: `'Crème Brûlée'` → `'creme-brulee'`.
3. Letters `a–z` and digits `0–9` are kept: `'Top 10 Tips'` → `'top-10-tips'`.
4. `&` becomes the word `and`: `'Salt & Pepper'` → `'salt-and-pepper'`, `'R&D'` → `'r-and-d'`, `'&'` → `'and'`.
5. Apostrophes (`'` and `’`) are **removed** without splitting the word: `"Don't Stop"` → `'dont-stop'`.
6. Every other character (whitespace, punctuation, symbols, `-`, `_`) is a **word boundary**:
   `'3.14 is pi'` → `'3-14-is-pi'`, `'snake_case'` → `'snake-case'`.

**Separators**
7. Words are joined by exactly one separator. There's never a leading or trailing separator, and
never two in a row: `'  --Hello---World--  '` → `'hello-world'`.
8. `options.separator` replaces the default `'-'`: `{ separator: '_' }` → `'hello_world'`.
Multi-character separators are allowed: `{ separator: '--' }` → `'hello--world'`.

**Length**
9. With `options.maxLength`, the result is at most `maxLength` characters long.
10. Truncation happens at a **word boundary**, and the result never ends with a separator:
`('the quick brown fox', { maxLength: 12 })` → `'the-quick'`.
11. If even the **first word** is longer than `maxLength`, it is cut hard:
`('supercalifragilistic', { maxLength: 5 })` → `'super'`.

**Degenerate input**
12. Input with no letters or digits gives `''`: `slugify('!!!')` → `''`, `slugify('')` → `''`. This is
    judged **after** `&` becomes `and` (rule 4), so `'&'` is not degenerate.

**Invalid options** throw a `RangeError` (checked even when the input is empty):
13. `maxLength` that isn't an integer ≥ 1.
14. `separator` that's empty, or that contains a letter or digit (`a–z`, `A–Z`, `0–9`).

## Workflow requirements

- Commit with prefixes: `red: …`, `green: …`, `refactor: …`. One step per commit.
- At least **12** red commits (roughly one per spec behaviour), and at least **3** refactor commits.
- Never commit a `green:` that adds behaviour no failing test asked for.

## Done when

- [ ] `pnpm verify l1-slugify` passes
- [ ] `pnpm mutate l1-slugify` ≥ 80%
- [ ] [`RUBRIC.md`](RUBRIC.md) self-check done, PR opened, review requested
- [ ] concept-scout card written (see the bottom of the lesson)
