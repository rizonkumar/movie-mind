import { createSlice, type PayloadAction } from '@reduxjs/toolkit';
import type { MediaType } from '@/lib/tmdb/types';

export interface ViewedItem {
  id: number;
  mediaType: MediaType | 'person';
  title: string;
  imagePath: string | null;
  year: number | null;
}

export interface HistoryState {
  viewed: ViewedItem[];
  searches: string[];
}

const MAX_VIEWED = 16;
const MAX_SEARCHES = 6;

const historySlice = createSlice({
  name: 'history',
  initialState: (): HistoryState => ({ viewed: [], searches: [] }),
  reducers: {
    viewed(state, { payload }: PayloadAction<ViewedItem>) {
      const rest = state.viewed.filter((v) => !(v.id === payload.id && v.mediaType === payload.mediaType));
      state.viewed = [payload, ...rest].slice(0, MAX_VIEWED);
    },
    searched(state, { payload }: PayloadAction<string>) {
      const query = payload.trim();
      if (!query) return;
      const rest = state.searches.filter((s) => s.toLowerCase() !== query.toLowerCase());
      state.searches = [query, ...rest].slice(0, MAX_SEARCHES);
    },
    clear() {
      return { viewed: [], searches: [] };
    },
  },
});

export const historyActions = historySlice.actions;
export default historySlice.reducer;
