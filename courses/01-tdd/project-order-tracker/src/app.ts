// The contract (createApp and AppDeps) is fixed: the acceptance suite drives your API through
// createApp(deps).request(...). Everything behind it (domain, storage, validation, file layout) is
// your design.
import type { Hono } from 'hono';

export interface AppDeps {
  /** Default: () => new Date() */
  clock?: () => Date;
  /** Default: () => crypto.randomUUID() */
  idGenerator?: () => string;
}

export function createApp(_deps: AppDeps = {}): Hono {
  throw new Error('Not implemented');
}
