import { Builder } from 'selenium-webdriver';
import type { WebDriver } from 'selenium-webdriver';
import * as chrome from 'selenium-webdriver/chrome.js';
import * as edge from 'selenium-webdriver/edge.js';
import * as firefox from 'selenium-webdriver/firefox.js';

/** Browsers {@link createDriver} can start. */
export type BrowserName = 'chrome' | 'firefox' | 'edge';

/** Options for {@link createDriver}. */
export interface DriverOptions {
  /** Which browser to start. Default: `'chrome'`. */
  browser?: BrowserName;
  /** Run without a visible window. Default: `false`. */
  headless?: boolean;
  /** Extra command-line arguments for the browser, e.g. `['--window-size=1280,800']`. */
  args?: string[];
}

const BROWSERS: readonly BrowserName[] = ['chrome', 'firefox', 'edge'];

/**
 * Starts a browser and returns its `WebDriver`. Selenium Manager (built into
 * `selenium-webdriver` 4.11+) downloads a matching driver if none is installed.
 * Call `driver.quit()` when you're done.
 *
 * @example
 * const driver = await createDriver({ headless: true });
 * try {
 *   await goToWebsite('https://example.com', driver);
 * } finally {
 *   await driver.quit();
 * }
 */
export async function createDriver(options: DriverOptions = {}): Promise<WebDriver> {
  const { browser = 'chrome', headless = false, args = [] } = options;
  if (!BROWSERS.includes(browser)) {
    throw new RangeError(`browser must be one of ${BROWSERS.join(', ')}, got "${browser}"`);
  }
  const builder = new Builder().forBrowser(browser);

  if (browser === 'firefox') {
    const opts = new firefox.Options();
    if (headless) opts.addArguments('-headless');
    if (args.length) opts.addArguments(...args);
    builder.setFirefoxOptions(opts);
  } else {
    // Chrome and Edge are both Chromium, so they take the same flags.
    const flags = [...(headless ? ['--headless=new'] : []), ...args];
    if (browser === 'edge') {
      const opts = new edge.Options();
      if (flags.length) opts.addArguments(...flags);
      builder.setEdgeOptions(opts);
    } else {
      const opts = new chrome.Options();
      if (flags.length) opts.addArguments(...flags);
      builder.setChromeOptions(opts);
    }
  }

  return builder.build();
}

/** Opens a URL in the browser and waits for the page to load. */
export async function goToWebsite(url: string, driver: WebDriver): Promise<void> {
  let parsed: URL;
  try {
    parsed = new URL(url);
  } catch {
    throw new TypeError(`Not a valid URL: ${url}`);
  }
  await driver.get(parsed.href);
}

/**
 * Runs JavaScript in the page and returns its result. Inside the script, extra arguments are
 * `arguments[0]`, `arguments[1]` and so on; elements passed in arrive as DOM nodes.
 *
 * @example
 * await execute('window.scrollTo(0, document.body.scrollHeight);', driver);
 * const title = await execute<string>('return document.title;', driver);
 */
export async function execute<T = unknown>(
  script: string,
  driver: WebDriver,
  ...args: unknown[]
): Promise<T> {
  if (typeof script !== 'string' || script.trim() === '') {
    throw new TypeError('script must be a non-empty string');
  }
  return (await driver.executeScript(script, ...args)) as T;
}
