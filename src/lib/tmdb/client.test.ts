import { describe, expect, it } from 'vitest';
import { buildUrl, kindForStatus, TmdbError } from './client';

describe('tmdb client', () => {
  it('drops empty params and encodes the rest', () => {
    const url = new URL(buildUrl('/discover/movie', { page: 2, with_genres: '28,12', region: '', missing: undefined, adult: false }));
    expect(url.pathname).toBe('/3/discover/movie');
    expect(url.searchParams.get('page')).toBe('2');
    expect(url.searchParams.get('with_genres')).toBe('28,12');
    expect(url.searchParams.get('adult')).toBe('false');
    expect(url.searchParams.has('region')).toBe(false);
    expect(url.searchParams.has('missing')).toBe(false);
  });

  it.each([
    [401, 'auth'],
    [404, 'not-found'],
    [429, 'rate-limit'],
    [503, 'server'],
  ])('maps HTTP %i to %s', (status, kind) => {
    expect(kindForStatus(status)).toBe(kind);
  });

  it('only retries errors a retry can fix', () => {
    expect(new TmdbError('server', 'x').retryable).toBe(true);
    expect(new TmdbError('offline', 'x').retryable).toBe(true);
    expect(new TmdbError('not-found', 'x').retryable).toBe(false);
    expect(new TmdbError('config', 'x').retryable).toBe(false);
  });
});
