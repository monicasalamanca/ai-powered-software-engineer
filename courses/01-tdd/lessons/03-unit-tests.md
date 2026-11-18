# 1.3 Unit Tests that Specify Behaviour

## Arrange, Act, Assert

Every good unit test has three visible parts:

```ts
test('reserving more than available stock is rejected', () => {
  // Arrange: build exactly the world this test needs
  const service = new InventoryService(new InventoryRepository());
  service.addProduct({ sku: 'MUG-01', name: 'Mug', priceCents: 1200, stock: 2 });

  // Act: ONE behaviour under test
  const act = () => service.reserve('MUG-01', 3);

  // Assert: the observable outcome
  expect(act).toThrow(InsufficientStockError);
});
```

Rules of thumb:

- **One Act per test.** Two acts means two behaviours and two reasons to fail.
- **Arrange only what matters.** Irrelevant setup is noise that hides the point; push it into helpers
  (lesson 1.4).
- **Assert on outcomes, not mechanics.** Return values, resulting state, thrown errors. Not which
  private method got called.

## Name the test after the behaviour

A test name is a sentence in the spec. Read your test file's names top to bottom: does it read
like documentation?

| Weak                   | Strong                                                           |
| ---------------------- | ---------------------------------------------------------------- |
| `test('reserve')`      | `test('reserve reduces stock by the requested quantity')`        |
| `test('error case')`   | `test('reserve rejects quantities larger than available stock')` |
| `test('works with 0')` | `test('a product can be created with zero stock')`               |

## CRUD gives you a test checklist

For anything that **C**reates, **R**eads, **U**pdates and **D**eletes, the same questions apply:

| Operation | Happy path                                | Then ask                                                               |
| --------- | ----------------------------------------- | ---------------------------------------------------------------------- |
| Create    | It's retrievable afterwards               | Duplicate key? Invalid input (each field)? Is the stored value a copy? |
| Read      | Returns what was stored                   | Missing key? Ordering of lists? Empty list?                            |
| Update    | Changes what was asked, **and only that** | Missing key? Invalid changes? Can the key itself change?               |
| Delete    | Gone afterwards                           | Missing key? Is it idempotent? Return value?                           |

## Errors are behaviour

Error paths are where production bugs live, and they're the first thing hurried tests skip. Assert
on the **type** and on the **data** the caller needs (`error.field`, `error.available`), not on the
message text, which changes freely.

```ts
expect(act).toThrow(InsufficientStockError);
// and when the caller needs the details (catchError: a tiny helper you write
// that runs a function and returns what it threw):
const error = catchError(act);
expect(error).toMatchObject({ sku: 'MUG-01', requested: 3, available: 2 });
```

## Aliasing: the bug unit tests catch best

If a repository hands out its internal objects, callers can mutate stored state without going
through the API. A one-line test catches it: get an object, mutate it, get it again, and check it
didn't change. Stryker will show you if you forgot.

## Exercise

[`exercises/src/l3-inventory`](../exercises/src/l3-inventory/): an inventory repository and service, test-first.

## concept-scout card

Write `tools/concept-scout/concepts/c1-l3-unspecified-behaviour.md`.

**Concept:** _logic whose behaviour isn't pinned down by unit tests._ Especially error paths,
boundaries, and CRUD operations missing from the checklist above. Signals might involve `throw`
statements with no matching `toThrow`, comparison operators (`<`, `>=`) at business boundaries,
repositories returning internal references.
