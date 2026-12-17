import { readFileSync } from 'node:fs';
import { parseArgs } from 'node:util';
import { downloadMedia, fileNameFromUrl } from '../download.js';
import type { DownloadOptions } from '../download.js';

const HELP = `Usage: webscraping-kit <command> [options]

Commands:
  download <url> [file]   Save a file from a URL (file defaults to the URL's file name)

Options:
  -h, --help              Show this help
  -v, --version           Show the version
`;

/** Things the CLI reaches outside itself for, swappable in tests. */
export interface RunDeps {
  fetch?: typeof fetch;
}

/** Runs the CLI with the given arguments and returns the exit code and output. */
export async function run(
  argv: string[],
  deps: RunDeps = {},
): Promise<{ code: number; out: string }> {
  const { values, positionals } = parseArgs({
    args: argv,
    allowPositionals: true,
    options: {
      help: { type: 'boolean', short: 'h' },
      version: { type: 'boolean', short: 'v' },
    },
  });

  if (values.version) {
    const pkg = JSON.parse(
      readFileSync(new URL('../../package.json', import.meta.url), 'utf8'),
    ) as { version: string };
    return { code: 0, out: pkg.version };
  }

  const [command, ...rest] = positionals;
  switch (command) {
    case 'download': {
      const [url, file] = rest;
      if (!url) return { code: 1, out: 'download needs a URL.\n\n' + HELP };
      const options: DownloadOptions = deps.fetch ? { fetch: deps.fetch } : {};
      const result = await downloadMedia(url, file ?? fileNameFromUrl(url), options);
      return { code: 0, out: `Saved ${result.bytes} bytes to ${result.path}` };
    }
    case undefined:
      return { code: values.help ? 0 : 1, out: HELP };
    default:
      return { code: 1, out: `Unknown command: ${command}\n\n${HELP}` };
  }
}
