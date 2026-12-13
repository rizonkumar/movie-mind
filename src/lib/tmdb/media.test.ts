import { describe, expect, it } from 'vitest';
import { ageOn, certificationOf, formatMoney, formatRuntime, pickTrailer, toSummaries, toSummary } from './media';

describe('media helpers', () => {
  it('normalises films and series into one shape', () => {
    expect(toSummary({ id: 1, title: 'Dune', release_date: '2021-09-15', vote_average: 7.8, vote_count: 10 })).toMatchObject({
      mediaType: 'movie',
      title: 'Dune',
      year: 2021,
      rating: 7.8,
    });
    expect(toSummary({ id: 2, name: 'Severance', first_air_date: '2022-02-18' }, 'tv')).toMatchObject({ mediaType: 'tv', year: 2022, rating: null });
  });

  it('drops people and repeats from mixed lists, keeping movie and tv with the same id', () => {
    const items = toSummaries([
      { id: 1, media_type: 'movie', title: 'A' },
      { id: 1, media_type: 'movie', title: 'A again' },
      { id: 1, media_type: 'tv', name: 'A series' },
      { id: 9, media_type: 'person', name: 'Someone' },
    ]);
    expect(items.map((i) => `${i.mediaType}:${i.title}`)).toEqual(['movie:A', 'tv:A series']);
  });

  it('formats runtimes and money', () => {
    expect(formatRuntime(166)).toBe('2h 46m');
    expect(formatRuntime(45)).toBe('45m');
    expect(formatRuntime(120)).toBe('2h');
    expect(formatRuntime(0)).toBeNull();
    expect(formatMoney(190_000_000)).toBe('$190M');
    expect(formatMoney(0)).toBeNull();
  });

  it('prefers an official YouTube trailer', () => {
    const pick = pickTrailer([
      { key: 'a', site: 'YouTube', type: 'Teaser' },
      { key: 'b', site: 'Vimeo', type: 'Trailer', official: true },
      { key: 'c', site: 'YouTube', type: 'Trailer' },
      { key: 'd', site: 'YouTube', type: 'Trailer', official: true },
    ]);
    expect(pick?.key).toBe('d');
    expect(pickTrailer([])).toBeNull();
  });

  it('reads the regional certification and falls back to the US', () => {
    const detail = {
      id: 1,
      release_dates: {
        results: [
          { iso_3166_1: 'US', release_dates: [{ certification: 'PG-13', type: 3, release_date: '2024-03-01' }] },
          { iso_3166_1: 'IN', release_dates: [{ certification: 'UA', type: 3, release_date: '2024-03-01' }] },
        ],
      },
    };
    expect(certificationOf(detail, 'IN')).toBe('UA');
    expect(certificationOf(detail, 'FR')).toBe('PG-13');
  });

  it('computes age before and after the birthday', () => {
    expect(ageOn('1990-06-15', '2020-06-14')).toBe(29);
    expect(ageOn('1990-06-15', '2020-06-15')).toBe(30);
  });
});
