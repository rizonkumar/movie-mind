import { ReelMark } from '@/components/layout/Logo';
import { Skeleton } from '@/components/ui/Skeleton';

/** Shown for the instant between first paint and the first route's code arriving. */
export function BootSkeleton() {
  return (
    <div role="status" aria-busy="true" className="flex min-h-dvh">
      <span className="sr-only">Loading Movie Mind</span>
      <div className="hidden w-60 shrink-0 flex-col gap-6 border-r border-line bg-surface px-4 py-6 lg:flex">
        <ReelMark />
        <Skeleton className="h-10 w-full" />
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} className="h-6 w-3/4" />
        ))}
      </div>
      <div className="flex-1">
        <Skeleton className="h-[min(78svh,44rem)] min-h-[30rem] w-full rounded-none" />
      </div>
    </div>
  );
}
