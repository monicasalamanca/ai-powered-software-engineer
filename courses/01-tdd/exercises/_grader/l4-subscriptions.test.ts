import { test as base, describe, expect, type Mock, vi } from 'vitest';
import {
  type ChargeResult,
  type Clock,
  type Notifier,
  PaymentDeclinedError,
  type PaymentGateway,
  priceFor,
  SubscriptionNotFoundError,
  SubscriptionService,
} from '../src/l4-subscriptions/index';

class FakeClock implements Clock {
  #now: Date;
  constructor(iso: string) {
    this.#now = new Date(iso);
  }
  now(): Date {
    return new Date(this.#now);
  }
  set(iso: string): void {
    this.#now = new Date(iso);
  }
}

const approved = (): Promise<ChargeResult> => Promise.resolve({ ok: true, chargeId: 'ch_1' });
const declined = (): Promise<ChargeResult> =>
  Promise.resolve({ ok: false, reason: 'card_declined' });

interface Fixtures {
  clock: FakeClock;
  charge: Mock<PaymentGateway['charge']>;
  send: Mock<Notifier['send']>;
  service: SubscriptionService;
}

const test = base.extend<Fixtures>({
  clock: async ({}, use) => use(new FakeClock('2026-01-31T09:30:00.000Z')),
  // Mock values are functions, so `use` needs an explicit type (Vitest can't infer it).
  charge: async ({}, use: (value: Fixtures['charge']) => Promise<void>) =>
    use(vi.fn<PaymentGateway['charge']>(approved)),
  send: async ({}, use: (value: Fixtures['send']) => Promise<void>) =>
    use(vi.fn<Notifier['send']>(() => Promise.resolve())),
  service: async ({ clock, charge, send }, use) => {
    let n = 0;
    await use(
      new SubscriptionService({
        clock,
        gateway: { charge },
        notifier: { send },
        idGenerator: () => `sub_${++n}`,
      }),
    );
  },
});

describe('priceFor', () => {
  test.each([
    ['free', 1, 'monthly', 0],
    ['free', 1, 'annual', 0],
    ['pro', 1, 'monthly', 1200],
    ['pro', 1, 'annual', 11520],
    ['team', 3, 'monthly', 3000],
    ['team', 7, 'monthly', 7000],
    ['team', 3, 'annual', 28800],
    ['team', 7, 'annual', 67200],
  ] as const)('%s × %i (%s) = %i', (plan, seats, billing, expected) => {
    expect(priceFor(plan, seats, billing)).toBe(expected);
  });

  test.each([
    ['free', 0],
    ['free', 2],
    ['pro', 0],
    ['pro', 2],
    ['team', 2],
    ['team', 0],
    ['team', 3.5],
    ['team', -3],
  ] as const)('%s with %s seats throws RangeError', (plan, seats) => {
    expect(() => priceFor(plan, seats, 'monthly')).toThrow(RangeError);
  });
});

describe('subscribe', () => {
  test('charges the first period with key <id>:1', async ({ service, charge }) => {
    await service.subscribe('cus_1', 'team', 3, 'monthly');
    expect(charge).toHaveBeenCalledOnce();
    expect(charge).toHaveBeenCalledWith('cus_1', 3000, 'sub_1:1');
  });

  test('stores and returns an active subscription', async ({ service }) => {
    const sub = await service.subscribe('cus_1', 'pro', 1, 'monthly');
    const expected = {
      id: 'sub_1',
      customerId: 'cus_1',
      plan: 'pro',
      seats: 1,
      billing: 'monthly',
      status: 'active',
      startedAt: new Date('2026-01-31T09:30:00.000Z'),
      currentPeriodEnd: new Date('2026-02-28T09:30:00.000Z'),
      period: 1,
      failedAttempts: 0,
    };
    expect(sub).toEqual(expected);
    expect(service.get('sub_1')).toEqual(expected);
  });

  test('annual billing ends the first period a year later', async ({ service }) => {
    const sub = await service.subscribe('cus_1', 'pro', 1, 'annual');
    expect(sub.currentPeriodEnd).toEqual(new Date('2027-01-31T09:30:00.000Z'));
  });

  test('clamps to Feb 29 in a leap year', async ({ service, clock }) => {
    clock.set('2028-01-31T00:00:00.000Z');
    const sub = await service.subscribe('cus_1', 'pro', 1, 'monthly');
    expect(sub.currentPeriodEnd).toEqual(new Date('2028-02-29T00:00:00.000Z'));
  });

  test('sends a welcome notification', async ({ service, send }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    expect(send).toHaveBeenCalledWith('cus_1', 'welcome', { subscriptionId: 'sub_1', plan: 'pro' });
  });

  test('free plans are not charged', async ({ service, charge }) => {
    const sub = await service.subscribe('cus_1', 'free', 1, 'monthly');
    expect(charge).not.toHaveBeenCalled();
    expect(sub.status).toBe('active');
  });

  test('invalid seats reject with RangeError without charging', async ({
    service,
    charge,
    send,
  }) => {
    await expect(service.subscribe('cus_1', 'team', 2, 'monthly')).rejects.toThrow(RangeError);
    expect(charge).not.toHaveBeenCalled();
    expect(send).not.toHaveBeenCalled();
  });

  test('a declined payment rejects and stores nothing', async ({ service, charge, send }) => {
    charge.mockImplementation(declined);
    const error = await service.subscribe('cus_1', 'pro', 1, 'monthly').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(PaymentDeclinedError);
    expect(error).toMatchObject({ reason: 'card_declined' });
    expect(service.get('sub_1')).toBeUndefined();
    expect(send).not.toHaveBeenCalled();
  });

  test('a gateway error propagates and stores nothing', async ({ service, charge, send }) => {
    charge.mockRejectedValue(new Error('network down'));
    await expect(service.subscribe('cus_1', 'pro', 1, 'monthly')).rejects.toThrow('network down');
    expect(service.get('sub_1')).toBeUndefined();
    expect(send).not.toHaveBeenCalled();
  });

  test('a failing notifier does not fail the subscription', async ({ service, send }) => {
    send.mockRejectedValue(new Error('smtp down'));
    const sub = await service.subscribe('cus_1', 'pro', 1, 'monthly');
    expect(sub.status).toBe('active');
    expect(service.get('sub_1')?.status).toBe('active');
  });
});

describe('get', () => {
  test('returns undefined for an unknown id', ({ service }) => {
    expect(service.get('nope')).toBeUndefined();
  });

  test('returns copies, including dates', async ({ service }) => {
    const created = await service.subscribe('cus_1', 'pro', 1, 'monthly');
    created.status = 'cancelled';
    created.currentPeriodEnd.setUTCFullYear(1999);
    const got = service.get('sub_1');
    if (!got) throw new Error('missing');
    got.seats = 99;
    got.startedAt.setUTCFullYear(1999);
    expect(service.get('sub_1')).toMatchObject({
      status: 'active',
      seats: 1,
      startedAt: new Date('2026-01-31T09:30:00.000Z'),
      currentPeriodEnd: new Date('2026-02-28T09:30:00.000Z'),
    });
  });
});

describe('renewDue', () => {
  test('does nothing before the period ends', async ({ service, charge, clock }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    charge.mockClear();
    clock.set('2026-02-28T09:29:59.999Z');
    expect(await service.renewDue()).toEqual({ renewed: [], failed: [] });
    expect(charge).not.toHaveBeenCalled();
  });

  test('renews exactly at the period end with key <id>:2', async ({ service, charge, clock }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    clock.set('2026-02-28T09:30:00.000Z');
    expect(await service.renewDue()).toEqual({ renewed: ['sub_1'], failed: [] });
    expect(charge).toHaveBeenLastCalledWith('cus_1', 1200, 'sub_1:2');
    expect(service.get('sub_1')).toMatchObject({
      period: 2,
      status: 'active',
      failedAttempts: 0,
      currentPeriodEnd: new Date('2026-03-31T09:30:00.000Z'),
    });
  });

  test('period ends are anchored to startedAt (no clamp drift)', async ({ service, clock }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    const ends: string[] = [];
    for (const now of ['2026-02-28', '2026-03-31', '2026-04-30']) {
      clock.set(`${now}T09:30:00.000Z`);
      await service.renewDue();
      ends.push(service.get('sub_1')?.currentPeriodEnd.toISOString() ?? '');
    }
    expect(ends).toEqual([
      '2026-03-31T09:30:00.000Z',
      '2026-04-30T09:30:00.000Z',
      '2026-05-31T09:30:00.000Z',
    ]);
  });

  test('advances at most one period per call', async ({ service, clock }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    clock.set('2026-06-15T00:00:00.000Z');
    await service.renewDue();
    expect(service.get('sub_1')?.period).toBe(2);
    await service.renewDue();
    expect(service.get('sub_1')?.period).toBe(3);
  });

  test('sends renewed with the new period', async ({ service, send, clock }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    clock.set('2026-03-01T00:00:00.000Z');
    await service.renewDue();
    expect(send).toHaveBeenLastCalledWith('cus_1', 'renewed', {
      subscriptionId: 'sub_1',
      period: 2,
    });
  });

  test('renews annual subscriptions after 12 months', async ({ service, charge, clock }) => {
    await service.subscribe('cus_1', 'team', 3, 'annual');
    clock.set('2027-01-31T09:30:00.000Z');
    await service.renewDue();
    expect(charge).toHaveBeenLastCalledWith('cus_1', 28800, 'sub_1:2');
    expect(service.get('sub_1')?.currentPeriodEnd).toEqual(new Date('2028-01-31T09:30:00.000Z'));
  });

  test('free plans renew without a charge', async ({ service, charge, clock }) => {
    await service.subscribe('cus_1', 'free', 1, 'monthly');
    clock.set('2026-03-01T00:00:00.000Z');
    expect(await service.renewDue()).toEqual({ renewed: ['sub_1'], failed: [] });
    expect(charge).not.toHaveBeenCalled();
    expect(service.get('sub_1')?.period).toBe(2);
  });

  test('a decline marks past_due and notifies with the attempt', async ({
    service,
    charge,
    send,
    clock,
  }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    charge.mockImplementation(declined);
    clock.set('2026-03-01T00:00:00.000Z');
    expect(await service.renewDue()).toEqual({ renewed: [], failed: ['sub_1'] });
    expect(service.get('sub_1')).toMatchObject({
      status: 'past_due',
      failedAttempts: 1,
      period: 1,
      currentPeriodEnd: new Date('2026-02-28T09:30:00.000Z'),
    });
    expect(send).toHaveBeenLastCalledWith('cus_1', 'payment_failed', {
      subscriptionId: 'sub_1',
      attempt: 1,
    });
  });

  test('retries reuse the same idempotency key', async ({ service, charge, clock }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    charge.mockImplementation(declined);
    clock.set('2026-03-01T00:00:00.000Z');
    await service.renewDue();
    await service.renewDue();
    const keys = charge.mock.calls.slice(1).map((call) => call[2]);
    expect(keys).toEqual(['sub_1:2', 'sub_1:2']);
  });

  test('a past_due subscription recovers on a successful retry', async ({
    service,
    charge,
    clock,
  }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    clock.set('2026-03-01T00:00:00.000Z');
    charge.mockImplementationOnce(declined);
    await service.renewDue();
    await service.renewDue();
    expect(service.get('sub_1')).toMatchObject({ status: 'active', failedAttempts: 0, period: 2 });
  });

  test('the third consecutive failure cancels', async ({ service, charge, send, clock }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    charge.mockImplementation(declined);
    clock.set('2026-03-01T00:00:00.000Z');
    await service.renewDue();
    await service.renewDue();
    expect(service.get('sub_1')?.status).toBe('past_due');
    expect(await service.renewDue()).toEqual({ renewed: [], failed: ['sub_1'] });
    expect(service.get('sub_1')).toMatchObject({ status: 'cancelled', failedAttempts: 3 });
    expect(send).toHaveBeenLastCalledWith('cus_1', 'cancelled', {
      subscriptionId: 'sub_1',
      reason: 'payment_failed',
    });
    expect(send).not.toHaveBeenCalledWith(
      'cus_1',
      'payment_failed',
      expect.objectContaining({ attempt: 3 }),
    );
    const calls = charge.mock.calls.length;
    await service.renewDue();
    expect(charge.mock.calls.length).toBe(calls);
  });

  test('a throwing gateway counts as a failure and never rejects', async ({
    service,
    charge,
    clock,
  }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    charge.mockRejectedValue(new Error('timeout'));
    clock.set('2026-03-01T00:00:00.000Z');
    await expect(service.renewDue()).resolves.toEqual({ renewed: [], failed: ['sub_1'] });
    expect(service.get('sub_1')).toMatchObject({ status: 'past_due', failedAttempts: 1 });
  });

  test('one failure does not stop others; ids in creation order', async ({
    service,
    charge,
    clock,
  }) => {
    await service.subscribe('cus_a', 'pro', 1, 'monthly');
    await service.subscribe('cus_b', 'pro', 1, 'monthly');
    await service.subscribe('cus_c', 'pro', 1, 'monthly');
    charge.mockImplementation((customerId) =>
      customerId === 'cus_b' ? Promise.reject(new Error('boom')) : approved(),
    );
    clock.set('2026-03-01T00:00:00.000Z');
    expect(await service.renewDue()).toEqual({ renewed: ['sub_1', 'sub_3'], failed: ['sub_2'] });
  });

  test('a failing notifier does not affect renewal', async ({ service, send, clock }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    send.mockRejectedValue(new Error('smtp down'));
    clock.set('2026-03-01T00:00:00.000Z');
    expect(await service.renewDue()).toEqual({ renewed: ['sub_1'], failed: [] });
    expect(service.get('sub_1')?.period).toBe(2);
  });

  test('cancelled subscriptions are never renewed', async ({ service, charge, clock }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    await service.cancel('sub_1');
    charge.mockClear();
    clock.set('2026-03-01T00:00:00.000Z');
    expect(await service.renewDue()).toEqual({ renewed: [], failed: [] });
    expect(charge).not.toHaveBeenCalled();
  });
});

describe('cancel', () => {
  test('unknown id rejects with SubscriptionNotFoundError', async ({ service }) => {
    const error = await service.cancel('nope').catch((e: unknown) => e);
    expect(error).toBeInstanceOf(SubscriptionNotFoundError);
    expect(error).toMatchObject({ id: 'nope' });
  });

  test('cancels, notifies and resolves the subscription', async ({ service, send }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    const sub = await service.cancel('sub_1');
    expect(sub.status).toBe('cancelled');
    expect(service.get('sub_1')?.status).toBe('cancelled');
    expect(send).toHaveBeenLastCalledWith('cus_1', 'cancelled', {
      subscriptionId: 'sub_1',
      reason: 'customer_request',
    });
  });

  test('cancelling twice notifies once', async ({ service, send }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    await service.cancel('sub_1');
    const again = await service.cancel('sub_1');
    expect(again.status).toBe('cancelled');
    expect(send.mock.calls.filter((call) => call[1] === 'cancelled')).toHaveLength(1);
  });

  test('a failing notifier does not fail cancellation', async ({ service, send }) => {
    await service.subscribe('cus_1', 'pro', 1, 'monthly');
    send.mockRejectedValue(new Error('smtp down'));
    await expect(service.cancel('sub_1')).resolves.toMatchObject({ status: 'cancelled' });
  });
});
