import { test as base, describe, expect } from 'vitest';
import { createApp } from '../src/app';

type Json = Record<string, unknown>;

class Clock {
  #ms = Date.parse('2026-11-18T10:00:00.000Z');
  now = () => new Date(this.#ms);
  advance(seconds: number) {
    this.#ms += seconds * 1000;
  }
  iso() {
    return new Date(this.#ms).toISOString();
  }
}

interface Api {
  clock: Clock;
  call: (
    method: string,
    path: string,
    body?: unknown,
  ) => Promise<{ status: number; json: Json; text: string; res: Response }>;
  create: (body?: Json) => Promise<Json>;
  setStatus: (id: string, ...statuses: string[]) => Promise<void>;
}

const validOrder = (): Json => ({
  customerId: 'cus_42',
  items: [
    { sku: 'MUG-01', quantity: 2, unitPriceCents: 1200 },
    { sku: 'PEN-01', quantity: 3, unitPriceCents: 150 },
  ],
});

function makeApi(idGenerator?: () => string): Api {
  const clock = new Clock();
  let n = 0;
  const app = createApp({ clock: clock.now, idGenerator: idGenerator ?? (() => `ord_${++n}`) });
  const call: Api['call'] = async (method, path, body) => {
    const init: RequestInit = { method };
    if (body !== undefined) {
      init.headers = { 'Content-Type': 'application/json' };
      init.body = typeof body === 'string' ? body : JSON.stringify(body);
    }
    const res = await app.request(path, init);
    const text = await res.clone().text();
    let json: Json = {};
    try {
      json = text ? (JSON.parse(text) as Json) : {};
    } catch {
      json = {};
    }
    return { status: res.status, json, text, res };
  };
  const create: Api['create'] = async (body = validOrder()) => {
    const { status, json } = await call('POST', '/orders', body);
    if (status !== 201) throw new Error(`create failed: ${status} ${JSON.stringify(json)}`);
    return json;
  };
  const setStatus: Api['setStatus'] = async (id, ...statuses) => {
    for (const s of statuses) {
      const { status, json } = await call('PATCH', `/orders/${id}/status`, { status: s });
      if (status !== 200)
        throw new Error(`transition to ${s} failed: ${status} ${JSON.stringify(json)}`);
    }
  };
  return { clock, call, create, setStatus };
}

const test = base.extend<{ api: Api }>({
  api: async ({}, use) => use(makeApi()),
});

const errorOf = (json: Json) =>
  (json.error ?? {}) as { code?: string; message?: string; details?: unknown };
const detailPaths = (json: Json) =>
  ((errorOf(json).details as { path: string }[] | undefined) ?? []).map((d) => d.path);
const hasPath = (json: Json, path: string) =>
  detailPaths(json).some((p) => p === path || p.startsWith(`${path}.`));

describe('GET /health', () => {
  test('returns ok', async ({ api }) => {
    const { status, json } = await api.call('GET', '/health');
    expect(status).toBe(200);
    expect(json).toEqual({ status: 'ok' });
  });
});

describe('POST /orders', () => {
  test('creates a pending order with totals, timestamps, history and Location', async ({ api }) => {
    const { status, json, res } = await api.call('POST', '/orders', validOrder());
    expect(status).toBe(201);
    expect(res.headers.get('location')).toBe('/orders/ord_1');
    expect(json).toEqual({
      id: 'ord_1',
      customerId: 'cus_42',
      items: [
        { sku: 'MUG-01', quantity: 2, unitPriceCents: 1200 },
        { sku: 'PEN-01', quantity: 3, unitPriceCents: 150 },
      ],
      status: 'pending',
      totalCents: 2850,
      createdAt: '2026-11-18T10:00:00.000Z',
      updatedAt: '2026-11-18T10:00:00.000Z',
      history: [{ status: 'pending', at: '2026-11-18T10:00:00.000Z' }],
    });
  });

  test('stores customerId trimmed', async ({ api }) => {
    expect((await api.create({ ...validOrder(), customerId: '  cus_7 ' })).customerId).toBe(
      'cus_7',
    );
  });

  test('accepts boundary values', async ({ api }) => {
    const items = Array.from({ length: 50 }, (_, i) => ({
      sku: `SKU-${String(i).padStart(3, '0')}`,
      quantity: i === 0 ? 1000 : 1,
      unitPriceCents: 0,
    }));
    expect((await api.create({ customerId: 'c'.repeat(64), items })).totalCents).toBe(0);
    const small = await api.create({
      customerId: 'x',
      items: [{ sku: 'ABC', quantity: 1, unitPriceCents: 1 }],
    });
    expect(small.totalCents).toBe(1);
  });

  test('malformed JSON → 400 INVALID_JSON as JSON', async ({ api }) => {
    const { status, json, res } = await api.call('POST', '/orders', '{"customerId": ');
    expect(status).toBe(400);
    expect(errorOf(json).code).toBe('INVALID_JSON');
    expect(typeof errorOf(json).message).toBe('string');
    expect(res.headers.get('content-type')).toContain('application/json');
  });

  test('a non-object body → 400 VALIDATION_ERROR', async ({ api }) => {
    const { status, json } = await api.call('POST', '/orders', [validOrder()]);
    expect(status).toBe(400);
    expect(errorOf(json).code).toBe('VALIDATION_ERROR');
  });

  const item = (overrides: Json) => ({ sku: 'ABC', quantity: 1, unitPriceCents: 1, ...overrides });
  test.for([
    ['missing customerId', { items: [item({})] }, 'customerId'],
    ['blank customerId', { customerId: '   ', items: [item({})] }, 'customerId'],
    ['customerId too long', { customerId: 'c'.repeat(65), items: [item({})] }, 'customerId'],
    ['customerId not a string', { customerId: 42, items: [item({})] }, 'customerId'],
    ['missing items', { customerId: 'c' }, 'items'],
    ['empty items', { customerId: 'c', items: [] }, 'items'],
    ['items not an array', { customerId: 'c', items: 'MUG-01' }, 'items'],
    [
      'too many items',
      { customerId: 'c', items: Array.from({ length: 51 }, (_, i) => item({ sku: `SKU-${i}` })) },
      'items',
    ],
    ['duplicate sku', { customerId: 'c', items: [item({}), item({ quantity: 2 })] }, 'items'],
    ['lowercase sku', { customerId: 'c', items: [item({ sku: 'mug-01' })] }, 'items.0.sku'],
    ['short sku', { customerId: 'c', items: [item({ sku: 'AB' })] }, 'items.0.sku'],
    ['long sku', { customerId: 'c', items: [item({ sku: 'A'.repeat(21) })] }, 'items.0.sku'],
    ['zero quantity', { customerId: 'c', items: [item({ quantity: 0 })] }, 'items.0.quantity'],
    [
      'quantity over 1000',
      { customerId: 'c', items: [item({ quantity: 1001 })] },
      'items.0.quantity',
    ],
    [
      'fractional quantity',
      { customerId: 'c', items: [item({ quantity: 1.5 })] },
      'items.0.quantity',
    ],
    ['string quantity', { customerId: 'c', items: [item({ quantity: '2' })] }, 'items.0.quantity'],
    [
      'negative price',
      { customerId: 'c', items: [item({ unitPriceCents: -1 })] },
      'items.0.unitPriceCents',
    ],
    [
      'fractional price',
      { customerId: 'c', items: [item({ unitPriceCents: 9.99 })] },
      'items.0.unitPriceCents',
    ],
    [
      'second item invalid',
      { customerId: 'c', items: [item({}), item({ sku: 'X' })] },
      'items.1.sku',
    ],
  ] as const)('%s → 400 with a detail at %s', async ([, body, path], { api }) => {
    const { status, json } = await api.call('POST', '/orders', body);
    expect(status).toBe(400);
    expect(errorOf(json).code).toBe('VALIDATION_ERROR');
    expect(Array.isArray(errorOf(json).details)).toBe(true);
    expect(hasPath(json, path), `details paths: ${JSON.stringify(detailPaths(json))}`).toBe(true);
  });

  test.for([
    ['unknown top-level field', { ...validOrder(), status: 'shipped' }],
    ['client-supplied id', { ...validOrder(), id: 'mine' }],
    ['unknown item field', { customerId: 'c', items: [item({ discount: 5 })] }],
  ] as const)('%s → 400 VALIDATION_ERROR', async ([, body], { api }) => {
    const { status, json } = await api.call('POST', '/orders', body);
    expect(status).toBe(400);
    expect(errorOf(json).code).toBe('VALIDATION_ERROR');
  });

  test('a rejected order is not stored', async ({ api }) => {
    await api.call('POST', '/orders', { customerId: '' });
    expect((await api.call('GET', '/orders')).json).toEqual({ orders: [] });
  });
});

describe('GET /orders/:id', () => {
  test('returns the order', async ({ api }) => {
    const created = await api.create();
    const { status, json } = await api.call('GET', '/orders/ord_1');
    expect(status).toBe(200);
    expect(json).toEqual(created);
  });

  test('unknown id → 404 NOT_FOUND', async ({ api }) => {
    const { status, json } = await api.call('GET', '/orders/nope');
    expect(status).toBe(404);
    expect(errorOf(json).code).toBe('NOT_FOUND');
  });

  test('apps do not share state', async ({ api }) => {
    await api.create();
    const other = makeApi();
    expect((await other.call('GET', '/orders/ord_1')).status).toBe(404);
  });
});

describe('GET /orders', () => {
  test('empty list', async ({ api }) => {
    const { status, json } = await api.call('GET', '/orders');
    expect(status).toBe(200);
    expect(json).toEqual({ orders: [] });
  });

  test('sorted by createdAt, then id', async () => {
    const ids = ['ord_b', 'ord_a', 'ord_c'];
    const custom = makeApi(() => ids.shift() ?? 'x');
    await custom.create(); // ord_b @ t0
    await custom.create(); // ord_a @ t0
    custom.clock.advance(-60);
    await custom.create(); // ord_c @ t0 - 60s
    const { json } = await custom.call('GET', '/orders');
    expect((json.orders as Json[]).map((o) => o.id)).toEqual(['ord_c', 'ord_a', 'ord_b']);
  });

  test('filters by status and customerId, combined with AND', async ({ api }) => {
    await api.create({ ...validOrder(), customerId: 'alice' }); // ord_1
    await api.create({ ...validOrder(), customerId: 'bob' }); // ord_2
    await api.create({ ...validOrder(), customerId: 'alice' }); // ord_3
    await api.setStatus('ord_3', 'processing');
    const ids = async (query: string) =>
      ((await api.call('GET', `/orders${query}`)).json.orders as Json[]).map((o) => o.id);
    expect(await ids('?status=pending')).toEqual(['ord_1', 'ord_2']);
    expect(await ids('?customerId=alice')).toEqual(['ord_1', 'ord_3']);
    expect(await ids('?customerId=alice&status=processing')).toEqual(['ord_3']);
    expect(await ids('?customerId=nobody')).toEqual([]);
    expect(await ids('?customerId=ALICE')).toEqual([]);
  });

  test('unknown status → 400 VALIDATION_ERROR', async ({ api }) => {
    const { status, json } = await api.call('GET', '/orders?status=lost');
    expect(status).toBe(400);
    expect(errorOf(json).code).toBe('VALIDATION_ERROR');
  });
});

describe('PATCH /orders/:id/status', () => {
  test('a valid transition updates status, updatedAt and history', async ({ api }) => {
    await api.create();
    api.clock.advance(30);
    const { status, json } = await api.call('PATCH', '/orders/ord_1/status', {
      status: 'processing',
    });
    expect(status).toBe(200);
    expect(json).toMatchObject({
      status: 'processing',
      createdAt: '2026-11-18T10:00:00.000Z',
      updatedAt: '2026-11-18T10:00:30.000Z',
      history: [
        { status: 'pending', at: '2026-11-18T10:00:00.000Z' },
        { status: 'processing', at: '2026-11-18T10:00:30.000Z' },
      ],
    });
    expect((await api.call('GET', '/orders/ord_1')).json).toEqual(json);
  });

  test('the full happy path to delivered', async ({ api }) => {
    await api.create();
    await api.setStatus('ord_1', 'processing', 'shipped', 'delivered');
    const { json } = await api.call('GET', '/orders/ord_1');
    expect((json.history as Json[]).map((h) => h.status)).toEqual([
      'pending',
      'processing',
      'shipped',
      'delivered',
    ]);
  });

  const allowed: [string[], string][] = [
    [[], 'processing'],
    [[], 'cancelled'],
    [['processing'], 'shipped'],
    [['processing'], 'cancelled'],
    [['processing', 'shipped'], 'delivered'],
  ];
  test.for(allowed)('allowed: after %j → %s', async ([path, to], { api }) => {
    await api.create();
    await api.setStatus('ord_1', ...path);
    expect((await api.call('PATCH', '/orders/ord_1/status', { status: to })).status).toBe(200);
  });

  const forbidden: [string[], string, string][] = [
    [[], 'pending', 'pending'],
    [[], 'pending', 'shipped'],
    [[], 'pending', 'delivered'],
    [['processing'], 'processing', 'pending'],
    [['processing'], 'processing', 'processing'],
    [['processing'], 'processing', 'delivered'],
    [['processing', 'shipped'], 'shipped', 'cancelled'],
    [['processing', 'shipped'], 'shipped', 'processing'],
    [['processing', 'shipped', 'delivered'], 'delivered', 'cancelled'],
    [['cancelled'], 'cancelled', 'pending'],
    [['cancelled'], 'cancelled', 'processing'],
  ];
  test.for(forbidden)('forbidden: after %j (%s) → %s is 409', async ([path, from, to], { api }) => {
    await api.create();
    await api.setStatus('ord_1', ...path);
    const before = (await api.call('GET', '/orders/ord_1')).json;
    const { status, json } = await api.call('PATCH', '/orders/ord_1/status', { status: to });
    expect(status).toBe(409);
    expect(errorOf(json).code).toBe('INVALID_TRANSITION');
    expect(errorOf(json).details).toEqual({ from, to });
    expect((await api.call('GET', '/orders/ord_1')).json).toEqual(before);
  });

  test('invalid body → 400 (checked before 404)', async ({ api }) => {
    for (const body of [{}, { status: 'lost' }, { status: 3 }, { status: 'shipped', extra: 1 }]) {
      const { status, json } = await api.call('PATCH', '/orders/nope/status', body);
      expect(status, JSON.stringify(body)).toBe(400);
      expect(errorOf(json).code).toBe('VALIDATION_ERROR');
    }
  });

  test('malformed JSON → 400 INVALID_JSON', async ({ api }) => {
    await api.create();
    const { status, json } = await api.call('PATCH', '/orders/ord_1/status', '{');
    expect(status).toBe(400);
    expect(errorOf(json).code).toBe('INVALID_JSON');
  });

  test('unknown id → 404 (checked before 409)', async ({ api }) => {
    const { status, json } = await api.call('PATCH', '/orders/nope/status', { status: 'pending' });
    expect(status).toBe(404);
    expect(errorOf(json).code).toBe('NOT_FOUND');
  });
});

describe('PUT /orders/:id/items', () => {
  const newItems = { items: [{ sku: 'CAP-01', quantity: 4, unitPriceCents: 500 }] };

  test('replaces items, recomputes total, bumps updatedAt, keeps history', async ({ api }) => {
    const created = await api.create();
    api.clock.advance(5);
    const { status, json } = await api.call('PUT', '/orders/ord_1/items', newItems);
    expect(status).toBe(200);
    expect(json).toEqual({
      ...created,
      items: newItems.items,
      totalCents: 2000,
      updatedAt: '2026-11-18T10:00:05.000Z',
    });
    expect((await api.call('GET', '/orders/ord_1')).json).toEqual(json);
  });

  test('validates items with the create rules', async ({ api }) => {
    await api.create();
    const { status, json } = await api.call('PUT', '/orders/ord_1/items', {
      items: [{ sku: 'bad', quantity: 1, unitPriceCents: 1 }],
    });
    expect(status).toBe(400);
    expect(hasPath(json, 'items.0.sku')).toBe(true);
    expect((await api.call('PUT', '/orders/ord_1/items', { items: [] })).status).toBe(400);
    expect(
      (await api.call('PUT', '/orders/ord_1/items', { ...newItems, customerId: 'x' })).status,
    ).toBe(400);
  });

  test('400 before 404', async ({ api }) => {
    expect((await api.call('PUT', '/orders/nope/items', { items: [] })).status).toBe(400);
    expect((await api.call('PUT', '/orders/nope/items', newItems)).status).toBe(404);
  });

  test.for([['processing'], ['cancelled'], ['processing', 'shipped']])(
    'locked after %j → 409 ORDER_LOCKED',
    async (path, { api }) => {
      await api.create();
      await api.setStatus('ord_1', ...path);
      const { status, json } = await api.call('PUT', '/orders/ord_1/items', newItems);
      expect(status).toBe(409);
      expect(errorOf(json).code).toBe('ORDER_LOCKED');
    },
  );
});

describe('DELETE /orders/:id', () => {
  test('deletes a pending order with 204 and an empty body', async ({ api }) => {
    await api.create();
    const { status, text } = await api.call('DELETE', '/orders/ord_1');
    expect(status).toBe(204);
    expect(text).toBe('');
    expect((await api.call('GET', '/orders/ord_1')).status).toBe(404);
    expect((await api.call('GET', '/orders')).json).toEqual({ orders: [] });
  });

  test('deletes a cancelled order', async ({ api }) => {
    await api.create();
    await api.setStatus('ord_1', 'cancelled');
    expect((await api.call('DELETE', '/orders/ord_1')).status).toBe(204);
  });

  test.for([['processing'], ['processing', 'shipped'], ['processing', 'shipped', 'delivered']])(
    'locked after %j → 409 ORDER_LOCKED and kept',
    async (path, { api }) => {
      await api.create();
      await api.setStatus('ord_1', ...path);
      const { status, json } = await api.call('DELETE', '/orders/ord_1');
      expect(status).toBe(409);
      expect(errorOf(json).code).toBe('ORDER_LOCKED');
      expect((await api.call('GET', '/orders/ord_1')).status).toBe(200);
    },
  );

  test('unknown id → 404', async ({ api }) => {
    expect((await api.call('DELETE', '/orders/nope')).status).toBe(404);
  });
});

describe('errors', () => {
  test('unknown route → 404 NOT_FOUND as JSON', async ({ api }) => {
    const { status, json, res } = await api.call('GET', '/nope');
    expect(status).toBe(404);
    expect(errorOf(json).code).toBe('NOT_FOUND');
    expect(res.headers.get('content-type')).toContain('application/json');
  });

  test('unexpected failures → 500 INTERNAL without leaking the cause', async () => {
    const api = makeApi(() => {
      throw new Error('db password is hunter2');
    });
    const { status, json, text } = await api.call('POST', '/orders', validOrder());
    expect(status).toBe(500);
    expect(json).toEqual({ error: { code: 'INTERNAL', message: 'Internal error' } });
    expect(text).not.toContain('hunter2');
  });
});
