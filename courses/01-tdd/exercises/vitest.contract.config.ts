import { defineConfig } from 'vitest/config';

// Contract tests talk to the real third-party API. Run on demand, never in CI.
export default defineConfig({
  test: { include: ['src/**/*.contract.test.ts'], testTimeout: 15_000 },
});
