import { describe, expect, it } from 'vitest';
import { buildFilmography } from './filmography';

describe('buildFilmography', () => {
  it('merges jobs per title and lists undated work first, then newest', () => {
    const rows = buildFilmography(
      [
        { id: 1, credit_id: 'a', media_type: 'movie', title: 'Old', release_date: '2001-01-01', job: 'Director' },
        { id: 1, credit_id: 'b', media_type: 'movie', title: 'Old', release_date: '2001-01-01', job: 'Writer' },
        { id: 2, credit_id: 'c', media_type: 'movie', title: 'Next', job: 'Director' },
        { id: 3, credit_id: 'd', media_type: 'tv', name: 'Show', first_air_date: '2019-05-01', job: 'Producer' },
      ],
      'crew',
    );
    expect(rows.map((r) => [r.title, r.year, r.role])).toEqual([
      ['Next', null, 'Director'],
      ['Show', 2019, 'Producer'],
      ['Old', 2001, 'Director, Writer'],
    ]);
  });
});
