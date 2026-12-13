import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';

interface PageHeaderProps {
  title: string;
  kicker?: string;
  note?: ReactNode;
  actions?: ReactNode;
  className?: string;
}

export function PageHeader({ title, kicker, note, actions, className }: PageHeaderProps) {
  return (
    <header className={cx('gutter flex flex-col gap-5 pt-8 sm:pt-10 lg:flex-row lg:items-end lg:justify-between', className)}>
      <div className="min-w-0">
        {kicker && <p className="mb-2 font-mono text-xs tracking-[0.16em] text-accent-ink uppercase">{kicker}</p>}
        <h1 className="font-display text-[clamp(2.5rem,6vw,4rem)] leading-[0.9] font-extrabold tracking-[-0.01em] uppercase">
          {title}
        </h1>
        {note && <p className="mt-3 max-w-prose text-muted">{note}</p>}
      </div>
      {actions && <div className="flex flex-wrap items-end gap-3">{actions}</div>}
    </header>
  );
}
