// The contract (exported names, signatures and error classes) is fixed: the acceptance suite imports
// these. Implement test-first, with MSW for HTTP. Keep these exports.

export interface CurrencyClientOptions {
  /** Default: 'https://api.frankfurter.dev/v1' */
  baseUrl?: string;
  /** Per-attempt timeout. Default: 5000 */
  timeoutMs?: number;
  /** How long a fetched rate stays fresh. Default: 60000 */
  cacheTtlMs?: number;
  /** Milliseconds since the epoch. Default: Date.now */
  now?: () => number;
}

export class UnsupportedCurrencyError extends Error {
  constructor(readonly currency: string) {
    super(`Unsupported currency: ${currency}`);
    this.name = 'UnsupportedCurrencyError';
  }
}

export class CurrencyApiError extends Error {
  constructor(message: string, options?: { cause?: unknown }) {
    super(message, options);
    this.name = 'CurrencyApiError';
  }
}

export class CurrencyClient {
  constructor(_options: CurrencyClientOptions = {}) {}

  getRate(_from: string, _to: string): Promise<number> {
    throw new Error('Not implemented');
  }

  convert(_amountCents: number, _from: string, _to: string): Promise<number> {
    throw new Error('Not implemented');
  }
}
