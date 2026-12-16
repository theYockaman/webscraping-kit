import { describe, expect, it, vi } from 'vitest';
import type { WebDriver, WebElement } from 'selenium-webdriver';
import { ElementNotFoundError, click, element, elementInput, elements } from '../src/index.js';

interface FakeElement {
  id: string;
  click: ReturnType<typeof vi.fn>;
  clear: ReturnType<typeof vi.fn>;
  sendKeys: ReturnType<typeof vi.fn>;
}

const fakeElement = (id: string): FakeElement => ({
  id,
  click: vi.fn(async () => {}),
  clear: vi.fn(async () => {}),
  sendKeys: vi.fn(async () => {}),
});

/** A page whose matches for each XPath appear after `appearAfter` lookups. */
function fakePage(matches: Record<string, FakeElement[]>, appearAfter = 0) {
  let lookups = 0;
  const findElements = vi.fn(async (locator: { using: string; value: string }) => {
    expect(locator.using).toBe('xpath');
    lookups += 1;
    return lookups > appearAfter ? (matches[locator.value] ?? []) : [];
  });
  return { page: { findElements } as unknown as WebDriver, findElements };
}

const asElement = (el: FakeElement) => el as unknown as WebElement;

describe('element', () => {
  it('returns the first match', async () => {
    const a = fakeElement('a');
    const { page } = fakePage({ '//a': [a, fakeElement('b')] });
    expect(await element('//a', page)).toBe(asElement(a));
  });

  it('waits for an element to appear', async () => {
    const a = fakeElement('a');
    const { page, findElements } = fakePage({ '//a': [a] }, 2);
    expect(await element('//a', page, { interval: 1 })).toBe(asElement(a));
    expect(findElements).toHaveBeenCalledTimes(3);
  });

  it('throws ElementNotFoundError after the timeout', async () => {
    const { page } = fakePage({});
    const error = await element('//missing', page, { timeout: 20, interval: 5 }).catch(
      (e: unknown) => e,
    );
    expect(error).toBeInstanceOf(ElementNotFoundError);
    expect(error).toMatchObject({ xpath: '//missing', timeout: 20 });
  });

  it('looks once with timeout 0', async () => {
    const { page, findElements } = fakePage({});
    await expect(element('//missing', page, { timeout: 0 })).rejects.toThrow(/\/\/missing/);
    expect(findElements).toHaveBeenCalledTimes(1);
  });

  it('searches inside an element too', async () => {
    const inner = fakeElement('inner');
    const { page } = fakePage({ './/span': [inner] });
    const scope = page as unknown as WebElement;
    expect(await element('.//span', scope)).toBe(asElement(inner));
  });

  it('rejects bad arguments', async () => {
    const { page } = fakePage({});
    await expect(element('  ', page)).rejects.toThrow(TypeError);
    await expect(element('//a', page, { timeout: -1 })).rejects.toThrow(RangeError);
    await expect(element('//a', page, { interval: 0 })).rejects.toThrow(RangeError);
  });
});

describe('elements', () => {
  it('returns every match', async () => {
    const list = [fakeElement('a'), fakeElement('b')];
    const { page } = fakePage({ '//a': list });
    expect(await elements('//a', page)).toEqual(list);
  });

  it('returns [] at once when nothing matches', async () => {
    const { page, findElements } = fakePage({});
    expect(await elements('//a', page)).toEqual([]);
    expect(findElements).toHaveBeenCalledTimes(1);
  });

  it('waits when given a timeout', async () => {
    const list = [fakeElement('a')];
    const { page } = fakePage({ '//a': list }, 1);
    expect(await elements('//a', page, { timeout: 1000, interval: 1 })).toEqual(list);
  });
});

describe('click', () => {
  it('clicks the matched element', async () => {
    const button = fakeElement('button');
    const { page } = fakePage({ '//button': [button] });
    await click('//button', page);
    expect(button.click).toHaveBeenCalledOnce();
  });
});

describe('elementInput', () => {
  it('types into the matched element', async () => {
    const input = fakeElement('input');
    const { page } = fakePage({ '//input': [input] });
    await elementInput('hello', '//input', page);
    expect(input.sendKeys).toHaveBeenCalledWith('hello');
    expect(input.clear).not.toHaveBeenCalled();
  });

  it('clears first when asked', async () => {
    const input = fakeElement('input');
    const { page } = fakePage({ '//input': [input] });
    await elementInput('hello', '//input', page, { clear: true });
    expect(input.clear).toHaveBeenCalledOnce();
  });

  it('rejects non-string text', async () => {
    const { page } = fakePage({});
    await expect(elementInput(42 as unknown as string, '//input', page)).rejects.toThrow(TypeError);
  });
});
