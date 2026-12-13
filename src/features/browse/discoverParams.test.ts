import { describe, expect, it } from 'vitest';
import { buildDiscoverParams, DISCOVER_DEFAULTS } from './discoverParams';

const TODAY = '2026-12-13';

describe('buildDiscoverParams', () => {
  it('defaults to popularity', () => {
    expect(buildDiscoverParams('movie', DISCOVER_DEFAULTS, 'IN', TODAY)).toEqual({ include_adult: false, sort_by: 'popularity.desc' });
  });

  it('guards rating sorts with a vote floor', () => {
    const params = buildDiscoverParams('movie', { ...DISCOVER_DEFAULTS, sort: 'rating' }, 'IN', TODAY);
    expect(params).toMatchObject({ sort_by: 'vote_average.desc', 'vote_count.gte': 500 });
  });

  it('keeps newest-first to released titles and respects a year range', () => {
    const params = buildDiscoverParams('tv', { ...DISCOVER_DEFAULTS, sort: 'release', from: '2030', to: '2020' }, 'IN', TODAY);
    expect(params.sort_by).toBe('first_air_date.desc');
    expect(params['first_air_date.gte']).toBe('2020-01-01');
    // The year range ends in 2030 but nothing after today is released yet.
    expect(params['first_air_date.lte']).toBe(TODAY);
  });

  it('maps genres, keywords and streaming services', () => {
    const params = buildDiscoverParams('movie', { ...DISCOVER_DEFAULTS, genres: '28,12', keywords: '9715', providers: '8,119', rating: '7' }, 'IN', TODAY);
    expect(params).toMatchObject({
      with_genres: '28,12',
      with_keywords: '9715',
      with_watch_providers: '8|119',
      watch_region: 'IN',
      'vote_average.gte': 7,
      'vote_count.gte': 50,
    });
  });
});
