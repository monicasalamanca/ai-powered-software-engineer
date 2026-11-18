import { defineConfig } from 'vitest/config';

// YOUR tests: anything under src/ ending in .test.ts.
// Contract tests (*.contract.test.ts) hit real networks, so they run separately.
export default defineConfig({
  test: {
    include: ['src/**/*.test.ts'],
    exclude: ['src/**/*.contract.test.ts', 'node_modules/**'],
    passWithNoTests: true,
    coverage: { provider: 'v8', include: ['src/**/*.ts'], exclude: ['src/**/*.test.ts'] },
  },
});
