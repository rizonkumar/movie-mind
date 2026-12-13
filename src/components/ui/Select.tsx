import { ArrowDown01Icon, Search01Icon, Tick02Icon } from '@hugeicons/core-free-icons';
import { useEffect, useId, useRef, useState, type CSSProperties, type KeyboardEvent, type ReactNode, type ToggleEvent } from 'react';
import { cx } from '@/lib/cx';
import { Icon } from './Icon';
import { rankMatches, type SelectOption } from './selectMatch';

export type { SelectOption };

interface ListboxProps {
  value: string;
  options: readonly SelectOption[];
  onChange: (value: string) => void;
  /** Accessible name of the control. */
  label: string;
  /** Id of a visible label, when there is one. */
  labelledBy?: string;
  /** Show a filter box. Defaults to on for long lists. */
  searchable?: boolean;
  /** Trigger classes; replaces the default field look when `children` is given. */
  className?: string;
  /** Custom trigger content. Defaults to the selected label and a chevron. */
  children?: ReactNode;
  /** Tooltip-style title on the trigger. */
  title?: string;
  disabled?: boolean;
}

const SEARCH_THRESHOLD = 12;
const GAP = 6;
const EDGE = 8;
const MENU_MIN_WIDTH = 224;
const MENU_MAX_HEIGHT = 320;

const FIELD =
  'flex h-10 w-full cursor-pointer items-center justify-between gap-2 rounded-sm border border-line-strong bg-surface pr-2.5 pl-3 text-left text-sm font-medium text-ink transition-colors hover:border-ink/40 aria-expanded:border-accent disabled:cursor-not-allowed disabled:opacity-50';

/** Fixed position for the menu: below the trigger when it fits, otherwise on the roomier side. */
function placeMenu(trigger: DOMRect): CSSProperties {
  const below = window.innerHeight - trigger.bottom - GAP - EDGE;
  const above = trigger.top - GAP - EDGE;
  const openUp = below < 200 && above > below;
  const width = Math.max(trigger.width, MENU_MIN_WIDTH);
  const left = Math.min(Math.max(EDGE, trigger.left), window.innerWidth - width - EDGE);
  return {
    left,
    width,
    maxHeight: Math.min(MENU_MAX_HEIGHT, openUp ? above : below),
    ...(openUp ? { bottom: window.innerHeight - trigger.top + GAP } : { top: trigger.bottom + GAP }),
  };
}

/**
 * A custom single-select listbox. The menu is a native popover, so it renders in the top layer
 * (never clipped by the sidebar or a card), and Escape and outside clicks close it for free.
 * Keyboard: arrows, Home/End, Enter to pick, typing filters (long lists) or jumps (short lists).
 */
export function Listbox({ value, options, onChange, label, labelledBy, searchable, className, children, title, disabled }: ListboxProps) {
  const id = useId();
  const menuId = `${id}-menu`;
  const listId = `${id}-list`;
  const triggerRef = useRef<HTMLButtonElement>(null);
  const menuRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLUListElement>(null);
  const searchRef = useRef<HTMLInputElement>(null);
  const typeahead = useRef({ text: '', at: 0 });

  const [open, setOpen] = useState(false);
  const [style, setStyle] = useState<CSSProperties>({});
  const [query, setQuery] = useState('');
  const [active, setActive] = useState(0);

  const withSearch = searchable ?? options.length > SEARCH_THRESHOLD;
  const needle = query.trim().toLowerCase();
  const visible = needle ? rankMatches(options, needle) : options;
  const activeIndex = Math.min(active, visible.length - 1);
  const selected = options.find((o) => o.value === value);
  const optionId = (i: number) => `${id}-opt-${i}`;

  const close = () => menuRef.current?.hidePopover();
  const show = () => menuRef.current?.showPopover();

  const pick = (option: SelectOption | undefined) => {
    if (!option) return;
    if (option.value !== value) onChange(option.value);
    close();
  };

  const onBeforeToggle = (e: ToggleEvent<HTMLDivElement>) => {
    if (e.newState === 'open') {
      if (triggerRef.current) setStyle(placeMenu(triggerRef.current.getBoundingClientRect()));
      setQuery('');
      setActive(Math.max(0, options.findIndex((o) => o.value === value)));
    } else if (menuRef.current?.contains(document.activeElement)) {
      triggerRef.current?.focus();
    }
  };

  const onToggle = (e: ToggleEvent<HTMLDivElement>) => {
    const isOpen = e.newState === 'open';
    setOpen(isOpen);
    if (isOpen) (withSearch ? searchRef.current : listRef.current)?.focus();
  };

  // Page scroll or resize would detach the fixed menu from its trigger, so close it instead.
  useEffect(() => {
    if (!open) return;
    const dismiss = () => menuRef.current?.hidePopover();
    window.addEventListener('scroll', dismiss, { passive: true });
    window.addEventListener('resize', dismiss);
    return () => {
      window.removeEventListener('scroll', dismiss);
      window.removeEventListener('resize', dismiss);
    };
  }, [open]);

  useEffect(() => {
    if (open) document.getElementById(`${id}-opt-${activeIndex}`)?.scrollIntoView({ block: 'nearest' });
  }, [open, activeIndex, id]);

  const jumpTo = (char: string, now: number) => {
    const text = now - typeahead.current.at < 600 ? typeahead.current.text + char : char;
    typeahead.current = { text, at: now };
    const lower = text.toLowerCase();
    const start = text.length === 1 ? activeIndex + 1 : activeIndex;
    const ordered = [...visible.slice(start), ...visible.slice(0, start)];
    const hit = ordered.find((o) => o.label.toLowerCase().startsWith(lower));
    if (hit) setActive(visible.indexOf(hit));
  };

  const onMenuKeyDown = (e: KeyboardEvent) => {
    const last = visible.length - 1;
    const moves: Record<string, number> = {
      ArrowDown: Math.min(last, activeIndex + 1),
      ArrowUp: Math.max(0, activeIndex - 1),
      Home: 0,
      End: last,
      PageDown: Math.min(last, activeIndex + 8),
      PageUp: Math.max(0, activeIndex - 8),
    };
    if (e.key in moves && !(withSearch && (e.key === 'Home' || e.key === 'End'))) {
      e.preventDefault();
      setActive(moves[e.key] ?? 0);
    } else if (e.key === 'Enter' || (e.key === ' ' && !withSearch)) {
      e.preventDefault();
      pick(visible[activeIndex]);
    } else if (e.key === 'Tab') {
      close();
    } else if (!withSearch && e.key.length === 1 && !e.metaKey && !e.ctrlKey && !e.altKey) {
      jumpTo(e.key, e.timeStamp);
    }
  };

  const onTriggerKeyDown = (e: KeyboardEvent) => {
    if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
      e.preventDefault();
      show();
    }
  };

  const activeDescendant = visible.length > 0 ? optionId(activeIndex) : undefined;

  return (
    <>
      <button
        ref={triggerRef}
        type="button"
        popoverTarget={menuId}
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={menuId}
        aria-label={labelledBy ? undefined : label}
        aria-labelledby={labelledBy ? `${labelledBy} ${id}-value` : undefined}
        title={title}
        disabled={disabled}
        onKeyDown={onTriggerKeyDown}
        className={children ? className : cx(FIELD, className)}
      >
        {children ?? (
          <>
            <span id={`${id}-value`} className="truncate">
              {selected?.label ?? 'Select'}
            </span>
            <Icon icon={ArrowDown01Icon} size={16} className={cx('shrink-0 text-muted transition-transform duration-150', open && 'rotate-180')} />
          </>
        )}
      </button>

      <div
        ref={menuRef}
        id={menuId}
        popover="auto"
        onBeforeToggle={onBeforeToggle}
        onToggle={onToggle}
        onKeyDown={onMenuKeyDown}
        style={style}
        className="fixed inset-auto m-0 flex-col overflow-hidden rounded-md border border-line-strong bg-surface p-0 text-ink shadow-pop open:flex open:animate-pop dark:bg-raised"
      >
        {withSearch && (
          <div className="flex shrink-0 items-center gap-2 border-b border-line px-3">
            <Icon icon={Search01Icon} size={16} className="shrink-0 text-faint" />
            <input
              ref={searchRef}
              type="text"
              role="combobox"
              aria-label={`Filter ${label.toLowerCase()}`}
              aria-expanded={open}
              aria-controls={listId}
              aria-autocomplete="list"
              aria-activedescendant={activeDescendant}
              autoComplete="off"
              spellCheck={false}
              placeholder={`Filter ${label.toLowerCase()}`}
              value={query}
              onChange={(e) => {
                setQuery(e.target.value);
                setActive(0);
              }}
              className="h-10 min-w-0 flex-1 bg-transparent text-sm outline-none placeholder:text-faint"
            />
          </div>
        )}

        <ul
          ref={listRef}
          id={listId}
          role="listbox"
          aria-label={label}
          tabIndex={withSearch ? -1 : 0}
          aria-activedescendant={withSearch ? undefined : activeDescendant}
          className="min-h-0 flex-1 overflow-y-auto overscroll-contain p-1 outline-none"
        >
          {visible.map((option, i) => {
            const isSelected = option.value === value;
            return (
              <li
                key={option.value}
                id={optionId(i)}
                role="option"
                aria-selected={isSelected}
                onPointerMove={() => i !== activeIndex && setActive(i)}
                onClick={() => pick(option)}
                className={cx(
                  'flex cursor-pointer items-center gap-2 rounded-sm px-2.5 py-2 text-sm',
                  i === activeIndex ? 'bg-ink/[0.07] text-ink' : 'text-muted',
                  isSelected && 'font-semibold text-ink',
                )}
              >
                <Icon icon={Tick02Icon} size={16} className={cx('shrink-0 text-accent-ink', !isSelected && 'invisible')} />
                <span className="min-w-0 flex-1 break-words">{option.label}</span>
                {option.hint && <span className="shrink-0 font-mono text-2xs text-faint">{option.hint}</span>}
              </li>
            );
          })}
          {visible.length === 0 && <li className="px-3 py-6 text-center text-sm text-faint">No match for “{query.trim()}”</li>}
        </ul>
      </div>
    </>
  );
}

interface SelectProps extends Omit<ListboxProps, 'labelledBy' | 'children'> {
  /** Keep the label for screen readers only, when the context already says what this is. */
  hideLabel?: boolean;
  /** Classes for the wrapper (sizing); the trigger fills it. */
  className?: string;
}

/** A labelled field around `Listbox`, styled like the rest of the form controls. */
export function Select({ label, hideLabel, className, ...rest }: SelectProps) {
  const labelId = useId();
  return (
    <div className={cx('flex flex-col gap-1.5', className)}>
      <span id={labelId} className={cx('font-mono text-2xs tracking-[0.12em] text-faint uppercase', hideLabel && 'sr-only')}>
        {label}
      </span>
      <Listbox label={label} labelledBy={labelId} {...rest} />
    </div>
  );
}
