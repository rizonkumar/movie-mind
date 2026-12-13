import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { useInfiniteSentinel } from '@/lib/hooks/useInfiniteSentinel';
import { LoadingRegion } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/States';

export const GRID = 'grid grid-cols-2 gap-x-3 gap-y-6 sm:grid-cols-3 sm:gap-x-4 md:grid-cols-4 lg:grid-cols-5 2xl:grid-cols-6';

interface InfiniteGridProps<T> {
  items: T[];
  renderItem: (item: T) => ReactNode;
  getKey: (item: T) => string | number;
  renderSkeleton: (index: number) => ReactNode;
  isPending: boolean;
  error: unknown;
  onRetry: () => void;
  hasNextPage: boolean;
  isFetchingNextPage: boolean;
  fetchNextPage: () => void;
  /** Error from a later page: keep what loaded and show the error under it. */
  isFetchNextPageError?: boolean;
  empty: ReactNode;
  /** Dim the grid while new filters load over old results. */
  stale?: boolean;
  label: string;
}

const PAGE_SKELETONS = 12;

/** A poster grid that loads the next page as you near the end, with skeleton, error and empty states. */
export function InfiniteGrid<T>(props: InfiniteGridProps<T>) {
  const { items, renderItem, getKey, renderSkeleton, isPending, error, onRetry, hasNextPage, isFetchingNextPage, fetchNextPage, isFetchNextPageError, empty, stale, label } = props;
  const sentinel = useInfiniteSentinel<HTMLDivElement>({
    hasMore: hasNextPage && !isFetchNextPageError,
    loading: isFetchingNextPage,
    onLoadMore: fetchNextPage,
  });

  if (isPending) {
    return (
      <LoadingRegion label={`Loading ${label}`} className={GRID}>
        {Array.from({ length: PAGE_SKELETONS }, (_, i) => renderSkeleton(i))}
      </LoadingRegion>
    );
  }

  if (error && items.length === 0) return <ErrorState error={error} onRetry={onRetry} size="page" />;
  if (items.length === 0) return <>{empty}</>;

  return (
    <div className="flex flex-col gap-8">
      <ul aria-label={label} className={cx(GRID, 'transition-opacity duration-200', stale && 'opacity-55')}>
        {items.map((item) => (
          <li key={getKey(item)}>{renderItem(item)}</li>
        ))}
        {isFetchingNextPage &&
          Array.from({ length: 6 }, (_, i) => <li key={`sk-${i}`}>{renderSkeleton(i)}</li>)}
      </ul>
      {isFetchNextPageError && <ErrorState error={error} onRetry={fetchNextPage} />}
      {!hasNextPage && items.length > 12 && (
        <p className="text-center font-mono text-xs tracking-[0.12em] text-faint uppercase">End of reel</p>
      )}
      <div ref={sentinel} aria-hidden="true" />
    </div>
  );
}
