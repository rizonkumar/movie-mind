import {
  Globe02Icon,
  InformationCircleIcon,
  Search01Icon,
  SidebarLeft01Icon,
} from '@hugeicons/core-free-icons';
import { Link, NavLink } from 'react-router';
import { useOpenSearch } from '@/components/search/searchContext';
import { buttonClass } from '@/components/ui/buttonStyles';
import { Icon, type IconSvgElement } from '@/components/ui/Icon';
import { Tip } from '@/components/ui/Tooltip';
import { cx } from '@/lib/cx';
import { useHotkey } from '@/lib/hooks/useHotkey';
import { useAppDispatch, useAppSelector } from '@/store';
import { LIST_IDS, type ListId } from '@/store/librarySlice';
import { prefsActions } from '@/store/prefsSlice';
import { Logo, ReelMark } from './Logo';
import { NAV_BROWSE, NAV_LIBRARY, type NavItem } from './nav';
import { RegionChip } from './RegionSelect';
import { ThemeCycleButton, ThemeSwitch } from './ThemeSwitch';

const isMac = typeof navigator !== 'undefined' && /mac/i.test(navigator.userAgent);
const LIST_LABEL: Record<ListId, string> = { watchlist: 'Watchlist', watched: 'Watched', favorites: 'Favourites' };

function SideLink({ item, count, collapsed, end }: { item: NavItem; count?: number; collapsed: boolean; end?: boolean }) {
  return (
    <NavLink
      to={item.to}
      end={end ?? item.to === '/'}
      aria-label={collapsed ? item.label : undefined}
      className={({ isActive }) =>
        cx(
          'group/tip relative flex h-10 items-center gap-3 rounded-sm text-[0.9375rem] font-semibold transition-colors duration-150',
          collapsed ? 'justify-center' : 'px-3',
          isActive ? 'bg-raised text-ink' : 'text-muted hover:bg-raised/60 hover:text-ink',
        )
      }
    >
      {({ isActive }) => (
        <>
          <span aria-hidden="true" className={cx('absolute top-2 bottom-2 left-0 w-[3px] rounded-r-sm bg-accent transition-opacity', isActive ? 'opacity-100' : 'opacity-0')} />
          <Icon icon={item.icon} className={isActive ? 'text-accent-ink' : undefined} />
          {collapsed ? (
            <Tip>
              {item.label}
              {count ? ` · ${count}` : ''}
            </Tip>
          ) : (
            <>
              <span className="flex-1 truncate">{item.label}</span>
              {count !== undefined && count > 0 && <span className="font-mono text-xs text-faint tabular-nums">{count}</span>}
            </>
          )}
        </>
      )}
    </NavLink>
  );
}

function GroupLabel({ children, collapsed }: { children: string; collapsed: boolean }) {
  if (collapsed) return <hr className="mx-2 my-2 border-line" />;
  return <p className="px-3 pb-1.5 font-mono text-2xs tracking-[0.14em] text-faint uppercase">{children}</p>;
}

function IconLink({ href, label, icon, collapsed }: { href: string; label: string; icon: IconSvgElement; collapsed: boolean }) {
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" aria-label={label} className={cx(buttonClass('ghost', 'iconSm'), 'group/tip relative')}>
      <Icon icon={icon} size={18} />
      <Tip side={collapsed ? 'right' : 'top-start'}>{label}</Tip>
    </a>
  );
}

export function Sidebar() {
  const openSearch = useOpenSearch();
  const dispatch = useAppDispatch();
  const collapsed = useAppSelector((s) => s.prefs.sidebarCollapsed);
  const library = useAppSelector((s) => s.library);
  const counts = Object.fromEntries(LIST_IDS.map((l) => [l, Object.keys(library[l]).length])) as Record<ListId, number>;
  const total = new Set(LIST_IDS.flatMap((l) => Object.keys(library[l]))).size;
  const toggle = () => dispatch(prefsActions.toggleSidebar());
  useHotkey('[', toggle);

  const toggleButton = (
    <button
      type="button"
      onClick={toggle}
      aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}
      aria-expanded={!collapsed}
      aria-controls="sidebar"
      title={collapsed ? undefined : 'Collapse sidebar  ·  shortcut ['}
      className={cx(buttonClass('ghost', 'iconSm'), 'group/tip relative')}
    >
      <Icon icon={SidebarLeft01Icon} size={18} />
      {collapsed && (
        <Tip>
          Expand sidebar
          <kbd className="ml-2 rounded-[3px] border border-canvas/35 px-1 font-mono text-2xs">[</kbd>
        </Tip>
      )}
    </button>
  );

  return (
    <aside
      id="sidebar"
      className={cx(
        'sticky top-0 z-40 hidden h-dvh shrink-0 flex-col gap-5 border-r border-line bg-surface py-5 transition-[width] duration-200 ease-out lg:flex',
        collapsed ? 'w-[4.5rem] items-center overflow-visible px-3' : 'w-60 overflow-y-auto px-4',
      )}
    >
      {collapsed ? (
        <div className="flex flex-col items-center gap-3">
          <Link to="/" aria-label="Movie Mind home" className="rounded-sm">
            <ReelMark className="size-8" />
          </Link>
          {toggleButton}
        </div>
      ) : (
        <div className="flex items-center justify-between gap-2 pl-1">
          <Logo />
          {toggleButton}
        </div>
      )}

      <button
        type="button"
        onClick={() => openSearch?.()}
        aria-label={collapsed ? 'Search' : undefined}
        className={cx(
          'group/tip relative flex h-10 shrink-0 cursor-pointer items-center gap-2.5 rounded-sm border border-line-strong bg-canvas text-sm text-faint transition-colors hover:border-ink/40 hover:text-muted',
          collapsed ? 'w-10 justify-center' : 'px-3',
        )}
      >
        <Icon icon={Search01Icon} size={18} />
        {collapsed ? (
          <Tip>Search {isMac ? '⌘K' : 'Ctrl K'}</Tip>
        ) : (
          <>
            <span className="flex-1 truncate text-left">Search</span>
            <kbd className="rounded-sm border border-line px-1 font-mono text-2xs">{isMac ? '⌘K' : 'Ctrl K'}</kbd>
          </>
        )}
      </button>

      <nav aria-label="Main" className={cx('flex flex-col gap-5', collapsed && 'w-full')}>
        <div className="flex flex-col gap-0.5">
          <GroupLabel collapsed={collapsed}>Browse</GroupLabel>
          {NAV_BROWSE.map((item) => (
            <SideLink key={item.to} item={item} collapsed={collapsed} />
          ))}
        </div>
        <div className="flex flex-col gap-0.5">
          <GroupLabel collapsed={collapsed}>Yours</GroupLabel>
          <SideLink item={NAV_LIBRARY} count={total} collapsed={collapsed} end={false} />
          {!collapsed && (
            <ul className="ml-[1.375rem] flex flex-col border-l border-line pl-2">
              {LIST_IDS.map((list) => (
                <li key={list}>
                  <NavLink
                    to={`/library/${list}`}
                    className={({ isActive }) =>
                      cx(
                        'flex h-8 items-center justify-between rounded-sm px-2 text-sm transition-colors',
                        isActive ? 'font-semibold text-ink' : 'text-muted hover:text-ink',
                      )
                    }
                  >
                    {LIST_LABEL[list]}
                    <span className="font-mono text-xs text-faint tabular-nums">{counts[list]}</span>
                  </NavLink>
                </li>
              ))}
            </ul>
          )}
        </div>
      </nav>

      <div className={cx('mt-auto flex flex-col gap-2 border-t border-line pt-4', collapsed && 'w-full items-center')}>
        {collapsed ? (
          <>
            <ThemeCycleButton />
            <RegionChip compact />
          </>
        ) : (
          <div className="flex items-center gap-2">
            <RegionChip />
            <ThemeSwitch className="flex-1" />
          </div>
        )}
        <div className={cx('flex items-center gap-0.5', collapsed && 'flex-col')}>
          <IconLink href="https://www.themoviedb.org" label="Data from TMDB. Not endorsed by TMDB." icon={InformationCircleIcon} collapsed={collapsed} />
          <IconLink href="https://rizonkumarrahi.in" label="Built by Rizon" icon={Globe02Icon} collapsed={collapsed} />
        </div>
      </div>
    </aside>
  );
}
