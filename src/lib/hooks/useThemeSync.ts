import { useEffect } from 'react';
import { useAppSelector } from '@/store';

const DARK_QUERY = '(prefers-color-scheme: dark)';

/** Mirrors the theme preference onto <html data-theme>, following the OS when set to system. */
export function useThemeSync(): void {
  const mode = useAppSelector((s) => s.prefs.theme);

  useEffect(() => {
    const media = window.matchMedia(DARK_QUERY);
    const apply = () => {
      const dark = mode === 'dark' || (mode === 'system' && media.matches);
      document.documentElement.dataset.theme = dark ? 'dark' : 'light';
    };
    apply();
    if (mode !== 'system') return;
    media.addEventListener('change', apply);
    return () => media.removeEventListener('change', apply);
  }, [mode]);
}
