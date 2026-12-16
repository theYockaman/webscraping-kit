import { defineConfig } from 'tsup';

export default defineConfig([
  // Library: ESM + CJS with type declarations for every public entry point.
  {
    entry: {
      index: 'src/index.ts',
    },
    format: ['esm', 'cjs'],
    dts: true,
    sourcemap: true,
    treeshake: true,
    target: 'node20',
  },
  // CLI: ESM only, with a shebang so it runs as an executable.
  {
    entry: { 'cli/index': 'src/cli/index.ts' },
    format: ['esm'],
    sourcemap: true,
    target: 'node20',
    banner: { js: '#!/usr/bin/env node' },
  },
]);
