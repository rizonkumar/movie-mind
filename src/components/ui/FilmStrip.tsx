import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

function Sprockets() {
  return (
    <div aria-hidden="true" className="flex justify-between gap-2 overflow-hidden px-3 py-2">
      {Array.from({ length: 28 }, (_, i) => (
        <span key={i} className="h-3 w-4 shrink-0 rounded-[2px] bg-canvas" />
      ))}
    </div>
  );
}

/** A frame of 35mm film: sprocket rows above and below whatever it holds. Used for full-page states. */
export function FilmStrip({ children, className }: { children: ReactNode; className?: string }) {
  return (
    <div className={cx('overflow-hidden rounded-md bg-[oklch(0.15_0.006_60)] text-[oklch(0.94_0.012_80)]', className)}>
      <Sprockets />
      <div className="mx-3 rounded-sm bg-white/5 px-6 py-10 sm:px-10 sm:py-14">{children}</div>
      <Sprockets />
    </div>
  );
}
