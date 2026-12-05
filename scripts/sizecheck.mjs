// scripts/sizecheck.mjs
//
// Enforces the asset budgets from the design spec:
//   - dist/**/*.js  total < 85 kB (gzipped), plus the largest page's inline
//     module scripts, which are not emitted as separate .js files
//   - dist/**/*.css total < 15 kB (gzipped)
//   - dist/**/*.woff2 total <= 90 kB (raw; woff2 is already compressed)
//
// Exit code 0 when under budget, 1 when a budget is exceeded. Run after a
// successful `npm run build` so `dist/` is present.
import { readFileSync, statSync } from 'node:fs';
import { readdir } from 'node:fs/promises';
import { join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { gzipSizeFromFileSync, gzipSizeSync } from 'gzip-size';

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

/** Gzipped weight of the inline scripts in one built page. */
function gzipInlineScripts(html) {
  let total = 0;
  for (const match of html.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    const attrs = match[1];
    if (/\bsrc\s*=/i.test(attrs)) continue;
    if (/type\s*=\s*["']application\/(?:ld\+)?json["']/i.test(attrs)) continue;
    total += gzipSizeSync(match[2]);
  }
  return total;
}

const files = await collect();
if (files.length === 0) {
  console.error(
    `sizecheck: no files found under ${DIST}. Run \`npm run build\` first.`,
  );
  process.exit(1);
}

const inlineJs = files
  .filter((file) => file.endsWith('.html'))
  .reduce(
    (max, file) => Math.max(max, gzipInlineScripts(readFileSync(file, 'utf8'))),
    0,
  );

let failed = false;
for (const { label, ext, budget, raw } of BUDGETS) {
  const matches = files.filter((file) => file.endsWith(ext));
  const total =
    matches.reduce(
      (sum, file) =>
        sum + (raw ? statSync(file).size : gzipSizeFromFileSync(file)),
      0,
    ) + (label === 'JS' ? inlineJs : 0);

  const status = total < budget ? 'ok' : 'OVER BUDGET';
  if (total >= budget) failed = true;

  const detail = matches.length
    ? `${matches.length} file${matches.length === 1 ? '' : 's'}`
    : '';
  const inlineDetail =
    label === 'JS' && inlineJs > 0 ? `, ${kB(inlineJs)} inline` : '';

  console.log(
    `${label} (${raw ? 'raw' : 'gzip'}): ${kB(total)} / budget ${kB(budget)} — ${status}` +
      (detail || inlineDetail ? ` (${detail}${inlineDetail})` : ''),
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
