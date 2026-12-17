import { mkdir, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';

/** Options for {@link downloadMedia}. */
export interface DownloadOptions {
  /** Extra request headers, e.g. a `User-Agent` or a cookie. */
  headers?: Record<string, string>;
  /** Cancels the download when aborted. */
  signal?: AbortSignal;
  /** The `fetch` to use. Default: the global `fetch`. */
  fetch?: typeof fetch;
}

/** What {@link downloadMedia} saved. */
export interface DownloadResult {
  /** Absolute path of the saved file. */
  path: string;
  /** Size of the file in bytes. */
  bytes: number;
  /** The response's `Content-Type`, if it sent one. */
  contentType: string | null;
}

/**
 * Downloads a file (an image, a video, anything) from a URL and saves it, creating missing
 * folders. Throws if the server answers with an error status.
 *
 * @example
 * const { path, bytes } = await downloadMedia('https://example.com/cat.jpg', 'media/cat.jpg');
 */
export async function downloadMedia(
  url: string,
  filePath: string,
  options: DownloadOptions = {},
): Promise<DownloadResult> {
  if (typeof filePath !== 'string' || filePath.trim() === '') {
    throw new TypeError('filePath must be a non-empty string');
  }
  const doFetch = options.fetch ?? fetch;
  const init: RequestInit = {};
  if (options.headers) init.headers = options.headers;
  if (options.signal) init.signal = options.signal;

  const response = await doFetch(url, init);
  if (!response.ok) {
    throw new Error(`Download failed: ${response.status} ${response.statusText} for ${url}`);
  }
  const data = new Uint8Array(await response.arrayBuffer());
  const path = resolve(filePath);
  await mkdir(dirname(path), { recursive: true });
  await writeFile(path, data);
  return { path, bytes: data.byteLength, contentType: response.headers.get('content-type') };
}

/**
 * Picks a file name from a URL's last path segment, or `fallback` if it has none.
 *
 * @example
 * fileNameFromUrl('https://example.com/media/cat.jpg?size=large'); // "cat.jpg"
 */
export function fileNameFromUrl(url: string, fallback = 'download'): string {
  let pathname: string;
  try {
    pathname = new URL(url).pathname;
  } catch {
    throw new TypeError(`Not a valid URL: ${url}`);
  }
  const segment = pathname.split('/').filter(Boolean).pop() ?? '';
  let name = segment;
  try {
    name = decodeURIComponent(segment);
  } catch {
    // Keep the raw segment if it isn't valid percent-encoding.
  }
  name = name.replace(/[<>:"/\\|?*]/g, '_').trim();
  return name && name !== '.' && name !== '..' ? name : fallback;
}
