---

name: concept-scout
description: Scan the current repository for places where a specific software-engineering concept (a testing technique, design pattern, or architecture pattern) would genuinely help, and where it would be over-engineering. Read-only. Use when the user runs /concept-scout <concept> or asks "where could I apply <concept> in this repo?"
---

# concept-scout

Find where **one** concept applies in the current repository, and say honestly where it doesn't.
You are scouting, not refactoring: the user will make the change themselves, because doing it is
how they learn it.

## 1. Load the concept card

The argument is a concept name or a lesson id (e.g. `named-constants`, `c2-l4`).

- Look in `concepts/` (next to this file) for a card whose filename or `concept:` / `lesson:`
  frontmatter matches. Ignore `_TEMPLATE.md`.
- No match: list the available cards (filename + `concept:`) and stop.
- Several matches: list them and ask which one.
- Read the whole card: **Signals**, **Anti-signals**, **Examples**, and any **Scope** notes.

If the card's `status` is not `approved`, start your output with:

> ⚠ **Unreviewed card** (`status: <status>`). These results come from a card that hasn't been reviewed yet, so treat them with caution.

## 2. Scout (read-only)

- **Do not modify, create or delete any file.** Don't run formatters, installers or tests that write files.
- Map the repo first: language(s), entry points, where the business logic lives. Skip
  `node_modules`, build output, vendored and generated code, lockfiles, and tests unless the card is
  about tests.
- Search for the card's **Signals** with grep/glob, then **read the surrounding code** for each hit.
  A grep hit alone is not evidence.
- For every candidate, check the **Anti-signals**. If one applies, it goes in "Considered and rejected",
  not in the shortlist.
- Prefer depth over breadth: 3 well-evidenced candidates beat 10 shallow ones.

## 3. Report

Use exactly this structure:

```
## concept-scout: <concept> in <repo name>

<one sentence: what you looked at and how (e.g. "Scanned src/ and api/; 14 signal hits, 6 read in full.")>

### Shortlist (ranked by benefit ÷ effort)

1. **<short title>**: `path/to/file.ts:LINE`
   - **Evidence:** <what in the code matches which Signal, quoted or described precisely>
   - **Benefit:** <the concrete change that becomes cheaper/safer, tied to this codebase>
   - **Cost / risk:** <effort, blast radius, what could break, tests that exist or don't>
   - **First step:** <the smallest change that would start it; a description, NOT code>

(3–5 items. Fewer is fine.)

### Considered and rejected

- `path:LINE`: <which Anti-signal applies and why applying the concept here would hurt>

(At least one item if any candidates were found. This is half the lesson.)

### Verdict

<one or two sentences: is this concept worth applying in this repo right now, and where first?>
```

## Rules

- **"Nothing applies" is a valid, good answer.** Never invent or stretch a candidate to fill the
  shortlist. If nothing qualifies, say so, explain what you checked, and still list rejections.
- Every claim cites `file:line`. No line reference, no claim.
- Don't write the refactor, not even as a snippet. "First step" describes it in words.
- Stay on the requested concept. If you notice something unrelated but serious (a security bug,
  say), mention it in one line at the very end under **Unrelated note**.
