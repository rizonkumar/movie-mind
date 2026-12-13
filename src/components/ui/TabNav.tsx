import { Link, useSearchParams } from 'react-router';
import { cx } from '@/lib/cx';
import { TAB_PARAM, useActiveTab, type TabItem } from './tabState';

/**
 * Section tabs as links (?tab=videos), so each tab is shareable, survives reload and works with Back.
 * Sticky under the top of the page; scrolls sideways on narrow screens.
 */
export function TabNav<T extends string>({ tabs, label, className }: { tabs: readonly TabItem<T>[]; label: string; className?: string }) {
  const active = useActiveTab(tabs);
  const [params] = useSearchParams();

  const hrefFor = (id: T) => {
    const next = new URLSearchParams(params);
    if (id === tabs[0]?.id) next.delete(TAB_PARAM);
    else next.set(TAB_PARAM, id);
    const query = next.toString();
    return query ? `?${query}` : '.';
  };

  return (
    <nav aria-label={label} className={cx('sticky top-14 z-20 border-b border-line bg-canvas/92 backdrop-blur-md lg:top-0', className)}>
      <ul className="no-scrollbar gutter flex gap-1 overflow-x-auto">
        {tabs.map((tab) => {
          const current = tab.id === active;
          return (
            <li key={tab.id}>
              <Link
                to={hrefFor(tab.id)}
                replace
                preventScrollReset
                aria-current={current ? 'page' : undefined}
                className={cx(
                  'inline-flex h-12 items-center gap-2 border-b-2 px-3 text-[0.9375rem] font-semibold whitespace-nowrap transition-colors duration-150',
                  current ? 'border-accent text-ink' : 'border-transparent text-muted hover:text-ink',
                )}
              >
                {tab.label}
                {tab.count !== undefined && <span className="font-mono text-xs text-faint tabular-nums">{tab.count}</span>}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
