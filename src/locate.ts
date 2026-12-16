import { By } from 'selenium-webdriver';
import type { WebDriver, WebElement } from 'selenium-webdriver';

/** Something to search inside: the whole page (a `WebDriver`) or one element on it. */
export type Scope = WebDriver | WebElement;

/** How long to keep looking for an element before giving up. */
export interface WaitOptions {
  /** Milliseconds to keep looking. `0` looks once. Default: 10 000. */
  timeout?: number;
  /** Milliseconds between looks. Default: 250. */
  interval?: number;
}

/** Options for {@link elementInput}. */
export interface InputOptions extends WaitOptions {
  /** Clear the field before typing. Default: `false`. */
  clear?: boolean;
}

/** Default number of milliseconds {@link element} waits for a match. */
export const DEFAULT_TIMEOUT = 10_000;
const DEFAULT_INTERVAL = 250;

/** Thrown when no element matches an XPath before the timeout runs out. */
export class ElementNotFoundError extends Error {
  override readonly name = 'ElementNotFoundError';
  readonly xpath: string;
  readonly timeout: number;

  constructor(xpath: string, timeout: number) {
    super(`No element matches ${xpath} (waited ${timeout} ms)`);
    this.xpath = xpath;
    this.timeout = timeout;
  }
}

const sleep = (ms: number) => new Promise<void>((resolve) => setTimeout(resolve, ms));

function checkWait({ timeout, interval }: WaitOptions): { timeout: number; interval: number } {
  const t = timeout ?? DEFAULT_TIMEOUT;
  const i = interval ?? DEFAULT_INTERVAL;
  if (!Number.isFinite(t) || t < 0) throw new RangeError(`timeout must be >= 0, got ${t}`);
  if (!Number.isFinite(i) || i <= 0) throw new RangeError(`interval must be > 0, got ${i}`);
  return { timeout: t, interval: i };
}

function checkXpath(xpath: string): void {
  if (typeof xpath !== 'string' || xpath.trim() === '') {
    throw new TypeError('xpath must be a non-empty string');
  }
}

/** Looks for matches until at least one turns up or the timeout runs out. */
async function waitForMatches(
  xpath: string,
  scope: Scope,
  options: WaitOptions,
): Promise<WebElement[]> {
  checkXpath(xpath);
  const { timeout, interval } = checkWait(options);
  const locator = By.xpath(xpath);
  const deadline = Date.now() + timeout;
  for (;;) {
    const found = await scope.findElements(locator);
    if (found.length > 0 || Date.now() >= deadline) return found;
    await sleep(Math.min(interval, Math.max(0, deadline - Date.now())));
  }
}

/**
 * Finds the first element matching an XPath, waiting for it to appear.
 *
 * @example
 * const title = await element('//h1', driver);
 * console.log(await title.getText());
 */
export async function element(
  xpath: string,
  scope: Scope,
  options: WaitOptions = {},
): Promise<WebElement> {
  const [first] = await waitForMatches(xpath, scope, options);
  if (!first) throw new ElementNotFoundError(xpath, options.timeout ?? DEFAULT_TIMEOUT);
  return first;
}

/**
 * Finds every element matching an XPath. By default it looks once and may return `[]`; pass a
 * `timeout` to wait until at least one appears.
 *
 * @example
 * const links = await elements('//a[@href]', driver);
 * const hrefs = await Promise.all(links.map((a) => a.getAttribute('href')));
 */
export async function elements(
  xpath: string,
  scope: Scope,
  options: WaitOptions = {},
): Promise<WebElement[]> {
  return waitForMatches(xpath, scope, { timeout: 0, ...options });
}

/** Clicks the first element matching an XPath, waiting for it to appear. */
export async function click(xpath: string, scope: Scope, options: WaitOptions = {}): Promise<void> {
  await (await element(xpath, scope, options)).click();
}

/**
 * Types text into the first element matching an XPath, waiting for it to appear.
 *
 * @example
 * await elementInput('web scraping', '//input[@name="q"]', driver, { clear: true });
 */
export async function elementInput(
  text: string,
  xpath: string,
  scope: Scope,
  options: InputOptions = {},
): Promise<void> {
  if (typeof text !== 'string') throw new TypeError('text must be a string');
  const { clear = false, ...wait } = options;
  const target = await element(xpath, scope, wait);
  if (clear) await target.clear();
  await target.sendKeys(text);
}
