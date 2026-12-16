# Agent notes

Guidance for any AI agent working in this repo. It is `@theyockaman/webscraping-kit`, a TypeScript
npm package of Selenium WebDriver helpers for web scraping, built from
[package-template](https://github.com/theYockaman/package-template).

**GitHub Actions is turned off on this repo** (Actions budget), so CI never runs on pull
requests. `npm run check` locally is the only gate: run it before every commit.

## Setup and verification

- Node >= 20 (`.nvmrc` pins 24 for development). Install with `npm ci`.
- Verify every change with `npm run check` (typecheck, lint, format, tests, build, export smoke
  test). Don't say a change works until it passes. Run `npm run format` first if only formatting
  fails.
- Faster loops while working: `npm test`, `npm run typecheck`, `npm run lint`. Finish with
  `npm run check`.

## Layout

- `src/index.ts`: the only entry point. Re-exports the public API from the modules below.
- `src/locate.ts`: `element`, `elements`, `click`, `elementInput` (XPath lookups that wait).
- `src/browser.ts`: `createDriver`, `goToWebsite`, `execute`.
- `src/download.ts`: `downloadMedia`, `fileNameFromUrl`.
- `src/cli/run.ts`: all CLI logic, as `async run(argv, deps) => { code, out }`. No `process`, no `console`.
- `src/cli/index.ts`: only wires `run` to `process.argv`, stdout/stderr and the exit code.
- `tests/<module>.test.ts`: one Vitest file per module.
- `scripts/check-exports.mjs`: loads the built package as a consumer would (ESM, CJS, each
  subpath, the `bin`).

## Code conventions

- ESM TypeScript with `NodeNext` resolution: relative imports need a `.js` extension, even for
  `.ts` files.
- Type-only imports use `import type` (`verbatimModuleSyntax` and a lint rule enforce it).
- Strict flags to write for: `noUncheckedIndexedAccess` (indexing returns `T | undefined`) and
  `exactOptionalPropertyTypes` (an optional prop can't be set to `undefined` unless its type says
  `| undefined`).
- Every export gets a one-line JSDoc comment saying what it does. Add an `@example` for anything
  non-obvious.
- Prefer small, pure functions. Use `#private` fields in classes. Throw `RangeError`/`TypeError`
  for bad arguments; throw `ElementNotFoundError` when an element never
  appears.
- Tests import from `../src/index.js` (the public API) unless they test a non-public module, and
  cover the happy path, edge cases, and error cases.
- Prettier: single quotes, trailing commas, 100-column lines. Unused args start with `_`.

## Public API and entry points

- Public API lives in `src/index.ts`. Anything not exported there is
  private.
- Adding an entry point means updating both `entry` in `tsup.config.ts` and `exports` in
  `package.json` (with `import` and `require` branches, `types` first). `npm run check:exports`
  confirms it loads. An entry that exports nothing fails the check.
- Removing or renaming an export is a breaking change: note it in `CHANGELOG.md` under
  **Unreleased** and plan a major version bump (minor while below 1.0).

## CLI

- Add commands as `case` branches in `run.ts` and list them in `HELP`. Return `code: 1` with a
  message plus `HELP` for bad input; never call `process.exit`.
- `--version` reads `../../package.json` relative to the module, which works from both
  `src/cli/` and `dist/cli/`. Keep `run.ts` at that depth.
- The CLI build is ESM only and gets its shebang from `banner` in `tsup.config.ts`.

## Dependencies

- `selenium-webdriver` is a peer dependency (with `@types/selenium-webdriver` as an optional
  peer), so users pick its version; it is also a dev dependency for the tests. Import its
  subpaths with `.js` (`selenium-webdriver/chrome.js`), because it has no `exports` map.
- Tests never start a real browser or hit the network: use fake drivers/elements and pass a fake
  `fetch` through the options.
- Keep runtime `dependencies` empty unless there is a real need; tools go in `devDependencies`.
  Ask before adding a runtime dependency.
- Prefer `node:` built-ins (`node:util` `parseArgs`, `node:fs`, etc.).

## Changelog and releases

- User-visible changes get a line under **Unreleased** in `CHANGELOG.md` (Keep a Changelog
  sections: Added, Changed, Fixed, Removed).
- The package is published to **GitHub Packages** (`publishConfig.registry` is
  `https://npm.pkg.github.com`), not npmjs.com.
- Releases are published locally (there is no release workflow): changelog, `npm version
<patch|minor|major>`, `npm run check`, `npm publish`, `git push --follow-tags`, GitHub release.
  The `release` skill has the steps. Never publish, tag or push without the owner's go-ahead, and
  never handle their tokens: they log in with `npm login` themselves.
