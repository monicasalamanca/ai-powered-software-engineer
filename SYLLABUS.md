# Syllabus

Five courses, 34 lessons, five projects, roughly **73 hours**. It's inspired by the structure of Udacity's
_AI-Powered Software Engineer_ Nanodegree (nd770), rebuilt in TypeScript with original content and
three additions: two new Course 4 lessons and all of Course 5.

**Status:** Course 1 is built. Courses 2–5 are built just-in-time, after you finish the course
before them (see [`CLAUDE.md`](CLAUDE.md#building-the-next-course)). The objectives below are the
commitment; the exercises get tuned to what your earlier reviews showed.

Every lesson ends the same way: you **write a `concept-scout` card** for that lesson's concept
([`tools/concept-scout/`](tools/concept-scout/)). That's how the course follows you into real repos.

| Legend | Meaning                                                      |
| ------ | ------------------------------------------------------------ |
| 🧪     | Exercise graded by a hidden acceptance suite (`pnpm verify`) |
| 🧬     | Exercise graded by mutation score ≥ 80% (`pnpm mutate`)      |
| 📝     | Graded by rubric + review                                    |
| 🐛     | Planted-bug hunt, scored against a hidden list               |
| 📊     | Graded by an eval suite                                      |

---

## Course 1: Test-Driven Development (≈14 h)

You'll write every test yourself. The grader checks your **code** (acceptance suite) _and_ your
**tests** (mutation score), because passing tests that would miss a regression don't count.

| #   | Lesson                                          | You'll be able to…                                                                                                                                                                                                      | Exercise                                      |
| --- | ----------------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | --------------------------------------------- |
| 1.1 | Red, Green, Refactor                            | Drive a design from tests in tiny steps; spot when you've skipped "red" or "refactor"; read a git history as evidence of TDD                                                                                            | `l1-slugify` 🧪🧬📝                           |
| 1.2 | What to Test, at Which Level                    | Choose between unit, integration and end-to-end tests by the bugs each one catches and what it costs; write one of each for the same feature                                                                            | `l2-checkout` 🧬📝                            |
| 1.3 | Unit Tests that Specify Behaviour               | Use Arrange–Act–Assert; map CRUD operations to test cases; test errors as first-class behaviour; avoid testing implementation details                                                                                   | `l3-inventory` 🧪🧬                           |
| 1.4 | Maintainable Test Suites                        | Name and group tests as a spec; use fixtures (`test.extend`), parameterisation (`test.each`), test doubles (`vi.fn`), fake timers and injected clocks; know when mocking hurts                                          | `l4-subscriptions` 🧪🧬                       |
| 1.5 | Diagnosing Failures and Testing at the Boundary | Debug with breakpoints in Vitest; turn a bug report into a regression test first; mock HTTP at the network layer with MSW; keep a contract test against a real API; read coverage critically; use a pre-merge checklist | `l5-bug-hunt` 🧪📝, `l5-currency-client` 🧪🧬 |
| 1.6 | **Project: `order-tracker`**                    | A Hono REST API for order management, built test-first                                                                                                                                                                  | 🧪🧬📝                                        |

## Course 2: Design Patterns (≈11 h)

Exercises ship with failing tests; you make them pass with the pattern, then defend the choice.

| #   | Lesson                         | You'll be able to…                                                                                                                                                                 |
| --- | ------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 2.1 | Why Patterns, and SOLID        | Connect each SOLID principle to the change it makes cheap; recognise when a pattern is solving a problem you don't have                                                            |
| 2.2 | Creational Patterns            | Factory Method and Builder in idiomatic TS; **Singleton reframed:** ES modules are already singletons, and dependency injection usually beats both                                 |
| 2.3 | Structural Patterns            | Adapter, Composite, and the GoF **Decorator** vs TS **`@decorators`** (same name, different idea)                                                                                  |
| 2.4 | Behavioural Patterns           | Observer, Strategy and Command; **discriminated unions vs Strategy classes:** when a function or a union beats a class hierarchy                                                   |
| 2.5 | Principles in Practice         | Dependency injection without a framework; composition roots; seams for testing; decoupling with ports and adapters                                                                 |
| 2.6 | **Project: `finance-manager`** | Refactor a freelancer finance app using Factory (transaction types), Observer (budget alerts) and Strategy (categorisation / tax rules), validated by tests and an ADR per pattern |

## Course 3: Software Architecture Patterns (≈15 h)

| #   | Lesson                              | You'll be able to…                                                                                                                                                                                                                                    |
| --- | ----------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3.1 | What Architecture Is                | Distinguish architecture from design; name quality attributes; reason in trade-offs, not best practices                                                                                                                                               |
| 3.2 | Classic Styles                      | MVC, layered, hexagonal and event-driven architectures; where each one breaks                                                                                                                                                                         |
| 3.3 | Communicating Architecture          | C4-style system diagrams, sequence diagrams and event flows in **Mermaid** and **D2**; ADRs as a team habit                                                                                                                                           |
| 3.4 | Microservices and Modular Monoliths | Splitting by capability; sync vs async communication; the distributed-monolith trap                                                                                                                                                                   |
| 3.5 | Cloud-Native Patterns               | 12-factor; stateless services; autoscaling; designing for cost                                                                                                                                                                                        |
| 3.6 | Data and AI Architecture            | Batch vs streaming; model serving; orchestration; observability (logs, metrics, traces)                                                                                                                                                               |
| 3.7 | Distribution at the Edge            | CDNs and edge computing; caching strategies and invalidation; idempotency; rate limiting (replaces Udacity's IoT/blockchain lesson)                                                                                                                   |
| 3.8 | **Project: `fraud-detection`**      | Design a real-time, cloud-native fraud detection system: design doc, Mermaid + D2 diagrams, ADRs, cost estimate, **plus** a 300–500-line walking skeleton (Redis Streams via Homebrew) load-tested with `autocannon` to check your p99 latency claims |

## Course 4: Vibe Engineering (≈18 h)

| #   | Lesson                                        | You'll be able to…                                                                                                                                                                 |
| --- | --------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 4.1 | Review Code Like an Engineer                  | Use the quality pyramid; spot AI-specific red flags quickly                                                                                                                        |
| 4.2 | Patterns and Pitfalls in AI-Generated Code    | Recognise the five failure patterns: hallucinated APIs, silently swallowed errors, over-abstraction, missed edge cases, unsafe input handling. 🐛 Exercise: a planted-bug codebase |
| 4.3 | Prompt with Purpose                           | Templates, examples and constraints; specs an agent can execute                                                                                                                    |
| 4.4 | Risks, Responsibility and the Limits of Trust | Security, ethics and reliability; **AI-era security:** prompt injection, hallucinated packages (slopsquatting), secrets leaking into context                                       |
| 4.5 | **Context Engineering** _(new)_               | Design CLAUDE.md, skills and hooks; deep modules that agents navigate well. Exercise: **redesign `concept-scout`'s `SKILL.md`**                                                    |
| 4.6 | **Agent-Driven TDD** _(new)_                  | You write the failing tests and the agent writes the code; then mutation testing checks whether the agent gamed your tests                                                         |
| 4.7 | Collaborate Across the Development Cycle      | Use AI for planning, coding, testing, refactoring and docs, and choose where not to                                                                                                |
| 4.8 | **Project: `flashcard-cli`**                  | A clean build by directing an AI agent, with a prompt and review log as a graded deliverable                                                                                       |

## Course 5: Shipping AI Features (≈15 h, new)

Uses the Claude API (`claude-sonnet-5-5`). The API key lives in `.env` locally and in a GitHub Actions
secret, never in git.

| #   | Lesson                                | You'll be able to…                                                                                                                                                                          |
| --- | ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5.1 | LLM Features in TypeScript            | Call the Claude API with structured output and tool use; handle errors, retries and cost                                                                                                    |
| 5.2 | Evals: TDD for Non-Deterministic Code | Golden datasets, code-graded assertions, pass thresholds instead of exact matches                                                                                                           |
| 5.3 | LLM-as-Judge                          | Rubric graders; checking that the judge agrees with you; known biases                                                                                                                       |
| 5.4 | Evals in CI                           | Gate merges on eval scores; catch regressions when prompts or models change; track cost per run. Exercise: **write evals for `concept-scout`** (precision and recall against a seeded repo) |
| 5.5 | Building an MCP Server in TS          | Tool design, schemas, error contracts; the security of exposing tools to agents                                                                                                             |
| 5.6 | **Project: deck auto-tagger**         | An LLM feature that auto-tags `flashcard-cli` decks, with an eval suite gating CI 📊                                                                                                        |

---

## Hours

| Course                  | Udacity | Here    |
| ----------------------- | ------- | ------- |
| 1. TDD                  | 14      | 14      |
| 2. Design Patterns      | 11      | 11      |
| 3. Architecture         | 15      | 15      |
| 4. Vibe Engineering     | 15      | 18      |
| 5. Shipping AI Features | —       | 15      |
| **Total**               | **55**  | **≈73** |

At the target pace of 8 h/week, that's about 9–10 weeks.
