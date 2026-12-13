import { ArrowRight01Icon } from '@hugeicons/core-free-icons';
import type { ReactNode } from 'react';
import { Link } from 'react-router';
import { cx } from '@/lib/cx';
import { Icon } from './Icon';

interface SectionProps {
  title: string;
  /** A short line under the title, for context the title alone cannot carry. */
  note?: ReactNode;
  seeAll?: string;
  actions?: ReactNode;
  /** Rendered after "See all", e.g. a rail's previous/next buttons. */
  trailing?: ReactNode;
  children: ReactNode;
  className?: string;
  /** Rows bleed to the page edge, so their header needs the gutter on its own. */
  padHeader?: boolean;
}

export function Section({ title, note, seeAll, actions, trailing, children, className, padHeader }: SectionProps) {
  return (
    <section className={cx('flex flex-col gap-4', className)} aria-label={title}>
      <header className={cx('flex flex-wrap items-end justify-between gap-x-4 gap-y-2', padHeader && 'gutter')}>
        <div className="min-w-0">
          <h2 className="font-display text-2xl leading-none font-bold tracking-tight uppercase sm:text-[1.75rem]">
            {title}
          </h2>
          {note && <p className="mt-1.5 text-sm text-muted">{note}</p>}
        </div>
        <div className="flex items-center gap-2">
          {actions}
          {seeAll && (
            <Link
              to={seeAll}
              className="group inline-flex h-9 items-center gap-1 text-sm font-semibold text-accent-ink hover:text-ink"
            >
              See all
              <Icon icon={ArrowRight01Icon} size={18} className="transition-transform duration-150 group-hover:translate-x-0.5" />
            </Link>
          )}
          {trailing}
        </div>
      </header>
      {children}
    </section>
  );
}
