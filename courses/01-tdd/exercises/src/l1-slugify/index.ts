// The contract (exported names and signatures) is fixed: the acceptance suite imports these.
// Everything else (the implementation and every test) is yours to write, test-first.

export interface SlugifyOptions {
  /** Joins words. Default `'-'`. */
  separator?: string;
  /** Maximum length of the result. Integer ≥ 1. Default: unlimited. */
  maxLength?: number;
}

export function slugify(_input: string, _options: SlugifyOptions = {}): string {
  throw new Error('Not implemented');
}
