# Changelog

All notable changes to this project are documented here.
The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and this project
uses [Semantic Versioning](https://semver.org/).

## [Unreleased]

### Changed

- Repo scaffolding follows [package-template](https://github.com/theYockaman/package-template)
  0.2.0 (`TEMPLATE_VERSION`): local release steps, the template's `CLAUDE.md`, Dependabot and
  `.gitattributes`. The unused CI and Release workflows are removed (GitHub Actions is off).

## [1.0.0] - 2026-12-15

First release as **webscraping-kit**, an npm package published as `@theyockaman/webscraping-kit`.
It replaces the Python `webscraping` package (0.0.1) from `webscraping-utility`.

### Added

- TypeScript rewrite on `selenium-webdriver` (peer dependency, 4.11+), with ESM and CommonJS
  builds and type declarations.
- `createDriver()` starts Chrome, Firefox or Edge, headless or not.
- `element()`, `click()` and `elementInput()` wait for the element to appear (10 s by default)
  and throw `ElementNotFoundError` if it doesn't. `elements()` takes an optional `timeout`.
- Every helper accepts a `WebElement` as well as the driver, to search inside an element.
- `execute()` returns the script's result.
- `downloadMedia()` creates missing folders, throws on HTTP errors and returns the saved path,
  size and content type. `fileNameFromUrl()` picks a safe file name from a URL.
- `webscraping-kit download <url> [file]` CLI command.
- Tests (Vitest), lint, formatting and an export smoke test via `npm run check`.

### Changed

- `downloadOnlineMedia()` is now `downloadMedia()`.
- Helpers no longer sleep 5 seconds after every step.

### Removed

- The Python package, its build output and the undeclared dependency on a local `utils` package.
- The Instagram bot (`instabot`). Its page selectors no longer matched Instagram, and automated
  liking and following goes against Instagram's terms.
