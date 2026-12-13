import { titleOf, yearOf } from '@/lib/tmdb/media';
import type { MediaType, PersonCredit } from '@/lib/tmdb/types';

export interface FilmographyRow {
  key: string;
  id: number;
  mediaType: MediaType;
  title: string;
  year: number | null;
  role: string;
}

/** Credits merged per title (one row even with several jobs), newest first, undated ones on top. */
export function buildFilmography(credits: PersonCredit[], kind: 'cast' | 'crew'): FilmographyRow[] {
  const rows = new Map<string, FilmographyRow>();
  for (const credit of credits) {
    const mediaType: MediaType = credit.media_type === 'tv' ? 'tv' : 'movie';
    const key = `${mediaType}-${credit.id}`;
    const role = (kind === 'cast' ? credit.character : credit.job) || (kind === 'cast' ? 'Self' : 'Crew');
    const existing = rows.get(key);
    if (existing) {
      if (!existing.role.split(', ').includes(role)) existing.role += `, ${role}`;
      continue;
    }
    rows.set(key, {
      key,
      id: credit.id,
      mediaType,
      title: titleOf(credit),
      year: yearOf(credit.release_date || credit.first_air_date),
      role,
    });
  }
  return [...rows.values()].sort((a, b) => (b.year ?? 9999) - (a.year ?? 9999) || a.title.localeCompare(b.title));
}

/** Their best-known work: most-voted titles, skipping talk shows and award broadcasts. */
export function knownFor(credits: PersonCredit[]): PersonCredit[] {
  const seen = new Set<string>();
  return [...credits]
    .filter((c) => c.poster_path && !(c.genre_ids ?? []).some((g) => g === 10767 || g === 10763))
    .sort((a, b) => (b.vote_count ?? 0) - (a.vote_count ?? 0))
    .filter((c) => {
      const key = `${c.media_type}-${c.id}`;
      return seen.has(key) ? false : (seen.add(key), true);
    })
    .slice(0, 16);
}
