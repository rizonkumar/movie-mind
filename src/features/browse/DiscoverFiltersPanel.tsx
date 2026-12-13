import { FilterHorizontalIcon, RefreshIcon, Tick02Icon } from '@hugeicons/core-free-icons';
import { useQuery } from '@tanstack/react-query';
import { useId, useState, type ReactNode } from 'react';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Select } from '@/components/ui/Select';
import { Skeleton } from '@/components/ui/Skeleton';
import { TmdbImage } from '@/components/ui/TmdbImage';
import { cx } from '@/lib/cx';
import { parseIds, toggleId } from '@/lib/hooks/useUrlState';
import { regionName } from '@/lib/tmdb/media';
import { tmdbQueries } from '@/lib/tmdb/queries';
import type { MediaType } from '@/lib/tmdb/types';
import { useAppSelector } from '@/store';
import { RATING_OPTIONS, SORT_OPTIONS, yearOptions, type DiscoverFilters } from './discoverParams';

interface PanelProps {
  mediaType: MediaType;
  filters: DiscoverFilters;
  update: (patch: Partial<DiscoverFilters>) => void;
  reset: () => void;
  changed: number;
}

const YEARS = yearOptions();

function FilterGroup({ label, children }: { label: string; children: ReactNode }) {
  return (
    <fieldset className="flex flex-col gap-2">
      <legend className="mb-2 font-mono text-2xs tracking-[0.12em] text-faint uppercase">{label}</legend>
      {children}
    </fieldset>
  );
}

function Chip({ pressed, onClick, children }: { pressed: boolean; onClick: () => void; children: ReactNode }) {
  return (
    <button
      type="button"
      aria-pressed={pressed}
      onClick={onClick}
      className={cx(
        'inline-flex h-8 cursor-pointer items-center gap-1 rounded-sm border px-2.5 text-sm font-medium transition-colors duration-150',
        pressed ? 'border-ink bg-ink text-canvas' : 'border-line-strong text-muted hover:border-ink/40 hover:text-ink',
      )}
    >
      {pressed && <Icon icon={Tick02Icon} size={14} strokeWidth={2.25} />}
      {children}
    </button>
  );
}

export function DiscoverFiltersPanel({ mediaType, filters, update, reset, changed }: PanelProps) {
  const [open, setOpen] = useState(false);
  const panelId = useId();
  const region = useAppSelector((s) => s.prefs.region);
  const genres = useQuery(tmdbQueries.genres(mediaType));
  const providers = useQuery(tmdbQueries.providers(mediaType, region));
  const selectedGenres = parseIds(filters.genres);
  const selectedProviders = parseIds(filters.providers);
  const sorts = SORT_OPTIONS.filter((o) => mediaType === 'movie' || o.value !== 'revenue');

  return (
    <div className="flex flex-col gap-4">
      <div className="flex flex-wrap items-center gap-2 lg:hidden">
        <Button icon={FilterHorizontalIcon} aria-expanded={open} aria-controls={panelId} onClick={() => setOpen((o) => !o)}>
          Filters{changed > 0 ? ` (${changed})` : ''}
        </Button>
        {changed > 0 && (
          <Button variant="ghost" icon={RefreshIcon} onClick={reset}>
            Reset
          </Button>
        )}
      </div>

      <div id={panelId} className={cx('flex-col gap-6 rounded-md border border-line bg-surface p-4 sm:p-5 lg:flex', open ? 'flex' : 'hidden')}>
        <div className="grid grid-cols-2 gap-3 md:grid-cols-4">
          <Select label="Sort by" value={filters.sort} options={sorts} onChange={(v) => update({ sort: v })} />
          <Select
            label="From year"
            value={filters.from}
            options={[{ value: '', label: 'Any' }, ...YEARS]}
            onChange={(v) => update({ from: v })}
          />
          <Select
            label="To year"
            value={filters.to}
            options={[{ value: '', label: 'Any' }, ...YEARS]}
            onChange={(v) => update({ to: v })}
          />
          <Select label="Rating" value={filters.rating} options={RATING_OPTIONS} onChange={(v) => update({ rating: v })} />
        </div>

        <FilterGroup label="Genres · match all selected">
          <div className="flex flex-wrap gap-1.5">
            {genres.isPending
              ? Array.from({ length: 14 }, (_, i) => <Skeleton key={i} className="h-8 w-20" />)
              : genres.data?.map((g) => (
                  <Chip key={g.id} pressed={selectedGenres.includes(g.id)} onClick={() => update({ genres: toggleId(filters.genres, g.id) })}>
                    {g.name}
                  </Chip>
                ))}
            {genres.isError && <p className="text-sm text-danger">Genres failed to load.</p>}
          </div>
        </FilterGroup>

        <FilterGroup label={`Streaming in ${regionName(region)} · any selected`}>
          <div className="flex flex-wrap gap-2">
            {providers.isPending
              ? Array.from({ length: 10 }, (_, i) => <Skeleton key={i} className="size-11" />)
              : providers.data?.map((p) => {
                  const pressed = selectedProviders.includes(p.provider_id);
                  return (
                    <button
                      key={p.provider_id}
                      type="button"
                      aria-pressed={pressed}
                      aria-label={p.provider_name}
                      title={p.provider_name}
                      onClick={() => update({ providers: toggleId(filters.providers, p.provider_id) })}
                      className={cx(
                        'relative size-11 cursor-pointer overflow-hidden rounded-sm border-2 transition-[border-color,opacity] duration-150',
                        pressed ? 'border-accent' : 'border-transparent opacity-80 hover:opacity-100',
                      )}
                    >
                      <TmdbImage path={p.logo_path} alt="" size="w92" />
                    </button>
                  );
                })}
            {providers.isSuccess && providers.data.length === 0 && (
              <p className="text-sm text-muted">TMDB lists no streaming services for this region.</p>
            )}
            {providers.isError && <p className="text-sm text-danger">Streaming services failed to load.</p>}
          </div>
        </FilterGroup>

        {changed > 0 && (
          <div className="hidden lg:block">
            <Button variant="ghost" size="sm" icon={RefreshIcon} onClick={reset}>
              Reset filters
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
