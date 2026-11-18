# 1.3 Exercise: inventory repository and service

Two units, built test-first:

- **`InventoryRepository`**: in-memory CRUD storage. Dumb on purpose: no validation.
- **`InventoryService`**: business rules on top of a repository.

The exported names, signatures and error classes in `index.ts` are the fixed contract.

## Spec: `InventoryRepository`

1. `create(product)` stores the product and returns it. A second `create` with the same `sku` throws
   `DuplicateSkuError` (with `.sku`) and leaves the original untouched.
2. `get(sku)` returns the product, or `undefined` if there isn't one.
3. `list()` returns all products **sorted by `sku` ascending**, or `[]` when empty.
4. `update(sku, changes)` applies **only** the given fields and returns the updated product.
   Unknown `sku` → `ProductNotFoundError` (with `.sku`).
5. `delete(sku)` returns `true` if something was deleted, `false` otherwise. Deleting twice is safe.
6. **No aliasing.** Mutating an object you passed in or got back must never change what's stored.
   This applies to every method that accepts or returns a `Product`.
7. `update` can never change a product's `sku`, even if a caller sneaks one into `changes` at runtime.

## Spec: `InventoryService`

8. `addProduct(input)` validates, then creates. It throws `ValidationError` with `.field` set to the
   **first** invalid field, checked in this order:
   - `sku`: matches `/^[A-Z0-9-]{3,20}$/`
   - `name`: non-empty after trimming. The stored name **is trimmed**.
   - `priceCents`: integer ≥ 0
   - `stock`: integer ≥ 0

   Duplicates still throw `DuplicateSkuError`.
9. `restock(sku, quantity)` adds to stock and returns the product. `quantity` must be an integer ≥ 1
   (`ValidationError('quantity')`, checked first). Unknown `sku` → `ProductNotFoundError`.
10. `reserve(sku, quantity)` subtracts from stock and returns the product. `quantity` must be an
    integer ≥ 1 (`ValidationError('quantity')`). Unknown `sku` → `ProductNotFoundError`. More than
    available → `InsufficientStockError` with `.sku`, `.requested` and `.available`, **and stock is
    unchanged**. Reserving exactly the available stock is allowed and leaves `0`.
11. `lowStock(threshold)` returns products with `stock <= threshold`, sorted by `stock` ascending, then
    `sku` ascending. `threshold` must be an integer ≥ 0 (`ValidationError('threshold')`).

## Done when

- [ ] `pnpm verify l3-inventory` passes
- [ ] `pnpm mutate l3-inventory` ≥ 80%
- [ ] Every test has visible Arrange / Act / Assert sections and a behaviour name
- [ ] PR opened, review requested
- [ ] concept-scout card written
