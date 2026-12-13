import { Search01Icon } from '@hugeicons/core-free-icons';
import { NavLink } from 'react-router';
import { useOpenSearch } from '@/components/search/searchContext';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { cx } from '@/lib/cx';
import { Logo } from './Logo';
import { NAV_BROWSE, NAV_LIBRARY } from './nav';
import { ThemeCycleButton } from './ThemeSwitch';

const TABS = [...NAV_BROWSE, NAV_LIBRARY].filter((item) => item.mobile);

/** Top bar below the lg breakpoint: logo, search and theme. */
export function MobileTopBar() {
  const openSearch = useOpenSearch();
  return (
    <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-2 border-b border-line bg-canvas/90 pr-2 pl-4 backdrop-blur-md lg:hidden">
      <Logo />
      <div className="flex items-center">
        <Button variant="ghost" size="icon" icon={Search01Icon} aria-label="Search" onClick={() => openSearch?.()} />
        <ThemeCycleButton />
      </div>
    </header>
  );
}

/** Thumb-reach tab bar on phones and tablets. */
export function MobileTabBar() {
  return (
    <nav
      aria-label="Main"
      className="fixed inset-x-0 bottom-0 z-30 grid grid-cols-5 border-t border-line bg-surface/95 pb-[env(safe-area-inset-bottom)] backdrop-blur-md lg:hidden"
    >
      {TABS.map((item) => (
        <NavLink
          key={item.to}
          to={item.to}
          end={item.to === '/'}
          className={({ isActive }) =>
            cx(
              'flex h-16 flex-col items-center justify-center gap-1 text-2xs font-semibold tracking-wide',
              isActive ? 'text-ink' : 'text-faint',
            )
          }
        >
          {({ isActive }) => (
            <>
              <Icon icon={item.icon} size={22} className={isActive ? 'text-accent-ink' : undefined} />
              {item.label}
            </>
          )}
        </NavLink>
      ))}
    </nav>
  );
}
