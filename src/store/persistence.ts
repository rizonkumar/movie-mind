import { readJson, removeKey } from '@/lib/storage';
import type { MediaType } from '@/lib/tmdb/types';
import type { HistoryState } from './historySlice';
import { emptyLibrary, libraryKey, LIST_IDS, type LibraryItem, type LibraryState } from './librarySlice';
import type { PrefsState } from './prefsSlice';

export const STORAGE_KEYS = {
  library: 'mm:library',
  prefs: 'mm:prefs',
  history: 'mm:history',
} as const;

/** Shape the 1.x app saved under "favorites", "watchlist" and "watched", keyed by bare TMDB id. */
interface LegacyItem {
  id: number;
  title?: string;
  name?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  release_date?: string | null;
  first_air_date?: string | null;
  media_type?: MediaType;
}

function fromLegacy(item: LegacyItem): LibraryItem {
  const mediaType = item.media_type === 'tv' ? 'tv' : 'movie';
  const date = item.release_date || item.first_air_date;
  return {
    id: item.id,
    mediaType,
    title: item.title || item.name || 'Untitled',
    posterPath: item.poster_path ?? null,
    backdropPath: item.backdrop_path ?? null,
    rating: item.vote_average ?? null,
    year: date ? Number(date.slice(0, 4)) || null : null,
    runtime: null,
    genres: [],
    addedAt: 0,
  };
}

function isLibraryState(value: unknown): value is LibraryState {
  return (
    typeof value === 'object' &&
    value !== null &&
    LIST_IDS.every((list) => typeof (value as Record<string, unknown>)[list] === 'object')
  );
}

/** Reads the saved library, moving data saved by the old app into the new keyed format once. */
export function loadLibrary(): LibraryState {
  const saved = readJson<unknown>(STORAGE_KEYS.library);
  if (isLibraryState(saved)) return saved;

  const library = emptyLibrary();
  let migrated = false;
  for (const list of LIST_IDS) {
    const legacy = readJson<Record<string, LegacyItem>>(list);
    if (!legacy || typeof legacy !== 'object') continue;
    for (const item of Object.values(legacy)) {
      if (typeof item?.id !== 'number') continue;
      const next = fromLegacy(item);
      library[list][libraryKey(next.mediaType, next.id)] = next;
      migrated = true;
    }
    removeKey(list);
  }
  return migrated ? library : emptyLibrary();
}

export function loadPrefs(): Partial<PrefsState> | undefined {
  return readJson<Partial<PrefsState>>(STORAGE_KEYS.prefs);
}

export function loadHistory(): HistoryState | undefined {
  const saved = readJson<HistoryState>(STORAGE_KEYS.history);
  return saved && Array.isArray(saved.viewed) && Array.isArray(saved.searches) ? saved : undefined;
}
