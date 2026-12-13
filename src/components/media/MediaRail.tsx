import type { UseQueryResult } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { LoadingRegion } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/States';
import type { MediaSummary } from '@/lib/tmdb/media';
import { MediaCard, MediaCardSkeleton } from './MediaCard';
import { Rail, RailSection } from './Rail';

interface MediaRailProps {
  title: string;
  note?: ReactNode;
  query: RailQuery;
  seeAll?: string;
  actions?: ReactNode;
  showType?: boolean;
  caption?: (item: MediaSummary) => string | null;
  /** Hide the whole section when the list comes back empty (e.g. no recommendations). */
  hideWhenEmpty?: boolean;
  limit?: number;
}

const SKELETON_COUNT = 8;

/** The parts of a query result a rail reads, so a derived `select` query fits too. */
export type RailQuery = Pick<
  UseQueryResult<MediaSummary[]>,
  'data' | 'isPending' | 'isError' | 'isSuccess' | 'error' | 'refetch' | 'isFetching'
>;

/** A titled row of posters with its own loading, error and empty handling. */
export function MediaRail({ title, note, query, seeAll, actions, showType, caption, hideWhenEmpty, limit = 20 }: MediaRailProps) {
  const items = query.data?.slice(0, limit) ?? [];
  if (hideWhenEmpty && query.isSuccess && items.length === 0) return null;

  const fallback = query.isPending ? (
    <LoadingRegion label={`Loading ${title}`}>
      <Rail label={title}>
        {Array.from({ length: SKELETON_COUNT }, (_, i) => (
          <MediaCardSkeleton key={i} />
        ))}
      </Rail>
    </LoadingRegion>
  ) : query.isError ? (
    <div className="gutter">
      <ErrorState error={query.error} onRetry={() => void query.refetch()} retrying={query.isFetching} />
    </div>
  ) : items.length === 0 ? (
    <p className="gutter text-muted">Nothing to show here yet.</p>
  ) : undefined;

  return (
    <RailSection title={title} note={note} seeAll={seeAll} actions={actions} fallback={fallback}>
      {items.map((item) => (
        <MediaCard key={`${item.mediaType}-${item.id}`} item={item} showType={showType} caption={caption?.(item)} />
      ))}
    </RailSection>
  );
}
