// Smoke-tests the built package the way a consumer would load it:
// ESM import, CommonJS require, each subpath, and the CLI binary.
import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { createRequire } from 'node:module';

const pkg = JSON.parse(readFileSync(new URL('../package.json', import.meta.url), 'utf8'));
const require = createRequire(import.meta.url);
const failures = [];

for (const subpath of Object.keys(pkg.exports).filter((p) => !p.endsWith('.json'))) {
  const specifier = subpath === '.' ? pkg.name : `${pkg.name}/${subpath.slice(2)}`;
  try {
    const esm = await import(specifier);
    const cjs = require(specifier);
    if (Object.keys(esm).length === 0) failures.push(`${specifier}: ESM build exports nothing`);
    if (Object.keys(cjs).length === 0) failures.push(`${specifier}: CJS build exports nothing`);
    console.log(
      `ok  ${specifier}  (esm: ${Object.keys(esm).length}, cjs: ${Object.keys(cjs).length})`,
    );
  } catch (error) {
    failures.push(`${specifier}: ${error.message}`);
  }
}

for (const [name, file] of Object.entries(pkg.bin ?? {})) {
  try {
    const out = execFileSync(process.execPath, [file, '--version'], { encoding: 'utf8' }).trim();
    if (out !== pkg.version)
      failures.push(`bin ${name}: printed "${out}", expected ${pkg.version}`);
    else console.log(`ok  bin ${name}  (--version → ${out})`);
  } catch (error) {
    failures.push(`bin ${name}: ${error.message}`);
  }
}

if (failures.length) {
  console.error('\nExport check failed:\n  ' + failures.join('\n  '));
  process.exit(1);
}
