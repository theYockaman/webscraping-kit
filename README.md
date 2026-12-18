# webscraping-kit

Small, typed helpers for web scraping with [Selenium WebDriver](https://www.selenium.dev/documentation/webdriver/)
in Node.js: start a browser, find elements by XPath (waiting for them to appear), click, type, run
JavaScript in the page, and download images or videos. It ships ESM and CommonJS builds with type
declarations, plus a small `webscraping-kit` CLI.

It replaces the old Python `webscraping` package that lived in this repo as `webscraping-utility`.

## Install

The package is published to **GitHub Packages**, so npm needs to know where `@theyockaman`
packages live. Add this line to an `.npmrc` in your project (or in your home folder):

```ini
@theyockaman:registry=https://npm.pkg.github.com
```

GitHub Packages asks for a login even for public packages. Run `npm login --scope=@theyockaman --auth-type=legacy --registry=https://npm.pkg.github.com`
once, with your GitHub username and a personal access token (classic) that has `read:packages`.

Then install it with Selenium, which it uses to drive the browser:

```bash
npm install @theyockaman/webscraping-kit selenium-webdriver
npm install --save-dev @types/selenium-webdriver   # if you use TypeScript
```

You need Node 20 or newer and a browser (Chrome, Firefox or Edge). Selenium 4.11+ fetches a
matching driver by itself, so there's no chromedriver to install.

## Usage

```ts
import {
  click,
  createDriver,
  downloadMedia,
  element,
  elementInput,
  elements,
  execute,
  goToWebsite,
} from '@theyockaman/webscraping-kit';

const driver = await createDriver({ browser: 'chrome', headless: true });
try {
  await goToWebsite('https://example.com', driver);

  // element() waits up to 10 s for a match, then throws ElementNotFoundError.
  const heading = await element('//h1', driver);
  console.log(await heading.getText());

  // elements() looks once and may return [].
  const links = await elements('//a[@href]', driver);
  const hrefs = await Promise.all(links.map((a) => a.getAttribute('href')));

  // Type into a field and click a button.
  await elementInput('web scraping', '//input[@name="q"]', driver, { clear: true });
  await click('//button[@type="submit"]', driver, { timeout: 5_000 });

  // Run JavaScript in the page.
  await execute('window.scrollTo(0, document.body.scrollHeight);', driver);
  const title = await execute<string>('return document.title;', driver);

  // Save an image or video.
  const img = await element('//img', driver);
  const src = await img.getAttribute('src');
  await downloadMedia(src, 'media/picture.jpg');
} finally {
  await driver.quit();
}
```

CommonJS works too:

```js
const { createDriver, element } = require('@theyockaman/webscraping-kit');
```

## API

Every helper that takes a `scope` accepts the `WebDriver` (search the whole page) or a
`WebElement` (search inside it, with an XPath starting `.//`).

| Function                                       | What it does                                                                     |
| ---------------------------------------------- | -------------------------------------------------------------------------------- |
| `createDriver({ browser, headless, args })`    | Starts Chrome (default), Firefox or Edge and returns its `WebDriver`.            |
| `goToWebsite(url, driver)`                     | Opens a URL and waits for the page to load. Throws `TypeError` on a bad URL.     |
| `element(xpath, scope, { timeout, interval })` | First match, waiting up to `timeout` ms (default 10 000). Throws if none.        |
| `elements(xpath, scope, { timeout })`          | All matches. Looks once unless you pass a `timeout`.                             |
| `click(xpath, scope, options)`                 | Waits for the element, then clicks it.                                           |
| `elementInput(text, xpath, scope, { clear })`  | Waits for the element, optionally clears it, then types `text`.                  |
| `execute(script, driver, ...args)`             | Runs JavaScript in the page and returns its result (`arguments[0]`, ...).        |
| `downloadMedia(url, filePath, { headers })`    | Saves a URL to a file, creating folders. Returns `{ path, bytes, contentType }`. |
| `fileNameFromUrl(url, fallback?)`              | A safe file name from a URL's last path segment.                                 |
| `ElementNotFoundError`                         | Thrown by `element`, `click` and `elementInput`; has `xpath` and `timeout`.      |

All of them are typed, and the option types (`WaitOptions`, `InputOptions`, `DriverOptions`,
`DownloadOptions`, `DownloadResult`, `Scope`, `BrowserName`) are exported too.

### Coming from the Python package

| Python (`webscraping`)             | webscraping-kit                          |
| ---------------------------------- | ---------------------------------------- |
| `click(xpath, item)`               | `await click(xpath, scope)`              |
| `goToWebsite(website, item)`       | `await goToWebsite(url, driver)`         |
| `elementInput(input, xpath, item)` | `await elementInput(text, xpath, scope)` |
| `element(xpath, item)`             | `await element(xpath, scope)`            |
| `elements(xpath, item)`            | `await elements(xpath, scope)`           |
| `execute(javaScript, item, *args)` | `await execute(script, driver, ...args)` |
| `downloadOnlineMedia(url, path)`   | `await downloadMedia(url, path)`         |
| `instabot`                         | Removed                                  |

The helpers wait for elements instead of sleeping a fixed 5 seconds after every step, and
`execute` returns the script's result.

## CLI

```bash
npx webscraping-kit download https://example.com/cat.jpg            # saves ./cat.jpg
npx webscraping-kit download https://example.com/cat.jpg media/c.jpg
npx webscraping-kit --help
```

## Development

```bash
npm ci
npm run check   # typecheck, lint, format check, tests, build, export smoke test
```

| Command             | What it does                                                           |
| ------------------- | ---------------------------------------------------------------------- |
| `npm run build`     | Build to `dist/` (ESM + CJS + `.d.ts`)                                 |
| `npm test`          | Run the Vitest tests once (`test:watch` to rerun on change)            |
| `npm run coverage`  | Tests with a coverage report in `coverage/`                            |
| `npm run typecheck` | Type-check without emitting                                            |
| `npm run lint`      | ESLint (`lint:fix` to auto-fix)                                        |
| `npm run format`    | Prettier (`format:check` to only check)                                |
| `npm run check`     | Everything above, then build and smoke-test the published entry points |

The tests use fake drivers and a fake `fetch`, so they need no browser or network.

```
src/
  index.ts      public API
  locate.ts     element, elements, click, elementInput, ElementNotFoundError
  browser.ts    createDriver, goToWebsite, execute
  download.ts   downloadMedia, fileNameFromUrl
  cli/          the webscraping-kit command
tests/          Vitest tests
scripts/        check-exports.mjs: loads the built package as ESM, CJS and CLI
```

Built on [package-template](https://github.com/theYockaman/package-template).

## Releasing

You publish releases from your own machine to **GitHub Packages**. There is no release workflow
(GitHub Actions is off on this account).

1. Once: log in to GitHub Packages with a personal access token (classic) that has
   `write:packages`:
   `npm login --scope=@theyockaman --auth-type=legacy --registry=https://npm.pkg.github.com`.
2. Move the **Unreleased** entries in `CHANGELOG.md` under the new version and today's date.
3. `npm version patch` (or `minor` / `major`). It bumps `package.json`, commits and tags `vX.Y.Z`.
4. `npm run check`.
5. `npm publish`. It runs the check again (`prepublishOnly`) and publishes to GitHub Packages
   (`publishConfig.registry`). A version can't be reused once published.
6. `git push --follow-tags`, then `gh release create vX.Y.Z --notes "<the changelog section>"`.

In Claude Code, `/release patch` walks through this and asks before publishing.

## License

[MIT](LICENSE)
