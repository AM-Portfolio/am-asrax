/** Notify IndexNow (Bing, DuckDuckGo, Yandex, AI search) when an article changes. Never throws. */
import { describe, SITE } from './head';

const DEFAULT_KEY = 'a1ecc15e1b10f03ef106d328cbbede9d';
const ENDPOINT = 'https://api.indexnow.org/indexnow';

export interface IndexNowOptions {
  key?: string;
  endpoint?: string;
  fetchImpl?: typeof fetch;
  timeoutMs?: number;
}

export async function notifyIndexNow(pathsOrUrls: string[], opts: IndexNowOptions = {}): Promise<boolean> {
  if (!pathsOrUrls.length) return false;
  if (process.env.NODE_ENV === 'test' && !opts.fetchImpl) return false;
  const key = (opts.key ?? process.env.INDEXNOW_KEY ?? DEFAULT_KEY).trim();
  if (!key) return false;

  const host = new URL(SITE).host;
  const urlList = pathsOrUrls.map((u) => (u.startsWith('http') ? u : `${SITE}${u}`));
  const fetchFn = opts.fetchImpl ?? fetch;

  try {
    const res = await fetchFn(opts.endpoint ?? ENDPOINT, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json; charset=utf-8' },
      body: JSON.stringify({
        host,
        key,
        keyLocation: `${SITE}/${key}.txt`,
        urlList,
      }),
      signal: AbortSignal.timeout(opts.timeoutMs ?? 3000),
    });
    if (!res.ok) {
      console.warn(`indexnow: HTTP ${res.status}`);
      return false;
    }
    return true;
  } catch (error) {
    console.warn(`indexnow: ${describe(error)}`);
    return false;
  }
}
