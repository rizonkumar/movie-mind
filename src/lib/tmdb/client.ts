const API_BASE = 'https://api.themoviedb.org/3';

export type TmdbErrorKind = 'config' | 'offline' | 'auth' | 'not-found' | 'rate-limit' | 'server';

/** A failed TMDB request, classified so the UI can explain what went wrong and whether a retry helps. */
export class TmdbError extends Error {
  readonly kind: TmdbErrorKind;
  readonly status?: number;

  constructor(kind: TmdbErrorKind, message: string, status?: number) {
    super(message);
    this.name = 'TmdbError';
    this.kind = kind;
    this.status = status;
  }

  /** Retrying cannot fix a missing token, a bad token or a missing title. */
  get retryable(): boolean {
    return this.kind !== 'config' && this.kind !== 'auth' && this.kind !== 'not-found';
  }
}

export function kindForStatus(status: number): TmdbErrorKind {
  if (status === 401 || status === 403) return 'auth';
  if (status === 404) return 'not-found';
  if (status === 429) return 'rate-limit';
  return 'server';
}

export type QueryParams = Record<string, string | number | boolean | undefined | null>;

export function buildUrl(path: string, params: QueryParams = {}): string {
  const url = new URL(API_BASE + (path.startsWith('/') ? path : `/${path}`));
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== null && value !== '') {
      url.searchParams.set(key, String(value));
    }
  }
  return url.toString();
}

function token(): string | undefined {
  const value = import.meta.env.VITE_TMDB_API_TOKEN as string | undefined;
  return value?.trim() || undefined;
}

/** GET a TMDB v3 endpoint with the v4 read token. Throws TmdbError on every failure path. */
export async function tmdb<T>(path: string, params?: QueryParams, signal?: AbortSignal): Promise<T> {
  const bearer = token();
  if (!bearer) {
    throw new TmdbError('config', 'No TMDB token is configured. Add VITE_TMDB_API_TOKEN to .env.');
  }

  let response: Response;
  try {
    response = await fetch(buildUrl(path, params), {
      headers: { accept: 'application/json', Authorization: `Bearer ${bearer}` },
      signal,
    });
  } catch (error) {
    if (error instanceof DOMException && error.name === 'AbortError') throw error;
    throw new TmdbError('offline', 'Could not reach TMDB. Check your connection.');
  }

  if (!response.ok) {
    throw new TmdbError(kindForStatus(response.status), `TMDB responded with ${response.status}.`, response.status);
  }
  return (await response.json()) as T;
}
