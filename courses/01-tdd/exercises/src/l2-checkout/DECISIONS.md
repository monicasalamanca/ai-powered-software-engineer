# Decisions: `l2-checkout`

> Fill this in as you go. Short, concrete answers beat long ones.

## 1. Which behaviours did you test at which level, and why?

| Behaviour | Level (unit / integration / HTTP) | Why this level |
| --------- | --------------------------------- | -------------- |
|           |                                   |                |

## 2. Three bugs, three levels

For each suite, name **one realistic bug it would catch that the other two would miss** (or would
catch only with a confusing failure).

- **Unit (`pricing`)**:
- **Integration (`CheckoutService` + real `CartRepository`)**:
- **HTTP (`app.request`)**:

## 3. What did you deliberately NOT test, and why?

## 4. Surviving mutants

List each surviving mutant (`file:line`, mutator) and either "killed in commit …" or why it's an
equivalent mutant or not worth a test.
