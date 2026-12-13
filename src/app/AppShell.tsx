import { useCallback, useState } from 'react';
import { Outlet, ScrollRestoration, useNavigation, type Location } from 'react-router';
import { MobileTabBar, MobileTopBar } from '@/components/layout/MobileBars';
import { Sidebar } from '@/components/layout/Sidebar';
import { TrailerDialog } from '@/components/media/TrailerDialog';
import { CommandPalette } from '@/components/search/CommandPalette';
import { SearchContext } from '@/components/search/searchContext';
import { cx } from '@/lib/cx';
import { useHotkey } from '@/lib/hooks/useHotkey';
import { useThemeSync } from '@/lib/hooks/useThemeSync';

function RouteProgress() {
  const loading = useNavigation().state === 'loading';
  return (
    <div
      aria-hidden="true"
      className={cx(
        'fixed inset-x-0 top-0 z-50 h-0.5 origin-left bg-accent transition-[transform,opacity] duration-300 ease-out',
        loading ? 'scale-x-75 opacity-100' : 'scale-x-100 opacity-0',
      )}
    />
  );
}

/**
 * Every fresh page load gets the history key "default", so keying by it alone would restore
 * the last page's scroll offset onto whatever URL is loaded next in the same tab.
 */
const scrollKey = (location: Location) => (location.key === 'default' ? location.pathname + location.search : location.key);

export function AppShell() {
  useThemeSync();
  const [searchOpen, setSearchOpen] = useState(false);
  const openSearch = useCallback(() => setSearchOpen(true), []);
  useHotkey('mod+k', openSearch);
  useHotkey('/', openSearch);

  return (
    <SearchContext.Provider value={openSearch}>
      <a
        href="#main"
        className="fixed top-2 left-2 z-50 -translate-y-16 rounded-sm bg-accent px-3 py-2 font-semibold text-on-accent focus:translate-y-0"
      >
        Skip to content
      </a>
      <RouteProgress />
      <div className="flex min-h-dvh">
        <Sidebar />
        <div className="flex min-w-0 flex-1 flex-col">
          <MobileTopBar />
          <main id="main" className="flex-1 pb-24 lg:pb-12">
            <Outlet />
          </main>
        </div>
      </div>
      <MobileTabBar />
      <CommandPalette open={searchOpen} onClose={() => setSearchOpen(false)} />
      <TrailerDialog />
      <ScrollRestoration getKey={scrollKey} />
    </SearchContext.Provider>
  );
}
