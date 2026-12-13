import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { MediaType } from '@/lib/tmdb/types';

export const LIST_IDS = ['watchlist', 'watched', 'favorites'] as const;
export type ListId = (typeof LIST_IDS)[number];

export interface LibraryItem {
  id: number;
  mediaType: MediaType;
  title: string;
  posterPath: string | null;
  backdropPath: string | null;
  rating: number | null;
  year: number | null;
  /** Minutes: the film's runtime, or every episode of a series. */
  runtime: number | null;
  genres: string[];
  addedAt: number;
}

export type LibraryState = Record<ListId, Record<string, LibraryItem>>;

/** Movies and series share TMDB ids, so every entry is keyed by type and id. */
export const libraryKey = (mediaType: MediaType, id: number) => `${mediaType}:${id}`;

export const emptyLibrary = (): LibraryState => ({ watchlist: {}, watched: {}, favorites: {} });

interface ToggleArgs {
  list: ListId;
  item: Omit<LibraryItem, 'addedAt'>;
  now?: number;
}

const librarySlice = createSlice({
  name: 'library',
  initialState: emptyLibrary,
  reducers: {
    toggle(state, { payload }: PayloadAction<ToggleArgs>) {
      const { list, item, now = Date.now() } = payload;
      const key = libraryKey(item.mediaType, item.id);
      if (state[list][key]) {
        delete state[list][key];
        return;
      }
      state[list][key] = { ...item, addedAt: now };
      // A title is either still to watch or already watched, never both.
      if (list === 'watched') delete state.watchlist[key];
      if (list === 'watchlist') delete state.watched[key];
    },
    replace(_state, { payload }: PayloadAction<LibraryState>) {
      return payload;
    },
    merge(state, { payload }: PayloadAction<LibraryState>) {
      for (const list of LIST_IDS) Object.assign(state[list], payload[list]);
    },
  },
});

export const libraryActions = librarySlice.actions;
export default librarySlice.reducer;
