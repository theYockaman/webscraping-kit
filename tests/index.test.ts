import { describe, expect, it } from 'vitest';
import * as kit from '../src/index.js';

describe('public API', () => {
  it('exports the scraping helpers', () => {
    expect(Object.keys(kit).sort()).toEqual(
      [
        'DEFAULT_TIMEOUT',
        'ElementNotFoundError',
        'click',
        'createDriver',
        'downloadMedia',
        'element',
        'elementInput',
        'elements',
        'execute',
        'fileNameFromUrl',
        'goToWebsite',
      ].sort(),
    );
  });
});
