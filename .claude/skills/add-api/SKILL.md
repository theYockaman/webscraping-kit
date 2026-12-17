---
name: add-api
description: Add a function, class or type to the package's public API with tests and docs, or add a new subpath entry point. Use when adding or changing anything consumers import.
argument-hint: '<what to add>'
---

# Add to the public API

Task: $ARGUMENTS

## Decide where it goes

- Core feature of the package: a module in `src/` (e.g. `src/parser.ts`), exported from
  `src/index.ts`.
- A separate import path (e.g. `<package>/node`, `<package>/react`): a new entry point; see below.

Check the existing exports first so you don't duplicate one.

## Write it

- Follow the conventions in `AGENTS.md`: `.js` in relative imports, `import type` for types, a
  one-line JSDoc on every export (`@example` when the use isn't obvious), strict-mode friendly
  types.
- Export option types (`export interface FooOptions`) so consumers can name them.
- Validate arguments at the boundary and throw `RangeError` / `TypeError` with a clear message.
- No runtime dependency without asking first.

## Test it

Add or extend `tests/<module>.test.ts`, importing from `../src/index.js`. Cover the normal case,
edge cases (empty input, limits) and every error path. Use `vi.fn()` and short delays for async
code; never real network calls.

## New entry point

1. Create `src/<name>/index.ts` (or `src/<name>.ts`).
2. Add it to `entry` in the library block of `tsup.config.ts`, e.g. `'<name>/index': 'src/<name>/index.ts'`.
3. Add it to `exports` in `package.json`, mirroring `.`: `import` and `require` branches,
   `types` listed before `default`. Drop the `require` branch if the package is ESM only.
4. Mention it in `README.md` (install/usage and project layout).

## Finish

- Add a usage example to `README.md` if it's a headline feature.
- Add a line under **Unreleased** in `CHANGELOG.md` (Added / Changed). Flag renamed or removed
  exports as breaking.
- Run `npm run check`; it builds and loads every entry point as ESM and CJS. Show the result.
