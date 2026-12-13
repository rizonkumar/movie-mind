import { Bookmark02Icon, Download04Icon, Upload04Icon } from '@hugeicons/core-free-icons';
import { useRef, useState, type ChangeEvent } from 'react';
import { NavLink, Navigate, useParams } from 'react-router';
import { PageHeader } from '@/components/layout/PageHeader';
import { GRID } from '@/components/media/CardGrid';
import { MediaCard } from '@/components/media/MediaCard';
import { Button, ButtonLink } from '@/components/ui/Button';
import { Select } from '@/components/ui/Select';
import { Slate } from '@/components/ui/Slate';
import { EmptyState } from '@/components/ui/States';
import { cx } from '@/lib/cx';
import { useDocumentTitle } from '@/lib/hooks/useDocumentTitle';
import { formatDate } from '@/lib/tmdb/media';
import { useAppDispatch, useAppSelector } from '@/store';
import { libraryActions, LIST_IDS, type LibraryItem, type ListId } from '@/store/librarySlice';
import { EXPORT_VERSION, isLibraryExport, LIBRARY_SORTS, libraryStats, sortItems, type LibrarySort } from './libraryStats';

const LIST_COPY: Record<ListId, { label: string; empty: string; hint: string }> = {
  watchlist: { label: 'Watchlist', empty: 'Nothing queued yet', hint: 'Press Watchlist on any film or series to save it for later.' },
  watched: { label: 'Watched', empty: 'No history yet', hint: 'Mark titles as watched to track what you have seen and how long you spent.' },
  favorites: { label: 'Favourites', empty: 'No favourites yet', hint: 'Heart the titles you love. They also tune the picks on your home page.' },
};

const toSummary = (item: LibraryItem) => ({
  id: item.id,
  mediaType: item.mediaType,
  title: item.title,
  posterPath: item.posterPath,
  backdropPath: item.backdropPath,
  rating: item.rating,
  voteCount: 0,
  year: item.year,
  date: null,
  overview: '',
  genreIds: [],
});

function useBackup() {
  const library = useAppSelector((s) => s.library);
  const dispatch = useAppDispatch();
  const [message, setMessage] = useState<{ tone: 'ok' | 'error'; text: string } | null>(null);

  const exportLibrary = () => {
    const blob = new Blob([JSON.stringify({ version: EXPORT_VERSION, exportedAt: new Date().toISOString(), library }, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const a = Object.assign(document.createElement('a'), { href: url, download: `movie-mind-library-${new Date().toISOString().slice(0, 10)}.json` });
    a.click();
    URL.revokeObjectURL(url);
  };

  const importLibrary = async (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (!file) return;
    try {
      const data: unknown = JSON.parse(await file.text());
      if (!isLibraryExport(data)) throw new Error('not a Movie Mind export');
      dispatch(libraryActions.merge(data.library));
      const count = LIST_IDS.reduce((n, list) => n + Object.keys(data.library[list]).length, 0);
      setMessage({ tone: 'ok', text: `Imported ${count} entries and merged them into your library.` });
    } catch {
      setMessage({ tone: 'error', text: 'That file is not a Movie Mind library export, so nothing was changed.' });
    }
  };

  return { exportLibrary, importLibrary, message };
}

export default function LibraryPage() {
  const { list = 'watchlist' } = useParams();
  const library = useAppSelector((s) => s.library);
  const [sort, setSort] = useState<LibrarySort>('added');
  const fileInput = useRef<HTMLInputElement>(null);
  const backup = useBackup();
  const valid = (LIST_IDS as readonly string[]).includes(list);
  const listId = (valid ? list : 'watchlist') as ListId;
  useDocumentTitle(LIST_COPY[listId].label);
  if (!valid) return <Navigate to="/library" replace />;

  const items = sortItems(Object.values(library[listId]), sort);
  const stats = libraryStats(library);
  const copy = LIST_COPY[listId];
  const total = LIST_IDS.reduce((n, l) => n + Object.keys(library[l]).length, 0);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="Saved on this device"
        title="Your library"
        actions={
          <>
            <Button size="sm" icon={Download04Icon} onClick={backup.exportLibrary} disabled={total === 0}>
              Export
            </Button>
            <Button size="sm" icon={Upload04Icon} onClick={() => fileInput.current?.click()}>
              Import
            </Button>
            <input ref={fileInput} type="file" accept="application/json,.json" className="hidden" onChange={(e) => void backup.importLibrary(e)} aria-label="Import library file" />
          </>
        }
      />

      <div className="gutter flex flex-col gap-6">
        {backup.message && (
          <p role="status" className={cx('rounded-sm border px-3 py-2 text-sm', backup.message.tone === 'ok' ? 'border-ok/40 text-ok' : 'border-danger/40 text-danger')}>
            {backup.message.text}
          </p>
        )}

        <Slate
          cells={[
            { label: 'Films', value: stats.films },
            { label: 'Series', value: stats.series },
            { label: 'Watched', value: stats.watchedCount },
            { label: 'Hours', value: stats.hoursWatched },
            { label: 'Top genre', value: stats.topGenre ?? '—' },
          ]}
        />

        <div className="flex flex-wrap items-end justify-between gap-4 border-b border-line">
          <nav aria-label="Lists" className="-mb-px flex gap-1 overflow-x-auto no-scrollbar">
            {LIST_IDS.map((id) => (
              <NavLink
                key={id}
                to={`/library/${id}`}
                end
                className={({ isActive }) =>
                  cx(
                    'inline-flex h-11 items-center gap-2 border-b-2 px-3 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors',
                    isActive || (id === 'watchlist' && list === 'watchlist') ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink',
                  )
                }
              >
                {LIST_COPY[id].label}
                <span className="font-mono text-xs text-faint tabular-nums">{Object.keys(library[id]).length}</span>
              </NavLink>
            ))}
          </nav>
          {items.length > 1 && (
            <Select label="Sort" hideLabel value={sort} options={LIBRARY_SORTS} onChange={(v) => setSort(v as LibrarySort)} className="mb-2 w-48" />
          )}
        </div>

        {items.length === 0 ? (
          <EmptyState
            icon={Bookmark02Icon}
            title={copy.empty}
            action={
              <ButtonLink to="/movies" variant="primary">
                Find something to watch
              </ButtonLink>
            }
          >
            {copy.hint}
          </EmptyState>
        ) : (
          <ul className={GRID} aria-label={copy.label}>
            {items.map((item) => (
              <li key={`${item.mediaType}-${item.id}`}>
                <MediaCard
                  item={toSummary(item)}
                  showType
                  caption={item.addedAt ? `Added ${formatDate(new Date(item.addedAt).toISOString().slice(0, 10), 'short')}` : undefined}
                />
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
