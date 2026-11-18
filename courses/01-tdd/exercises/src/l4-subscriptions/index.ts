// The contract (exported names, types, signatures and error classes) is fixed: the acceptance suite
// imports these. Implement test-first. Split into more files if you like; keep these exports.

export type Plan = 'free' | 'pro' | 'team';
export type Billing = 'monthly' | 'annual';
export type SubscriptionStatus = 'active' | 'past_due' | 'cancelled';
export type Template = 'welcome' | 'renewed' | 'payment_failed' | 'cancelled';

export interface Clock {
  now(): Date;
}

export type ChargeResult = { ok: true; chargeId: string } | { ok: false; reason: string };

export interface PaymentGateway {
  charge(customerId: string, amountCents: number, idempotencyKey: string): Promise<ChargeResult>;
}

export interface Notifier {
  send(customerId: string, template: Template, data: Record<string, unknown>): Promise<void>;
}

export interface Subscription {
  id: string;
  customerId: string;
  plan: Plan;
  seats: number;
  billing: Billing;
  status: SubscriptionStatus;
  /** When the subscription was created. Every period end is computed from this. */
  startedAt: Date;
  currentPeriodEnd: Date;
  /** 1 for the first paid period; +1 per successful renewal. */
  period: number;
  /** Consecutive failed renewal attempts in the current period. */
  failedAttempts: number;
}

export interface SubscriptionDeps {
  clock: Clock;
  gateway: PaymentGateway;
  notifier: Notifier;
  idGenerator: () => string;
}

export class PaymentDeclinedError extends Error {
  constructor(readonly reason: string) {
    super(`Payment declined: ${reason}`);
    this.name = 'PaymentDeclinedError';
  }
}

export class SubscriptionNotFoundError extends Error {
  constructor(readonly id: string) {
    super(`Subscription ${id} not found`);
    this.name = 'SubscriptionNotFoundError';
  }
}

export function priceFor(_plan: Plan, _seats: number, _billing: Billing): number {
  throw new Error('Not implemented');
}

export class SubscriptionService {
  constructor(private readonly deps: SubscriptionDeps) {}

  subscribe(
    _customerId: string,
    _plan: Plan,
    _seats: number,
    _billing: Billing,
  ): Promise<Subscription> {
    throw new Error('Not implemented');
  }
  get(_id: string): Subscription | undefined {
    throw new Error('Not implemented');
  }
  renewDue(): Promise<{ renewed: string[]; failed: string[] }> {
    throw new Error('Not implemented');
  }
  cancel(_id: string): Promise<Subscription> {
    throw new Error('Not implemented');
  }
}
