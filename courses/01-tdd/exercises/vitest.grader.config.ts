import { defineConfig } from 'vitest/config';

// Hidden acceptance suites. Honour system: don't read _grader/ before you submit.
export default defineConfig({
  test: { include: ['_grader/**/*.test.ts'] },
});
