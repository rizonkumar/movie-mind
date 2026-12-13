import { Cancel01Icon, SearchRemoveIcon, Tag01Icon } from '@hugeicons/core-free-icons';
import { useInfiniteQuery, useQuery } from '@tanstack/react-query';
import { Icon } from '@/components/ui/Icon';
import { PageHeader } from '@/components/layout/PageHeader';
import { InfiniteGrid } from '@/components/media/CardGrid';
import { MediaCard, MediaCardSkeleton } from '@/components/media/MediaCard';
import { Button } from '@/components/ui/Button';
import { EmptyState } from '@/components/ui/States';
import { useDocumentTitle } from '@/lib/hooks/useDocumentTitle';
import { parseIds, useUrlState } from '@/lib/hooks/useUrlState';
import { pluralize } from '@/lib/tmdb/media';
import { tmdbQueries } from '@/lib/tmdb/queries';
import type { MediaType } from '@/lib/tmdb/types';
import { useAppSelector } from '@/store';
import { buildDiscoverParams, DISCOVER_DEFAULTS } from './discoverParams';
import { DiscoverFiltersPanel } from './DiscoverFiltersPanel';

interface DiscoverPageProps {
  mediaType: MediaType;
  title: string;
  kicker: string;
}

const today = () => new Date().toISOString().slice(0, 10);

/** A keyword filter arrives from a title page; show its name and let it be removed. */
function KeywordChip({ id, onRemove }: { id: number; onRemove: () => void }) {
  const keyword = useQuery(tmdbQueries.keyword(id));
  return (
    <span className="inline-flex h-8 items-center gap-1.5 rounded-sm border border-ink bg-ink pr-1 pl-2.5 text-sm font-medium text-canvas">
      <Icon icon={Tag01Icon} size={14} />
      {keyword.data?.name ?? 'Keyword'}
      <button type="button" onClick={onRemove} aria-label={`Remove keyword ${keyword.data?.name ?? ''}`} className="grid size-6 cursor-pointer place-items-center rounded-sm hover:bg-canvas/20">
        <Icon icon={Cancel01Icon} size={14} />
      </button>
    </span>
  );
}

/** Movies and Series are the same page: a filterable, shareable, endlessly scrolling discover grid. */
export function DiscoverPage({ mediaType, title, kicker }: DiscoverPageProps) {
  useDocumentTitle(title);
  const region = useAppSelector((s) => s.prefs.region);
  const { values, update, reset, changed } = useUrlState(DISCOVER_DEFAULTS);
  const params = buildDiscoverParams(mediaType, values, region, today());
  const query = useInfiniteQuery(tmdbQueries.discover(mediaType, params));
  const noun = mediaType === 'movie' ? 'film' : 'series';

  return (
    <div className="flex flex-col gap-6">
      <PageHeader
        kicker={kicker}
        title={title}
        note={query.data ? `${pluralize(query.data.total, noun, mediaType === 'movie' ? 'films' : 'series')} match.` : undefined}
      />
      <div className="gutter flex flex-col gap-8">
        <DiscoverFiltersPanel mediaType={mediaType} filters={values} update={update} reset={reset} changed={changed} />
        {values.keywords && (
          <div className="-mt-4 flex flex-wrap gap-2">
            {parseIds(values.keywords).map((id) => (
              <KeywordChip key={id} id={id} onRemove={() => update({ keywords: parseIds(values.keywords).filter((k) => k !== id).join(',') })} />
            ))}
          </div>
        )}
        <InfiniteGrid
          label={title}
          items={query.data?.items ?? []}
          getKey={(item) => item.id}
          renderItem={(item) => <MediaCard item={item} />}
          renderSkeleton={(i) => <MediaCardSkeleton key={i} />}
          isPending={query.isPending}
          stale={query.isPlaceholderData}
          error={query.error}
          onRetry={() => void query.refetch()}
          hasNextPage={query.hasNextPage}
          isFetchingNextPage={query.isFetchingNextPage}
          isFetchNextPageError={query.isFetchNextPageError}
          fetchNextPage={() => void query.fetchNextPage()}
          empty={
            <EmptyState
              icon={SearchRemoveIcon}
              title="No matches"
              action={
                <Button variant="primary" onClick={reset}>
                  Clear filters
                </Button>
              }
            >
              Nothing fits every filter. Loosen the years or rating, or pick fewer genres.
            </EmptyState>
          }
        />
      </div>
    </div>
  );
}
