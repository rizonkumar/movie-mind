import { Cancel01Icon, Clock01Icon, Search01Icon } from '@hugeicons/core-free-icons';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useId, useMemo, useRef, useState, type KeyboardEvent } from 'react';
import { useNavigate } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/States';
import { TmdbImage } from '@/components/ui/TmdbImage';
import { cx } from '@/lib/cx';
import { useDebouncedValue } from '@/lib/hooks/useDebouncedValue';
import { mediaTypeOf, titleOf, yearOf } from '@/lib/tmdb/media';
import { tmdbQueries } from '@/lib/tmdb/queries';
import { useAppDispatch, useAppSelector } from '@/store';
import { historyActions } from '@/store/historySlice';

interface Option {
  key: string;
  href: string;
  title: string;
  kind: string;
  meta: string | null;
  imagePath: string | null;
  person: boolean;
}

const KIND_LABEL = { movie: 'Film', tv: 'Series', person: 'Person' } as const;

function useOptions(query: string) {
  const results = useQuery(tmdbQueries.search(query));
  const viewed = useAppSelector((s) => s.history.viewed);

  const options = useMemo<Option[]>(() => {
    if (!query) {
      return viewed.slice(0, 6).map((v) => ({
        key: `${v.mediaType}-${v.id}`,
        href: `/${v.mediaType}/${v.id}`,
        title: v.title,
        kind: KIND_LABEL[v.mediaType],
        meta: v.year ? String(v.year) : null,
        imagePath: v.imagePath,
        person: v.mediaType === 'person',
      }));
    }
    return (results.data?.results ?? []).slice(0, 12).map((item) => {
      const type = mediaTypeOf(item);
      return {
        key: `${type}-${item.id}`,
        href: `/${type}/${item.id}`,
        title: titleOf(item),
        kind: KIND_LABEL[type],
        meta:
          type === 'person'
            ? (item.known_for_department ?? null)
            : (yearOf(item.release_date || item.first_air_date)?.toString() ?? null),
        imagePath: item.poster_path ?? item.profile_path ?? null,
        person: type === 'person',
      };
    });
  }, [query, results.data, viewed]);

  return { options, results };
}

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const ref = useRef<HTMLDialogElement>(null);
  const [text, setText] = useState('');
  const query = useDebouncedValue(text.trim(), 250);
  const { options, results } = useOptions(query);
  // The highlighted row belongs to one query; a new query starts back at the top.
  const [cursor, setCursor] = useState({ query: '', index: 0 });
  const active = cursor.query === query ? cursor.index : 0;
  const setActive = (next: number | ((i: number) => number)) =>
    setCursor({ query, index: typeof next === 'function' ? next(active) : next });
  const navigate = useNavigate();
  const dispatch = useAppDispatch();
  const searches = useAppSelector((s) => s.history.searches);
  const listId = useId();

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (open && !dialog.open) dialog.showModal();
    if (!open && dialog.open) dialog.close();
  }, [open]);

  const choose = (option: Option | undefined) => {
    if (!option) return;
    if (query) dispatch(historyActions.searched(query));
    onClose();
    setText('');
    navigate(option.href);
  };

  const onKeyDown = (event: KeyboardEvent<HTMLInputElement>) => {
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault();
      const step = event.key === 'ArrowDown' ? 1 : -1;
      setActive((i) => (options.length === 0 ? 0 : (i + step + options.length) % options.length));
    } else if (event.key === 'Enter') {
      event.preventDefault();
      choose(options[active]);
    }
  };

  const typing = text.trim() !== query;
  const loading = Boolean(query) && (results.isPending || typing) && options.length === 0;
  const activeId = options[active] ? `${listId}-${options[active].key}` : undefined;

  return (
    <dialog
      ref={ref}
      aria-label="Search"
      onClose={onClose}
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      className="mx-auto mt-[8vh] w-[min(40rem,calc(100vw-1.5rem))] max-w-none overflow-hidden rounded-md border border-line-strong bg-surface p-0 text-ink shadow-pop open:animate-pop"
    >
      <div className="flex items-center gap-3 border-b border-line px-4">
        <Icon icon={Search01Icon} className="shrink-0 text-muted" />
        <label htmlFor={`${listId}-input`} className="sr-only">
          Search films, series and people
        </label>
        <input
          id={`${listId}-input`}
          autoFocus
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={onKeyDown}
          placeholder="Search films, series and people"
          role="combobox"
          aria-expanded={options.length > 0}
          aria-controls={listId}
          aria-activedescendant={activeId}
          autoComplete="off"
          spellCheck={false}
          className="h-14 min-w-0 flex-1 bg-transparent text-base outline-none placeholder:text-faint"
        />
        {text ? (
          <Button variant="ghost" size="iconSm" icon={Cancel01Icon} aria-label="Clear search" onClick={() => setText('')} />
        ) : (
          <kbd className="hidden rounded-sm border border-line px-1.5 py-0.5 font-mono text-2xs text-faint sm:inline">ESC</kbd>
        )}
      </div>

      <div className="max-h-[min(60vh,32rem)] overflow-y-auto p-2">
        {!query && searches.length > 0 && (
          <div className="flex flex-wrap items-center gap-1.5 px-2 pt-1 pb-3">
            <span className="mr-1 font-mono text-2xs tracking-[0.12em] text-faint uppercase">Recent</span>
            {searches.map((s) => (
              <button
                key={s}
                type="button"
                onClick={() => setText(s)}
                className="inline-flex h-7 cursor-pointer items-center gap-1 rounded-sm border border-line px-2 text-xs font-medium text-muted hover:border-line-strong hover:text-ink"
              >
                <Icon icon={Clock01Icon} size={12} />
                {s}
              </button>
            ))}
          </div>
        )}

        {!query && options.length > 0 && (
          <p className="px-2 pb-1 font-mono text-2xs tracking-[0.12em] text-faint uppercase">Recently viewed</p>
        )}

        {loading && (
          <div role="status" className="flex flex-col gap-1">
            <span className="sr-only">Searching</span>
            {Array.from({ length: 5 }, (_, i) => (
              <div key={i} className="flex items-center gap-3 p-2">
                <Skeleton className="h-12 w-8" />
                <div className="flex flex-1 flex-col gap-1.5">
                  <Skeleton className="h-4 w-1/2" />
                  <Skeleton className="h-3 w-1/4" />
                </div>
              </div>
            ))}
          </div>
        )}

        {results.isError && query && <ErrorState error={results.error} onRetry={() => void results.refetch()} />}

        {query && !loading && !typing && results.isSuccess && options.length === 0 && (
          <p className="px-3 py-8 text-center text-muted">
            No matches for <span className="font-semibold text-ink">“{query}”</span>. Try a different spelling.
          </p>
        )}

        {!query && options.length === 0 && searches.length === 0 && (
          <p className="px-3 py-8 text-center text-sm text-muted">Type a title, a series or a name.</p>
        )}

        {options.length > 0 && (
          <ul id={listId} role="listbox" aria-label="Results" className="flex flex-col">
            {options.map((option, index) => (
              <li
                key={option.key}
                id={`${listId}-${option.key}`}
                role="option"
                aria-selected={index === active}
                onMouseMove={() => setActive(index)}
                onClick={() => choose(option)}
                className={cx('flex cursor-pointer items-center gap-3 rounded-sm p-2', index === active && 'bg-raised')}
              >
                <span className={cx('h-12 w-8 shrink-0 overflow-hidden bg-raised', option.person ? 'rounded-full' : 'rounded-sm')}>
                  <TmdbImage path={option.imagePath} alt={option.title} size="w92" fallback={option.person ? 'person' : 'title'} className="[&_span]:hidden [&_svg]:size-3.5" />
                </span>
                <span className="min-w-0 flex-1">
                  <span className="block truncate font-semibold">{option.title}</span>
                  <span className="block truncate font-mono text-xs text-faint">
                    {[option.kind, option.meta].filter(Boolean).join(' · ')}
                  </span>
                </span>
                {index === active && <kbd className="hidden font-mono text-2xs text-faint sm:inline">ENTER</kbd>}
              </li>
            ))}
          </ul>
        )}
      </div>
    </dialog>
  );
}
