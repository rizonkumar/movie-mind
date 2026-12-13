import { createSlice, type PayloadAction } from '@reduxjs/toolkit';

export type ThemeMode = 'system' | 'light' | 'dark';

export interface PrefsState {
  theme: ThemeMode;
  /** ISO 3166-1 region used for release dates, certifications and streaming providers. */
  region: string;
  /** Desktop sidebar shrunk to an icon rail. */
  sidebarCollapsed: boolean;
}

export function defaultRegion(): string {
  try {
    const region = new Intl.Locale(navigator.language).maximize().region;
    return region && /^[A-Z]{2}$/.test(region) ? region : 'IN';
  } catch {
    return 'IN';
  }
}

const prefsSlice = createSlice({
  name: 'prefs',
  initialState: (): PrefsState => ({ theme: 'system', region: defaultRegion(), sidebarCollapsed: false }),
  reducers: {
    setTheme(state, { payload }: PayloadAction<ThemeMode>) {
      state.theme = payload;
    },
    setRegion(state, { payload }: PayloadAction<string>) {
      state.region = payload;
    },
    toggleSidebar(state) {
      state.sidebarCollapsed = !state.sidebarCollapsed;
    },
  },
});

export const prefsActions = prefsSlice.actions;
export default prefsSlice.reducer;
