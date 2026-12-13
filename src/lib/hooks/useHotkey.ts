import { useEffect, useEffectEvent } from 'react';

function isTyping(target: EventTarget | null): boolean {
  if (!(target instanceof HTMLElement)) return false;
  return target.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(target.tagName);
}

/** "mod+k" means Cmd on macOS and Ctrl elsewhere. A bare key is ignored while typing in a field. */
export function useHotkey(combo: string, handler: (event: KeyboardEvent) => void): void {
  const onHotkey = useEffectEvent(handler);

  useEffect(() => {
    const parts = combo.toLowerCase().split('+');
    const key = parts.at(-1);
    const needsMod = parts.includes('mod');
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() !== key) return;
      const mod = event.metaKey || event.ctrlKey;
      if (needsMod !== mod) return;
      if (!needsMod && isTyping(event.target)) return;
      event.preventDefault();
      onHotkey(event);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [combo]);
}
