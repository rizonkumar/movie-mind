import { Link } from 'react-router';
import { cx } from '@/lib/cx';

/** The reel mark: an amber reel with five holes, drawn to match public/logo.svg. */
export function ReelMark({ className }: { className?: string }) {
  const holes = [-90, -18, 54, 126, 198].map((deg) => {
    const rad = (deg * Math.PI) / 180;
    return { cx: 12 + 5.1 * Math.cos(rad), cy: 12 + 5.1 * Math.sin(rad) };
  });
  return (
    <svg viewBox="0 0 24 24" className={cx('size-7', className)} aria-hidden="true">
      <circle cx="12" cy="12" r="11" className="fill-accent" />
      {holes.map((h) => (
        <circle key={`${h.cx.toFixed(2)}-${h.cy.toFixed(2)}`} cx={h.cx} cy={h.cy} r="2" className="fill-canvas" />
      ))}
      <circle cx="12" cy="12" r="1" className="fill-canvas" />
    </svg>
  );
}

export function Logo({ className }: { className?: string }) {
  return (
    <Link to="/" aria-label="Movie Mind home" className={cx('inline-flex items-center gap-2.5 rounded-sm', className)}>
      <ReelMark />
      <span className="font-display text-[1.6rem] leading-none font-extrabold tracking-[0.01em] uppercase">
        Movie<span className="text-accent-ink">Mind</span>
      </span>
    </Link>
  );
}
