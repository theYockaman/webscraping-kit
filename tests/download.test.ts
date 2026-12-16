import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { downloadMedia, fileNameFromUrl } from '../src/index.js';

let dir: string;
beforeEach(async () => {
  dir = await mkdtemp(join(tmpdir(), 'webscraping-kit-'));
});
afterEach(async () => {
  await rm(dir, { recursive: true, force: true });
});

const respond = (body: string, init: ResponseInit = {}) =>
  vi.fn(async (_url: string | URL | Request, _init?: RequestInit) => new Response(body, init));

describe('downloadMedia', () => {
  it('saves the response body and creates folders', async () => {
    const fetch = respond('image-bytes', { headers: { 'content-type': 'image/jpeg' } });
    const target = join(dir, 'nested', 'cat.jpg');
    const result = await downloadMedia('https://example.com/cat.jpg', target, { fetch });
    expect(result).toEqual({ path: target, bytes: 11, contentType: 'image/jpeg' });
    expect(await readFile(target, 'utf8')).toBe('image-bytes');
  });

  it('passes headers and signal to fetch', async () => {
    const fetch = respond('x');
    const signal = new AbortController().signal;
    await downloadMedia('https://example.com/x', join(dir, 'x'), {
      fetch,
      headers: { 'user-agent': 'test' },
      signal,
    });
    expect(fetch).toHaveBeenCalledWith('https://example.com/x', {
      headers: { 'user-agent': 'test' },
      signal,
    });
  });

  it('throws on an error status and writes nothing', async () => {
    const fetch = respond('nope', { status: 404, statusText: 'Not Found' });
    const target = join(dir, 'missing.jpg');
    await expect(
      downloadMedia('https://example.com/missing.jpg', target, { fetch }),
    ).rejects.toThrow(/404 Not Found/);
    await expect(readFile(target)).rejects.toThrow();
  });

  it('rejects an empty file path', async () => {
    await expect(downloadMedia('https://example.com/x', '')).rejects.toThrow(TypeError);
  });
});

describe('fileNameFromUrl', () => {
  it('uses the last path segment', () =>
    expect(fileNameFromUrl('https://example.com/media/cat.jpg?size=large')).toBe('cat.jpg'));
  it('decodes percent-encoding', () =>
    expect(fileNameFromUrl('https://example.com/my%20cat.png')).toBe('my cat.png'));
  it('replaces characters files cannot have', () =>
    expect(fileNameFromUrl('https://example.com/a%3Ab.txt')).toBe('a_b.txt'));
  it('falls back when there is no file name', () => {
    expect(fileNameFromUrl('https://example.com/')).toBe('download');
    expect(fileNameFromUrl('https://example.com', 'page.html')).toBe('page.html');
  });
  it('rejects invalid URLs', () => expect(() => fileNameFromUrl('nope')).toThrow(TypeError));
});
