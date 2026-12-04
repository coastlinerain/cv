// scripts/sizecheck.mjs
//
// Enforces the asset budgets from the design spec:
//   - dist/**/*.js  total < 85 kB (gzipped)
//   - dist/**/*.css total < 15 kB (gzipped)
//   - dist/**/*.woff2 total <= 90 kB (raw; woff2 is already compressed)
//
// Exit code 0 when under budget, 1 when a budget is exceeded. Run after a
// successful `npm run build` so `dist/` is present.
import { statSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSizeFromFileSync } from 'gzip-size';

const DIST = resolve(fileURLToPath(new URL('..', import.meta.url)), 'dist');
const BUDGETS = [
  { label: 'JS', ext: '.js', budget: 85 * 1024, raw: false },
  { label: 'CSS', ext: '.css', budget: 15 * 1024, raw: false },
  { label: 'FONTS', ext: '.woff2', budget: 90 * 1024, raw: true },
];

const kB = (bytes) => `${(bytes / 1024).toFixed(2)} kB`;

async function* walk(dir) {
  const entries = await readdir(dir, { withFileTypes: true });
  for (const entry of entries) {
    const full = join(dir, entry.name);
    if (entry.isDirectory()) yield* walk(full);
    else yield full;
  }
}

async function collect() {
  const files = [];
  for await (const file of walk(DIST)) files.push(file);
  return files;
}

const files = await collect();
if (files.length === 0) {
  console.error(
    `sizecheck: no files found under ${DIST}. Run \`npm run build\` first.`,
  );
  process.exit(1);
}

let failed = false;
for (const { label, ext, budget, raw } of BUDGETS) {
  const matches = files.filter((file) => file.endsWith(ext));
  const total = matches.reduce(
    (sum, file) =>
      sum + (raw ? statSync(file).size : gzipSizeFromFileSync(file)),
    0,
  );

  const status = total < budget ? 'ok' : 'OVER BUDGET';
  if (total >= budget) failed = true;

  console.log(
    `${label} (${raw ? 'raw' : 'gzip'}): ${kB(total)} / budget ${kB(budget)} — ${status}` +
      (matches.length
        ? ` (${matches.length} file${matches.length === 1 ? '' : 's'})`
        : ''),
  );
}

if (failed) {
  console.error(
    '\nsizecheck failed: one or more bundles exceed their gzip budget. ' +
      'See the design spec (Performance Budget) for guidance.',
  );
  process.exit(1);
}

console.log('\nsizecheck passed: all bundles within budget.');
