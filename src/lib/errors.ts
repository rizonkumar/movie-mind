import { TmdbError, type TmdbErrorKind } from './tmdb/client';

export interface ErrorCopy {
  title: string;
  detail: string;
  retryable: boolean;
  kind: TmdbErrorKind | 'unknown';
}

const COPY: Record<TmdbErrorKind, Omit<ErrorCopy, 'retryable' | 'kind'>> = {
  config: {
    title: 'No TMDB token',
    detail: 'Add VITE_TMDB_API_TOKEN to your .env file and restart the dev server.',
  },
  offline: { title: 'You seem to be offline', detail: 'Check your connection, then try again.' },
  auth: { title: 'TMDB rejected the request', detail: 'The API token is missing, expired or wrong.' },
  'not-found': { title: 'Nothing here', detail: 'TMDB has no record of this. It may have been removed.' },
  'rate-limit': { title: 'Too many requests', detail: 'TMDB asked us to slow down. Wait a moment and retry.' },
  server: { title: 'TMDB is having trouble', detail: 'The request failed on their side. Try again shortly.' },
};

export function describeError(error: unknown): ErrorCopy {
  if (error instanceof TmdbError) {
    return { ...COPY[error.kind], retryable: error.retryable, kind: error.kind };
  }
  return {
    title: 'Something went wrong',
    detail: error instanceof Error ? error.message : 'An unexpected error stopped this from loading.',
    retryable: true,
    kind: 'unknown',
  };
}
