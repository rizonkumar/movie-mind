import type { UseQueryResult } from '@tanstack/react-query';
import { Link } from 'react-router';
import { LoadingRegion, Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/States';
import { TmdbImage } from '@/components/ui/TmdbImage';
import { mediaPath, type MediaSummary } from '@/lib/tmdb/media';
import { Rail, RailSection } from './Rail';

const ITEM = 'w-[60vw] max-w-[15rem] sm:w-[14rem]';

/** A ranked top ten: oversized outlined numerals beside each poster, the order is the content. */
export function RankedRail({ title, note, query }: { title: string; note?: string; query: UseQueryResult<MediaSummary[]> }) {
  const items = query.data?.slice(0, 10) ?? [];
  const fallback = query.isPending ? (
    <LoadingRegion label={`Loading ${title}`}>
      <Rail label={title} itemClass={ITEM}>
        {Array.from({ length: 6 }, (_, i) => (
          <div key={i} className="flex items-end gap-1">
            <Skeleton className="h-24 w-14" />
            <Skeleton className="aspect-[2/3] flex-1 rounded-md" />
          </div>
        ))}
      </Rail>
    </LoadingRegion>
  ) : query.isError ? (
    <div className="gutter">
      <ErrorState error={query.error} onRetry={() => void query.refetch()} />
    </div>
  ) : undefined;

  return (
    <RailSection title={title} note={note} itemClass={ITEM} fallback={fallback}>
      {items.map((item, i) => (
        <Link key={item.id} to={mediaPath(item)} className="group flex items-end outline-none" aria-label={`${i + 1}. ${item.title}`}>
          <span
            aria-hidden="true"
            className="-mr-3 font-display text-[7.5rem] leading-[0.72] font-black text-canvas [-webkit-text-stroke:2px_var(--line-strong)] transition-[-webkit-text-stroke-color] group-hover:[-webkit-text-stroke-color:var(--accent)]"
          >
            {i + 1}
          </span>
          <span className="relative aspect-[2/3] flex-1 overflow-hidden rounded-md border border-line transition-[border-color,transform] duration-200 group-hover:-translate-y-0.5 group-hover:border-accent group-focus-visible:outline-2 group-focus-visible:outline-accent">
            <TmdbImage path={item.posterPath} alt={item.title} size="w342" />
          </span>
        </Link>
      ))}
    </RailSection>
  );
}
