import { cx } from '@/lib/cx';

/** A placeholder block. Size it with the same classes as the real content so nothing shifts on load. */
export function Skeleton({ className }: { className?: string }) {
  return <div aria-hidden="true" className={cx('skeleton', className)} />;
}

/** Wraps a skeleton layout so assistive tech hears one "Loading" instead of many empty blocks. */
export function LoadingRegion({ label, children, className }: { label: string; children: React.ReactNode; className?: string }) {
  return (
    <div role="status" aria-live="polite" aria-busy="true" className={className}>
      <span className="sr-only">{label}</span>
      {children}
    </div>
  );
}
