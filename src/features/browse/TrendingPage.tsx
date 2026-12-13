import { FireIcon } from '@hugeicons/core-free-icons';
import { useInfiniteQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/layout/PageHeader';
import { InfiniteGrid } from '@/components/media/CardGrid';
import { MediaCard, MediaCardSkeleton } from '@/components/media/MediaCard';
import { Segmented } from '@/components/ui/Segmented';
import { EmptyState } from '@/components/ui/States';
import { useDocumentTitle } from '@/lib/hooks/useDocumentTitle';
import { useUrlState } from '@/lib/hooks/useUrlState';
import { tmdbQueries, type TrendingMedia, type TrendingWindow } from '@/lib/tmdb/queries';

const DEFAULTS = { type: 'all', window: 'day' };
const TYPES = [
  { value: 'all', label: 'All' },
  { value: 'movie', label: 'Films' },
  { value: 'tv', label: 'Series' },
] as const;
const WINDOWS = [
  { value: 'day', label: 'Today' },
  { value: 'week', label: 'This week' },
] as const;

export default function TrendingPage() {
  useDocumentTitle('Trending');
  const { values, update } = useUrlState(DEFAULTS);
  const type = (TYPES.some((t) => t.value === values.type) ? values.type : 'all') as TrendingMedia;
  const window = (values.window === 'week' ? 'week' : 'day') as TrendingWindow;
  const query = useInfiniteQuery(tmdbQueries.trendingInfinite(type, window));

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        kicker="What everyone is watching"
        title="Trending"
        actions={
          <>
            <Segmented label="Type" value={type} options={TYPES} onChange={(v) => update({ type: v })} />
            <Segmented label="Period" value={window} options={WINDOWS} onChange={(v) => update({ window: v })} />
          </>
        }
      />
      <div className="gutter">
        <InfiniteGrid
          label="Trending titles"
          items={query.data?.items ?? []}
          getKey={(item) => `${item.mediaType}-${item.id}`}
          renderItem={(item) => <MediaCard item={item} showType={type === 'all'} />}
          renderSkeleton={(i) => <MediaCardSkeleton key={i} />}
          isPending={query.isPending}
          error={query.error}
          onRetry={() => void query.refetch()}
          hasNextPage={query.hasNextPage}
          isFetchingNextPage={query.isFetchingNextPage}
          isFetchNextPageError={query.isFetchNextPageError}
          fetchNextPage={() => void query.fetchNextPage()}
          empty={<EmptyState icon={FireIcon} title="Nothing trending" />}
        />
      </div>
    </div>
  );
}
