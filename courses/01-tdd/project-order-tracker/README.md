# 1.6 Project: `order-tracker`

An order-management REST API for a small shop, built **test-first** from an empty `createApp`.
This is where everything from Course 1 comes together: you choose the levels, the doubles, the
fixtures and the design.

```sh
cd courses/01-tdd/project-order-tracker
pnpm test:watch       # while you work
pnpm dev              # run it for real: http://localhost:3000
pnpm verify           # acceptance suite
pnpm mutate           # mutation score across all of src/ (server.ts excluded)
```

## Fixed contract

`src/app.ts` exports `createApp(deps?: AppDeps): Hono`. The acceptance suite drives your API through
`createApp({ clock, idGenerator }).request(...)`. Each `createApp()` call has its **own** in-memory
store. Everything behind `createApp` is your design.

Use **Zod** for request validation at the HTTP boundary.

## Resource

```jsonc
{
  "id": "ord_1", // from deps.idGenerator()
  "customerId": "cus_42",
  "items": [{ "sku": "MUG-01", "quantity": 2, "unitPriceCents": 1200 }],
  "status": "pending", // pending | processing | shipped | delivered | cancelled
  "totalCents": 2400, // Σ quantity × unitPriceCents
  "createdAt": "2026-11-18T10:00:00.000Z", // ISO strings from deps.clock()
  "updatedAt": "2026-11-18T10:00:00.000Z",
  "history": [{ "status": "pending", "at": "2026-11-18T10:00:00.000Z" }]
}
```

## Status lifecycle

```mermaid
stateDiagram-v2
  [*] --> pending
  pending --> processing
  pending --> cancelled
  processing --> shipped
  processing --> cancelled
  shipped --> delivered
  delivered --> [*]
  cancelled --> [*]
```

Any other transition, **including to the same status**, is invalid.

## Errors

**All request bodies reject unknown fields** (`POST`, `PATCH` and `PUT`), at every level of nesting.

Every error response is JSON with this shape (and `Content-Type: application/json`):

```json
{ "error": { "code": "VALIDATION_ERROR", "message": "human readable", "details": [] } }
```

| Status | `code`               | When                                                                                                                                                   |
| ------ | -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 400    | `INVALID_JSON`       | The body isn't parseable JSON                                                                                                                          |
| 400    | `VALIDATION_ERROR`   | The body or query fails validation. `details` is an array of `{ path, message }`, where `path` is dot-separated (`"items.0.sku"`) or `""` for the root |
| 404    | `NOT_FOUND`          | Unknown order id **or** unknown route                                                                                                                  |
| 409    | `INVALID_TRANSITION` | A disallowed status change. `details` is `{ from, to }`                                                                                                |
| 409    | `ORDER_LOCKED`       | Editing or deleting an order that's past `pending` (see below)                                                                                         |
| 500    | `INTERNAL`           | Anything unexpected. `message` is exactly `"Internal error"`, and nothing about the cause leaks                                                        |

## Endpoints

### `GET /health` → `200 { "status": "ok" }`

### `POST /orders` → `201` Order, with header `Location: /orders/{id}`

Body: `{ customerId, items }`. **Unknown fields are rejected** (so a client can't send `status` or `id`).

| Field                    | Rule                                                  |
| ------------------------ | ----------------------------------------------------- |
| `customerId`             | string; trimmed, 1–64 characters; stored trimmed      |
| `items`                  | array of 1–50 items; no two items with the same `sku` |
| `items[].sku`            | string matching `/^[A-Z0-9-]{3,20}$/`                 |
| `items[].quantity`       | integer 1–1000                                        |
| `items[].unitPriceCents` | integer ≥ 0                                           |

Items accept no unknown fields either. New orders start `pending`, with `createdAt = updatedAt =
history[0].at = clock()`.

### `GET /orders/{id}` → `200` Order | `404`

### `GET /orders?status=&customerId=` → `200 { "orders": Order[] }`

- Both filters are optional and combine with AND. `customerId` matches exactly.
- An unknown `status` value → `400 VALIDATION_ERROR`.
- Sorted by `createdAt` ascending, then `id` ascending.

### `PATCH /orders/{id}/status` → `200` Order

Body: `{ status }`. Checks happen in this order: body validation → `400`; unknown id → `404`;
disallowed transition → `409 INVALID_TRANSITION`. On success, `updatedAt = clock()` and
`{ status, at: clock() }` is appended to `history`.

### `PUT /orders/{id}/items` → `200` Order

Body: `{ items }`, with the same rules as on create. Replaces the items and recomputes `totalCents`;
`updatedAt = clock()`; `history` unchanged. Same check order: `400` → `404` → `409 ORDER_LOCKED` when
the status isn't `pending`.

### `DELETE /orders/{id}` → `204` (empty body)

Allowed only for `pending` or `cancelled` orders, else `409 ORDER_LOCKED`. Unknown id → `404`. Deleted
orders are gone from `GET` and from listings.

## Engineering requirements

These are graded in [`RUBRIC.md`](RUBRIC.md), not by `verify`:

1. **The domain is separate from HTTP.** The lifecycle and the rules live in plain TS with no Hono
   imports, with their own fast unit tests. Handlers parse, call, and map results to responses.
2. **Tests at the right level.** Domain rules via unit tests; status codes, error mapping and
   validation wiring via `app.request()`. Don't duplicate every rule at both levels.
3. **TDD trail.** `red:` / `green:` / `refactor:` commits throughout.
4. **Time and ids are injected.** No `new Date()` or `randomUUID()` outside the defaults in `createApp`.
5. **A short `DESIGN.md`**: your module layout, one design decision you changed mid-way because a
   test told you to, and what you'd change to swap the in-memory store for Postgres.

## Done when

- [ ] `pnpm verify` passes
- [ ] `pnpm mutate` ≥ 80%
- [ ] `pnpm dev` runs and you've exercised it with `curl` or an HTTP client
- [ ] `DESIGN.md` written; [`RUBRIC.md`](RUBRIC.md) self-check done; PR opened; review requested
- [ ] Course 1 retro in `PROGRESS.md` (with Claude): what got easier, what still feels slow
