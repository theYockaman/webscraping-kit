import { mkdtemp, readFile, rm } from 'node:fs/promises';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { describe, expect, it, vi } from 'vitest';
import { run } from '../src/cli/run.js';

describe('cli', () => {
  it('prints help', async () => expect((await run(['--help'])).code).toBe(0));
  it('prints help and fails with no command', async () =>
    expect(await run([])).toMatchObject({ code: 1, out: expect.stringContaining('Usage') }));
  it('prints the version', async () =>
    expect((await run(['--version'])).out).toMatch(/^\d+\.\d+\.\d+/));
  it('fails on unknown commands', async () => expect((await run(['nope'])).code).toBe(1));
  it('needs a URL to download', async () =>
    expect(await run(['download'])).toMatchObject({ code: 1 }));

  it('downloads a file', async () => {
    const dir = await mkdtemp(join(tmpdir(), 'webscraping-kit-cli-'));
    try {
      const fetch = vi.fn(async () => new Response('hello'));
      const target = join(dir, 'hello.txt');
      const result = await run(['download', 'https://example.com/hello.txt', target], { fetch });
      expect(result).toEqual({ code: 0, out: `Saved 5 bytes to ${target}` });
      expect(await readFile(target, 'utf8')).toBe('hello');
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });
});
