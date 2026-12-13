import { ComputerIcon, Moon02Icon, Sun03Icon } from '@hugeicons/core-free-icons';
import { Button } from '@/components/ui/Button';
import type { IconSvgElement } from '@/components/ui/Icon';
import { cx } from '@/lib/cx';
import { useAppDispatch, useAppSelector } from '@/store';
import { prefsActions, type ThemeMode } from '@/store/prefsSlice';

const MODES: { mode: ThemeMode; label: string; icon: IconSvgElement }[] = [
  { mode: 'light', label: 'Light', icon: Sun03Icon },
  { mode: 'dark', label: 'Dark', icon: Moon02Icon },
  { mode: 'system', label: 'System', icon: ComputerIcon },
];

/** Full three-way switch for the sidebar. */
export function ThemeSwitch({ className }: { className?: string }) {
  const theme = useAppSelector((s) => s.prefs.theme);
  const dispatch = useAppDispatch();
  return (
    <div role="group" aria-label="Theme" className={cx('grid grid-cols-3 gap-0.5 rounded-sm border border-line p-0.5', className)}>
      {MODES.map(({ mode, label, icon }) => (
        <Button
          key={mode}
          variant="ghost"
          size="iconSm"
          icon={icon}
          aria-label={`${label} theme`}
          aria-pressed={theme === mode}
          title={`${label} theme`}
          onClick={() => dispatch(prefsActions.setTheme(mode))}
          className={cx('w-full', theme === mode && 'bg-raised text-ink')}
        />
      ))}
    </div>
  );
}

/** One button that cycles light, dark and system, for the compact top bar. */
export function ThemeCycleButton() {
  const theme = useAppSelector((s) => s.prefs.theme);
  const dispatch = useAppDispatch();
  const index = MODES.findIndex((m) => m.mode === theme);
  const current = MODES[index] ?? MODES[2]!;
  const next = MODES[(index + 1) % MODES.length]!;
  return (
    <Button
      variant="ghost"
      size="icon"
      icon={current.icon}
      aria-label={`Theme: ${current.label}. Switch to ${next.label}`}
      onClick={() => dispatch(prefsActions.setTheme(next.mode))}
    />
  );
}
