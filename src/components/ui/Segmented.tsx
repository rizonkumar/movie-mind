import { useId } from 'react';
import { cx } from '@/lib/cx';

interface SegmentedProps<T extends string> {
  label: string;
  value: T;
  options: readonly { value: T; label: string }[];
  onChange: (value: T) => void;
  className?: string;
}

/** A single-choice switch built on radio inputs, so arrow keys and screen readers work natively. */
export function Segmented<T extends string>({ label, value, options, onChange, className }: SegmentedProps<T>) {
  const name = useId();
  return (
    <fieldset className={cx('inline-flex rounded-sm border border-line-strong bg-surface p-0.5', className)}>
      <legend className="sr-only">{label}</legend>
      {options.map((option) => {
        const checked = option.value === value;
        return (
          <label
            key={option.value}
            className={cx(
              'relative inline-flex h-8 cursor-pointer items-center rounded-[3px] px-3 text-sm font-semibold transition-colors duration-150',
              'has-[:focus-visible]:outline-2 has-[:focus-visible]:outline-accent',
              checked ? 'bg-ink text-canvas' : 'text-muted hover:text-ink',
            )}
          >
            <input
              type="radio"
              name={name}
              value={option.value}
              checked={checked}
              onChange={() => onChange(option.value)}
              className="sr-only"
            />
            {option.label}
          </label>
        );
      })}
    </fieldset>
  );
}
