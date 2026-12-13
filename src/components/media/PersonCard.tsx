import { Link } from 'react-router';
import { Skeleton } from '@/components/ui/Skeleton';
import { TmdbImage } from '@/components/ui/TmdbImage';
import { cx } from '@/lib/cx';

interface PersonCardProps {
  id: number;
  name: string;
  profilePath: string | null;
  caption?: string | null;
  className?: string;
}

export function PersonCard({ id, name, profilePath, caption, className }: PersonCardProps) {
  return (
    <Link to={`/person/${id}`} className={cx('group flex flex-col gap-2.5 outline-none', className)}>
      <div className="aspect-[4/5] overflow-hidden rounded-md border border-line bg-raised transition-[border-color,transform] duration-200 ease-out group-hover:-translate-y-0.5 group-hover:border-accent group-focus-visible:outline-2 group-focus-visible:outline-accent">
        <TmdbImage path={profilePath} alt={name} size="w185" fallback="person" />
      </div>
      <div className="min-w-0 px-0.5">
        <p className="truncate text-[0.9375rem] font-semibold text-ink group-hover:text-accent-ink">{name}</p>
        {caption && <p className="line-clamp-2 text-xs text-muted">{caption}</p>}
      </div>
    </Link>
  );
}

export function PersonCardSkeleton({ className }: { className?: string }) {
  return (
    <div className={cx('flex flex-col gap-2.5', className)}>
      <Skeleton className="aspect-[4/5] w-full rounded-md" />
      <Skeleton className="h-4 w-3/4" />
      <Skeleton className="h-3 w-1/2" />
    </div>
  );
}
