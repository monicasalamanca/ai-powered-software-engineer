#!/usr/bin/env node
// CI helper: for every exercise or project touched in this PR, run the hidden
// acceptance suite (`verify`) and, where it applies, mutation testing (`mutate`).
// Usage: node scripts/check-changed.mjs [baseRef]   (default: origin/main)
import { execSync, spawnSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';

const base = process.argv[2] ?? 'origin/main';
const changed = execSync(`git diff --name-only ${base}...HEAD`, { encoding: 'utf8' })
  .split('\n')
  .filter(Boolean);

/** @type {Map<string, {pkg: string, exercise?: string}>} */
const jobs = new Map();
for (const file of changed) {
  const ex = file.match(/^(courses\/[^/]+\/exercises)\/src\/([^/]+)\//);
  if (ex) {
    jobs.set(`${ex[1]}:${ex[2]}`, { pkg: ex[1], exercise: ex[2] });
    continue;
  }
  const proj = file.match(/^(courses\/[^/]+\/project-[^/]+)\/src\//);
  if (proj) jobs.set(proj[1], { pkg: proj[1] });
}

if (jobs.size === 0) {
  console.log('No exercise or project source changed. Nothing to verify.');
  process.exit(0);
}

const run = (cwd, args) => {
  console.log(`\n▶ (${cwd}) pnpm ${args.join(' ')}`);
  return spawnSync('pnpm', args, { cwd, stdio: 'inherit' }).status === 0;
};

let ok = true;
for (const { pkg, exercise } of jobs.values()) {
  const meta = exercise ? join(pkg, 'src', exercise, 'exercise.json') : join(pkg, 'exercise.json');
  const config = existsSync(meta) ? JSON.parse(readFileSync(meta, 'utf8')) : {};
  if (config.grader !== false) {
    ok = run(pkg, exercise ? ['verify', exercise] : ['verify']) && ok;
  }
  if (config.mutation === true) {
    ok = run(pkg, exercise ? ['mutate', exercise] : ['mutate']) && ok;
  }
}
process.exit(ok ? 0 : 1);
