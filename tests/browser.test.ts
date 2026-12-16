import { beforeEach, describe, expect, it, vi } from 'vitest';
import type { WebDriver } from 'selenium-webdriver';

const built = vi.hoisted(() => ({
  browser: '',
  chrome: undefined as undefined | { args: string[] },
  firefox: undefined as undefined | { args: string[] },
  edge: undefined as undefined | { args: string[] },
}));

vi.mock('selenium-webdriver', async (importOriginal) => {
  const real = await importOriginal<Record<string, unknown>>();
  class Builder {
    forBrowser(name: string) {
      built.browser = name;
      return this;
    }
    setChromeOptions(o: { args: string[] }) {
      built.chrome = o;
      return this;
    }
    setFirefoxOptions(o: { args: string[] }) {
      built.firefox = o;
      return this;
    }
    setEdgeOptions(o: { args: string[] }) {
      built.edge = o;
      return this;
    }
    async build() {
      return { fake: 'driver' };
    }
  }
  return { ...real, Builder };
});

const optionsModule = vi.hoisted(() => () => {
  class Options {
    args: string[] = [];
    addArguments(...a: string[]) {
      this.args.push(...a);
      return this;
    }
  }
  return { Options };
});
vi.mock('selenium-webdriver/chrome.js', optionsModule);
vi.mock('selenium-webdriver/edge.js', optionsModule);
vi.mock('selenium-webdriver/firefox.js', optionsModule);

const { createDriver, execute, goToWebsite } = await import('../src/index.js');

beforeEach(() => {
  built.browser = '';
  built.chrome = built.firefox = built.edge = undefined;
});

describe('createDriver', () => {
  it('starts Chrome by default', async () => {
    expect(await createDriver()).toEqual({ fake: 'driver' });
    expect(built.browser).toBe('chrome');
    expect(built.chrome?.args).toEqual([]);
  });

  it('passes headless and extra arguments to Chrome', async () => {
    await createDriver({ headless: true, args: ['--window-size=1280,800'] });
    expect(built.chrome?.args).toEqual(['--headless=new', '--window-size=1280,800']);
  });

  it('uses Firefox options for Firefox', async () => {
    await createDriver({ browser: 'firefox', headless: true });
    expect(built.browser).toBe('firefox');
    expect(built.firefox?.args).toEqual(['-headless']);
    expect(built.chrome).toBeUndefined();
  });

  it('uses Edge options for Edge', async () => {
    await createDriver({ browser: 'edge', headless: true });
    expect(built.edge?.args).toEqual(['--headless=new']);
  });

  it('rejects unknown browsers', async () => {
    await expect(createDriver({ browser: 'safari' as 'chrome' })).rejects.toThrow(RangeError);
  });
});

describe('goToWebsite', () => {
  it('opens the URL', async () => {
    const get = vi.fn(async () => {});
    await goToWebsite('https://example.com/a b', { get } as unknown as WebDriver);
    expect(get).toHaveBeenCalledWith('https://example.com/a%20b');
  });

  it('rejects invalid URLs', async () => {
    const get = vi.fn();
    await expect(goToWebsite('not a url', { get } as unknown as WebDriver)).rejects.toThrow(
      TypeError,
    );
    expect(get).not.toHaveBeenCalled();
  });
});

describe('execute', () => {
  it('runs the script with arguments and returns its result', async () => {
    const executeScript = vi.fn(async () => 'Example');
    const driver = { executeScript } as unknown as WebDriver;
    expect(await execute<string>('return arguments[0];', driver, 1, 'two')).toBe('Example');
    expect(executeScript).toHaveBeenCalledWith('return arguments[0];', 1, 'two');
  });

  it('rejects an empty script', async () => {
    await expect(execute('', {} as WebDriver)).rejects.toThrow(TypeError);
  });
});
