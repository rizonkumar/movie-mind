import type { LibraryItem, LibraryState } from '@/store/librarySlice';

export const LIBRARY_SORTS = [
  { value: 'added', label: 'Recently added' },
  { value: 'title', label: 'Title A–Z' },
  { value: 'rating', label: 'Highest rated' },
  { value: 'year', label: 'Newest release' },
] as const;
export type LibrarySort = (typeof LIBRARY_SORTS)[number]['value'];

export function sortItems(items: LibraryItem[], sort: LibrarySort): LibraryItem[] {
  const copy = [...items];
  switch (sort) {
    case 'title':
      return copy.sort((a, b) => a.title.localeCompare(b.title));
    case 'rating':
      return copy.sort((a, b) => (b.rating ?? 0) - (a.rating ?? 0));
    case 'year':
      return copy.sort((a, b) => (b.year ?? 0) - (a.year ?? 0));
    default:
      return copy.sort((a, b) => b.addedAt - a.addedAt);
  }
}

export interface LibraryStats {
  watchedCount: number;
  hoursWatched: number;
  topGenre: string | null;
  films: number;
  series: number;
}

export function libraryStats(library: LibraryState): LibraryStats {
  const watched = Object.values(library.watched);
  const minutes = watched.reduce((sum, item) => sum + (item.runtime ?? 0), 0);
  const all = new Map<string, LibraryItem>();
  for (const list of Object.values(library)) for (const [key, item] of Object.entries(list)) all.set(key, item);

  const genreCounts = new Map<string, number>();
  for (const item of all.values()) for (const g of item.genres) genreCounts.set(g, (genreCounts.get(g) ?? 0) + 1);
  const topGenre = [...genreCounts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0] ?? null;

  const items = [...all.values()];
  return {
    watchedCount: watched.length,
    hoursWatched: Math.round(minutes / 60),
    topGenre,
    films: items.filter((i) => i.mediaType === 'movie').length,
    series: items.filter((i) => i.mediaType === 'tv').length,
  };
}

export const EXPORT_VERSION = 1;

export function isLibraryExport(value: unknown): value is { version: number; library: LibraryState } {
  if (typeof value !== 'object' || value === null) return false;
  const v = value as { version?: unknown; library?: Record<string, unknown> };
  return (
    v.version === EXPORT_VERSION &&
    typeof v.library === 'object' &&
    v.library !== null &&
    ['watchlist', 'watched', 'favorites'].every((k) => typeof v.library?.[k] === 'object' && v.library[k] !== null)
  );
}
