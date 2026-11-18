import { delay, HttpResponse, http } from 'msw';
import { setupServer } from 'msw/node';
import { afterAll, afterEach, beforeAll, beforeEach, describe, expect, test } from 'vitest';
import {
  CurrencyApiError,
  CurrencyClient,
  UnsupportedCurrencyError,
} from '../src/l5-currency-client/index';

const BASE = 'https://fx.test/v1';
const RATES: Record<string, Record<string, number>> = {
  USD: { EUR: 0.9, GBP: 0.8, JPY: 150.25 },
  EUR: { USD: 1.1 },
};

let requests: URL[] = [];
const latest = http.get(`${BASE}/latest`, ({ request }) => {
  const url = new URL(request.url);
  requests.push(url);
  const base = url.searchParams.get('base') ?? '';
  const symbol = url.searchParams.get('symbols') ?? '';
  const rate = RATES[base]?.[symbol];
  if (rate === undefined) return HttpResponse.json({ message: 'not found' }, { status: 404 });
  return HttpResponse.json({ amount: 1, base, date: '2026-11-18', rates: { [symbol]: rate } });
});

const server = setupServer(latest);
beforeAll(() => server.listen({ onUnhandledFrame: 'error' }));
beforeEach(() => {
  requests = [];
});
afterEach(() => server.resetHandlers());
afterAll(() => server.close());

const status = (code: number) =>
  http.get(`${BASE}/latest`, ({ request }) => {
    requests.push(new URL(request.url));
    return HttpResponse.json({ message: 'nope' }, { status: code });
  });

function makeClient(
  overrides: { now?: () => number; timeoutMs?: number; cacheTtlMs?: number } = {},
) {
  return new CurrencyClient({ baseUrl: BASE, timeoutMs: 200, ...overrides });
}

describe('getRate: happy path', () => {
  test('requests /latest with base and symbols and returns the rate', async () => {
    expect(await makeClient().getRate('USD', 'EUR')).toBe(0.9);
    expect(requests).toHaveLength(1);
    expect(requests[0]?.pathname).toBe('/v1/latest');
    expect(requests[0]?.searchParams.get('base')).toBe('USD');
    expect(requests[0]?.searchParams.get('symbols')).toBe('EUR');
  });

  test('codes are case-insensitive, trimmed and sent upper-case', async () => {
    expect(await makeClient().getRate(' usd ', 'gbp')).toBe(0.8);
    expect(requests[0]?.searchParams.get('base')).toBe('USD');
    expect(requests[0]?.searchParams.get('symbols')).toBe('GBP');
  });

  test('same currency resolves 1 without a request', async () => {
    expect(await makeClient().getRate('usd', 'USD')).toBe(1);
    expect(requests).toHaveLength(0);
  });

  test('uses the Frankfurter v1 base URL by default', async () => {
    let seen = '';
    server.use(
      http.get('https://api.frankfurter.dev/v1/latest', ({ request }) => {
        seen = request.url;
        return HttpResponse.json({ amount: 1, base: 'USD', date: 'x', rates: { EUR: 0.5 } });
      }),
    );
    expect(await new CurrencyClient().getRate('USD', 'EUR')).toBe(0.5);
    expect(seen).toContain('base=USD');
  });
});

describe('getRate: validation', () => {
  test.each(['US', 'USDX', '', 'U$D', '123'])('%j is rejected before any request', async (code) => {
    const error = await makeClient()
      .getRate(code, 'EUR')
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(UnsupportedCurrencyError);
    expect(error).toMatchObject({ currency: code });
    const error2 = await makeClient()
      .getRate('USD', code)
      .catch((e: unknown) => e);
    expect(error2).toBeInstanceOf(UnsupportedCurrencyError);
    expect(requests).toHaveLength(0);
  });
});

describe('getRate: errors and retries', () => {
  test('404 → UnsupportedCurrencyError for the upper-cased base, no retry', async () => {
    const error = await makeClient()
      .getRate('xxx', 'EUR')
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(UnsupportedCurrencyError);
    expect(error).toMatchObject({ currency: 'XXX' });
    expect(requests).toHaveLength(1);
  });

  test('422 is also treated as unsupported, no retry', async () => {
    server.use(status(422));
    await expect(makeClient().getRate('USD', 'EUR')).rejects.toBeInstanceOf(
      UnsupportedCurrencyError,
    );
    expect(requests).toHaveLength(1);
  });

  test('a single 5xx is retried and succeeds', async () => {
    server.use(
      http.get(
        `${BASE}/latest`,
        ({ request }) => {
          requests.push(new URL(request.url));
          return new HttpResponse(null, { status: 503 });
        },
        { once: true },
      ),
    );
    expect(await makeClient().getRate('USD', 'EUR')).toBe(0.9);
    expect(requests).toHaveLength(2);
  });

  test('two 5xx → CurrencyApiError with the status in the cause', async () => {
    server.use(status(502));
    const error = await makeClient()
      .getRate('USD', 'EUR')
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CurrencyApiError);
    expect((error as Error).cause).toBeInstanceOf(Error);
    expect(((error as Error).cause as Error).message).toContain('502');
    expect(requests).toHaveLength(2);
  });

  test('network errors are retried, then wrapped', async () => {
    let calls = 0;
    server.use(
      http.get(`${BASE}/latest`, () => {
        calls++;
        return HttpResponse.error();
      }),
    );
    const error = await makeClient()
      .getRate('USD', 'EUR')
      .catch((e: unknown) => e);
    expect(error).toBeInstanceOf(CurrencyApiError);
    expect((error as Error).cause).toBeDefined();
    expect(calls).toBe(2);
  });

  test('a network error then success resolves', async () => {
    server.use(http.get(`${BASE}/latest`, () => HttpResponse.error(), { once: true }));
    expect(await makeClient().getRate('USD', 'JPY')).toBe(150.25);
  });

  test('a slow attempt times out and is retried', async () => {
    server.use(
      http.get(
        `${BASE}/latest`,
        async () => {
          await delay(500);
          return HttpResponse.json({ amount: 1, base: 'USD', date: 'x', rates: { EUR: 0.1 } });
        },
        { once: true },
      ),
    );
    const started = Date.now();
    expect(await makeClient({ timeoutMs: 50 }).getRate('USD', 'EUR')).toBe(0.9);
    expect(Date.now() - started).toBeLessThan(450);
  });

  test('two timeouts → CurrencyApiError', async () => {
    server.use(
      http.get(`${BASE}/latest`, async () => {
        await delay(500);
        return HttpResponse.json({ amount: 1, base: 'USD', date: 'x', rates: { EUR: 0.1 } });
      }),
    );
    await expect(makeClient({ timeoutMs: 50 }).getRate('USD', 'EUR')).rejects.toBeInstanceOf(
      CurrencyApiError,
    );
  });

  test.each([
    ['missing rates', { amount: 1, base: 'USD' }],
    ['missing symbol', { amount: 1, base: 'USD', rates: { GBP: 0.8 } }],
    ['string rate', { amount: 1, base: 'USD', rates: { EUR: '0.9' } }],
    ['zero rate', { amount: 1, base: 'USD', rates: { EUR: 0 } }],
    ['negative rate', { amount: 1, base: 'USD', rates: { EUR: -1 } }],
    ['null body', null],
  ])('malformed 200 (%s) → CurrencyApiError, no retry', async (_label, body) => {
    server.use(
      http.get(`${BASE}/latest`, ({ request }) => {
        requests.push(new URL(request.url));
        return HttpResponse.json(body);
      }),
    );
    await expect(makeClient().getRate('USD', 'EUR')).rejects.toBeInstanceOf(CurrencyApiError);
    expect(requests).toHaveLength(1);
  });

  test('non-JSON 200 → CurrencyApiError', async () => {
    server.use(http.get(`${BASE}/latest`, () => HttpResponse.text('<html>oops</html>')));
    await expect(makeClient().getRate('USD', 'EUR')).rejects.toBeInstanceOf(CurrencyApiError);
  });
});

describe('getRate: caching', () => {
  test('a rate is reused within the TTL', async () => {
    let now = 1_000;
    const client = makeClient({ now: () => now, cacheTtlMs: 1_000 });
    await client.getRate('USD', 'EUR');
    now = 1_999;
    await client.getRate('usd', 'eur');
    expect(requests).toHaveLength(1);
  });

  test('a rate is refetched at exactly the TTL', async () => {
    let now = 1_000;
    const client = makeClient({ now: () => now, cacheTtlMs: 1_000 });
    await client.getRate('USD', 'EUR');
    now = 2_000;
    await client.getRate('USD', 'EUR');
    expect(requests).toHaveLength(2);
  });

  test('default TTL is 60 seconds', async () => {
    let now = 0;
    const client = makeClient({ now: () => now });
    await client.getRate('USD', 'EUR');
    now = 59_999;
    await client.getRate('USD', 'EUR');
    expect(requests).toHaveLength(1);
    now = 60_000;
    await client.getRate('USD', 'EUR');
    expect(requests).toHaveLength(2);
  });

  test('pairs are cached independently and by direction', async () => {
    const client = makeClient({ now: () => 0 });
    expect(await client.getRate('USD', 'EUR')).toBe(0.9);
    expect(await client.getRate('EUR', 'USD')).toBe(1.1);
    expect(await client.getRate('USD', 'GBP')).toBe(0.8);
    expect(requests).toHaveLength(3);
  });

  test('failures are not cached', async () => {
    const client = makeClient({ now: () => 0 });
    server.use(status(500));
    await expect(client.getRate('USD', 'EUR')).rejects.toBeInstanceOf(CurrencyApiError);
    server.resetHandlers();
    expect(await client.getRate('USD', 'EUR')).toBe(0.9);
  });
});

describe('convert', () => {
  test('multiplies and rounds to whole cents', async () => {
    expect(await makeClient().convert(1000, 'USD', 'EUR')).toBe(900);
    expect(await makeClient().convert(333, 'USD', 'JPY')).toBe(50033); // 50033.25
  });

  test('rounds halves up', async () => {
    expect(await makeClient().convert(5, 'USD', 'EUR')).toBe(5); // 4.5 → 5
    expect(await makeClient().convert(25, 'USD', 'GBP')).toBe(20);
    expect(await makeClient().convert(2, 'USD', 'JPY')).toBe(301); // 300.5 → 301
  });

  test('zero converts to zero', async () => {
    expect(await makeClient().convert(0, 'USD', 'EUR')).toBe(0);
  });

  test('same currency returns the amount without a request', async () => {
    expect(await makeClient().convert(1234, 'EUR', 'eur')).toBe(1234);
    expect(requests).toHaveLength(0);
  });

  test.each([-1, 1.5, Number.NaN])('amount %s → RangeError before any request', async (amount) => {
    await expect(makeClient().convert(amount, 'USD', 'EUR')).rejects.toBeInstanceOf(RangeError);
    expect(requests).toHaveLength(0);
  });

  test('propagates client errors', async () => {
    await expect(makeClient().convert(100, 'XXX', 'EUR')).rejects.toBeInstanceOf(
      UnsupportedCurrencyError,
    );
  });
});
