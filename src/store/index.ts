import { combineReducers, configureStore } from '@reduxjs/toolkit';
import { useDispatch, useSelector } from 'react-redux';
import { writeJson } from '@/lib/storage';
import history from './historySlice';
import library from './librarySlice';
import { loadHistory, loadLibrary, loadPrefs, STORAGE_KEYS } from './persistence';
import prefs from './prefsSlice';

const rootReducer = combineReducers({ library, prefs, history });
export type RootState = ReturnType<typeof rootReducer>;

export function createStore(preloaded?: Partial<RootState>) {
  return configureStore({ reducer: rootReducer, preloadedState: preloaded as RootState | undefined });
}

export type AppStore = ReturnType<typeof createStore>;
export type AppDispatch = AppStore['dispatch'];

export const useAppDispatch = useDispatch.withTypes<AppDispatch>();
export const useAppSelector = useSelector.withTypes<RootState>();

/** The app store, hydrated from localStorage and saving each slice only when it changes. */
export function createPersistedStore(): AppStore {
  const initial = rootReducer(undefined, { type: '@@init' });
  const store = createStore({
    library: loadLibrary(),
    prefs: { ...initial.prefs, ...loadPrefs() },
    history: loadHistory() ?? initial.history,
  });

  let previous = store.getState();
  writeJson(STORAGE_KEYS.library, previous.library);
  store.subscribe(() => {
    const next = store.getState();
    for (const slice of ['library', 'prefs', 'history'] as const) {
      if (next[slice] !== previous[slice]) writeJson(STORAGE_KEYS[slice], next[slice]);
    }
    previous = next;
  });
  return store;
}
