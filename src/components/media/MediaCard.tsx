import { StarIcon } from '@hugeicons/core-free-icons';
import { Link } from 'react-router';
import { Icon } from '@/components/ui/Icon';
import { Skeleton } from '@/components/ui/Skeleton';
import { TmdbImage } from '@/components/ui/TmdbImage';
import { cx } from '@/lib/cx';
import { formatRating, mediaPath, POSTER_SIZES, type MediaSummary } from '@/lib/tmdb/media';

interface MediaCardProps {
  item: MediaSummary;
  /** Shown under the title instead of the year, e.g. a character name or release date. */
  caption?: string | null;
  showType?: boolean;
  className?: string;
}

export function MediaCard({ item, caption, showType, className }: MediaCardProps) {
  const rating = formatRating(item.rating);
  const meta = caption ?? [item.year, showType ? (item.mediaType === 'tv' ? 'Series' : 'Film') : null].filter(Boolean).join(' · ');
  return (
    <Link to={mediaPath(item)} className={cx('group flex flex-col gap-2.5 outline-none', className)}>
      <div className="relative aspect-[2/3] overflow-hidden rounded-md border border-line bg-raised transition-[border-color,transform] duration-200 ease-out group-hover:-translate-y-0.5 group-hover:border-accent group-focus-visible:border-accent group-focus-visible:outline-2 group-focus-visible:outline-accent">
        <TmdbImage path={item.posterPath} alt={item.title} size="w342" srcSetSizes={['w185', 'w342', 'w500']} sizes={POSTER_SIZES} />
        {rating && (
          <span className="absolute top-2 left-2 inline-flex items-center gap-1 rounded-sm bg-black/70 px-1.5 py-0.5 font-mono text-xs font-medium text-white tabular-nums backdrop-blur-sm">
            <Icon icon={StarIcon} size={12} strokeWidth={2.25} className="text-accent" />
            {rating}
          </span>
        )}
      </div>
      <div className="min-w-0 px-0.5">
        <p className="line-clamp-2 text-[0.9375rem] leading-snug font-semibold text-ink group-hover:text-accent-ink">
          {item.title}
        </p>
        {meta && <p className="mt-0.5 truncate font-mono text-xs text-faint tabular-nums">{meta}</p>}
      </div>
    </Link>
  );
}

export function MediaCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cx('flex flex-col gap-2.5', className)}>
      <Skeleton className="aspect-[2/3] w-full rounded-md" />
      <div className="flex flex-col gap-1.5 px-0.5">
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-3 w-1/3" />
      </div>
    </div>
  );
}
