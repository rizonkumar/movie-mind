import { beforeEach, describe, expect, it } from 'vitest';
import { libraryStats } from '@/features/library/libraryStats';
import reducer, { emptyLibrary, libraryActions, type LibraryItem } from './librarySlice';
import { loadLibrary, STORAGE_KEYS } from './persistence';

const item = (over: Partial<LibraryItem> = {}): Omit<LibraryItem, 'addedAt'> => ({
  id: 1,
  mediaType: 'movie',
  title: 'Dune',
  posterPath: null,
  backdropPath: null,
  rating: 8,
  year: 2021,
  runtime: 155,
  genres: ['Science Fiction'],
  ...over,
});

describe('library slice', () => {
  it('keeps a film and a series with the same id apart', () => {
    let state = reducer(emptyLibrary(), libraryActions.toggle({ list: 'favorites', item: item() }));
    state = reducer(state, libraryActions.toggle({ list: 'favorites', item: item({ mediaType: 'tv', title: 'Dune: Prophecy' }) }));
    expect(Object.keys(state.favorites).sort()).toEqual(['movie:1', 'tv:1']);
  });

  it('moves a title between watchlist and watched', () => {
    let state = reducer(emptyLibrary(), libraryActions.toggle({ list: 'watchlist', item: item() }));
    state = reducer(state, libraryActions.toggle({ list: 'watched', item: item() }));
    expect(state.watchlist).toEqual({});
    expect(Object.keys(state.watched)).toEqual(['movie:1']);
    state = reducer(state, libraryActions.toggle({ list: 'watched', item: item() }));
    expect(state.watched).toEqual({});
  });

  it('totals hours watched and finds the top genre', () => {
    let state = reducer(emptyLibrary(), libraryActions.toggle({ list: 'watched', item: item({ runtime: 125 }) }));
    state = reducer(state, libraryActions.toggle({ list: 'watched', item: item({ id: 2, runtime: 55, genres: ['Drama', 'Science Fiction'] }) }));
    expect(libraryStats(state)).toMatchObject({ watchedCount: 2, hoursWatched: 3, topGenre: 'Science Fiction', films: 2 });
  });
});

describe('library persistence', () => {
  beforeEach(() => localStorage.clear());

  it('migrates the 1.x format once and removes the old keys', () => {
    localStorage.setItem('watchlist', JSON.stringify({ 42: { id: 42, name: 'Severance', media_type: 'tv', first_air_date: '2022-02-18' } }));
    const library = loadLibrary();
    expect(library.watchlist['tv:42']).toMatchObject({ title: 'Severance', year: 2022, mediaType: 'tv' });
    expect(localStorage.getItem('watchlist')).toBeNull();
  });

  it('prefers the saved 2.x library', () => {
    const saved = emptyLibrary();
    localStorage.setItem(STORAGE_KEYS.library, JSON.stringify(saved));
    localStorage.setItem('watchlist', JSON.stringify({ 1: { id: 1, title: 'Old' } }));
    expect(loadLibrary()).toEqual(saved);
  });
});
