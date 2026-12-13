import { cx } from '@/lib/cx';

export interface SlateCell {
  label: string;
  value: string | number | null | undefined;
}

interface SlateProps {
  cells: SlateCell[];
  /** "image" draws the slate over a backdrop with fixed light-on-dark colours. */
  tone?: 'page' | 'image';
  className?: string;
}

/**
 * The signature element: metadata laid out like a clapperboard slate.
 * Mono values in ruled cells, each with a small label. Empty cells are dropped.
 */
export function Slate({ cells, tone = 'page', className }: SlateProps) {
  const visible = cells.filter((c) => c.value !== null && c.value !== undefined && c.value !== '');
  if (visible.length === 0) return null;
  const onImage = tone === 'image';
  return (
    <dl
      className={cx(
        'w-full max-w-full overflow-hidden rounded-sm border sm:inline-block sm:w-auto',
        onImage ? 'border-white/30 bg-black/35 text-white backdrop-blur-sm' : 'border-line-strong bg-surface',
        className,
      )}
    >
      {/* Every cell draws its right and bottom rule; the -1px margins tuck the outer ones under the frame. */}
      <div className="-mr-px -mb-px grid grid-cols-3 sm:flex sm:flex-wrap">
      {visible.map((cell) => (
        <div
          key={cell.label}
          className={cx(
            'flex min-w-[4.5rem] flex-col gap-0.5 border-r border-b px-3 py-1.5',
            onImage ? 'border-white/25' : 'border-line',
          )}
        >
          <dt
            className={cx(
              'font-mono text-2xs tracking-[0.12em] uppercase',
              onImage ? 'text-white/70' : 'text-faint',
            )}
          >
            {cell.label}
          </dt>
          <dd className="font-mono text-sm font-medium tabular-nums">{cell.value}</dd>
        </div>
      ))}
      </div>
    </dl>
  );
}
