---

concept: kebab-case-name # what you'd type: /concept-scout <concept>
lesson: c0-l0 # e.g. c1-l3
status: draft # draft → changes-requested → approved (only the reviewer approves)
reviewed: # set by the reviewer on approval (YYYY-MM-DD)
---

# <Concept name>

<!--
How to write a good card:
- Write it from memory first, then check the lesson. If you can't list the signals without
  re-reading, that's a sign the lesson hasn't sunk in yet. That's useful to know.
- Signals must be OBSERVABLE IN CODE: something grep or a careful reader could spot.
  "Code is hard to maintain" is not a signal. "A switch over `type` that appears in 3+ files" is.
- Anti-signals matter as much as signals: when would applying this concept make things worse?
- Keep it short. An agent reads this cold, with no access to the lesson.
-->

## In one sentence

<What the concept is and the problem it solves.>

## Signals: it probably applies when…

- <observable pattern in code>
- <…>

## Anti-signals: don't apply it when…

- <observable situation where it would be over-engineering or harmful>
- <…>

## Examples

**Applies:**

```ts
// a short snippet that matches the signals
```

**Doesn't apply (looks similar, but…):**

```ts
// a short snippet that matches an anti-signal
```

## Scope (optional)

<Where to look, where not to look: e.g. "only business logic; ignore test files and config".>
