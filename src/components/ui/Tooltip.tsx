import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

/**
 * A text tip for icon-only controls, shown on hover and keyboard focus of the parent `group/tip`.
 * Purely visual: the control itself must carry the accessible name.
 */
export function Tip({ children, side = 'right', className }: { children: ReactNode; side?: 'right' | 'top-start'; className?: string }) {
  return (
    <span
      aria-hidden="true"
      className={cx(
        'pointer-events-none absolute z-50 rounded-sm bg-ink px-2 py-1 text-xs font-semibold whitespace-nowrap text-canvas opacity-0 shadow-pop',
        'transition-opacity duration-150 group-hover/tip:opacity-100 group-focus-visible/tip:opacity-100 group-has-[:focus-visible]/tip:opacity-100',
        side === 'right' ? 'top-1/2 left-full ml-3 -translate-y-1/2' : 'bottom-full left-0 mb-2',
        className,
      )}
    >
      {children}
    </span>
  );
}
