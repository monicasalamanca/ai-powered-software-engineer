# AI-Powered Software Engineer, in TypeScript

A self-directed, hands-on program that covers test-driven development, design patterns,
software architecture, AI-assisted engineering, and shipping LLM features, all in TypeScript.

> Inspired by the structure of Udacity's _AI-Powered Software Engineer_ Nanodegree (nd770).
> **Not affiliated with or endorsed by Udacity.** All lesson text, exercises and projects here
> are original.

- **What's covered:** [`SYLLABUS.md`](SYLLABUS.md)
- **How far I've got:** [`PROGRESS.md`](PROGRESS.md)
- **Start here:** [`courses/01-tdd/`](courses/01-tdd/)

## Setup

Requires Node 24 (`.nvmrc`) and pnpm 11.

```sh
nvm use
pnpm install
pnpm test        # runs your tests across every package
```

## How work flows

1. **Branch** per exercise or project: `git switch -c c1/l3-inventory`.
2. **Read** the lesson, then the exercise `README.md`. The spec is the contract.
3. **Work test-first.** Run tests in watch mode: `pnpm test:watch` inside the package.
4. **Self-check** before you open a PR, from inside the course package:
   - `pnpm verify <exercise>`: the hidden acceptance suite (did you build the right thing?)
   - `pnpm mutate <exercise>`: mutation testing (would your tests catch a regression?). Must be ≥ 80%.
5. **Open a PR.** CI runs lint, typecheck, your tests, plus verify and mutate for whatever you changed.
6. **Review.** Ask Claude for a review against the exercise rubric. Green CI and an approved review are required to merge.
7. **Update `PROGRESS.md`** (Claude does this during review).

### Rules for yourself

- **Don't open `_grader/` folders.** They hold the acceptance tests. The repo is public, so this is
  the honour system, and opening them only cheats you.
- **No solution code from AI** in Courses 1–3. You can ask for hints (below). Course 4 is where
  directing an agent _is_ the exercise.

## Stuck? Use the hint ladder

Ask Claude for a specific rung. Every hint used is logged in `PROGRESS.md`. That's data about
where to improve, not a penalty.

| Rung | Ask for                    | You get                                                                       |
| ---- | -------------------------- | ----------------------------------------------------------------------------- |
| 1    | "Nudge for c1/l3"          | A question pointing at what you're missing                                    |
| 2    | "Approach for c1/l3"       | The strategy in words, no code                                                |
| 3    | "Worked example for c1/l3" | The same technique solved in a _different_ domain                             |
| 4    | "Unblock me on c1/l3"      | Pairing on your exact problem. For tooling, or after rungs 1–3 haven't helped |

## Repo layout

```
courses/
  01-tdd/
    lessons/               # concept notes, one per lesson
    exercises/             # one package; each exercise in src/<id>/, graders in _grader/
    project-order-tracker/ # the course project
tools/concept-scout/       # a Claude Code skill you build up, one concept card per lesson
scripts/                   # mutate + CI helpers
```

## Applying it to your own code: `concept-scout`

`tools/concept-scout/` is an agent skill that scans **any** repository for places where a concept
from this course applies, and for places where applying it would be over-engineering. You write one
concept card per lesson. To use it from any repo with Claude Code:

```sh
ln -s "$(pwd)/tools/concept-scout" ~/.claude/skills/concept-scout
# then, inside any project:
/concept-scout <concept>
```
