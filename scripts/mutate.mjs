#!/usr/bin/env node
// Usage (from a course package):  pnpm mutate <exercise-folder>
//   e.g.  pnpm mutate l3-inventory      → mutates src/l3-inventory/**
//         pnpm mutate                   → mutates all of src/** (projects)
// Mutates only YOUR implementation code and scores YOUR tests (src/**/*.test.ts).
// Test helpers are not mutated: name them test-helpers*.ts or put them in __tests__/.
import { spawnSync } from 'node:child_process';
import { existsSync } from 'node:fs';

const target = process.argv[2];
const root = target ? `src/${target}` : 'src';
if (target && !existsSync(root)) {
  console.error(`No such exercise folder: ${root}`);
  process.exit(1);
}
const mutate = [
  `${root}/**/*.ts`,
  `!${root}/**/*.test.ts`,
  `!${root}/**/test-helpers*.ts`,
  `!${root}/**/__tests__/**`,
  `!${root}/server.ts`, // composition root: wiring only, exercised by running the app
].join(',');
const result = spawnSync('pnpm', ['exec', 'stryker', 'run', '--mutate', mutate], {
  stdio: 'inherit',
  shell: process.platform === 'win32',
});
process.exit(result.status ?? 1);
