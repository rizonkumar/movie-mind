import { cx } from '@/lib/cx';

export type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'onImage';
export type ButtonSize = 'sm' | 'md' | 'icon' | 'iconSm';

const base =
  'inline-flex shrink-0 items-center justify-center gap-2 rounded-sm font-semibold whitespace-nowrap select-none ' +
  'transition-[background-color,color,border-color,transform] duration-150 ease-out active:translate-y-px ' +
  'disabled:pointer-events-none disabled:opacity-45 cursor-pointer';

const variants: Record<ButtonVariant, string> = {
  primary: 'bg-accent text-on-accent hover:bg-accent-hover',
  secondary: 'border border-line-strong bg-surface text-ink hover:border-ink/40 hover:bg-raised',
  ghost: 'text-muted hover:bg-raised hover:text-ink',
  onImage: 'border border-white/25 bg-black/45 text-white backdrop-blur-sm hover:bg-black/65',
};

const sizes: Record<ButtonSize, string> = {
  sm: 'h-9 px-3 text-sm',
  md: 'h-11 px-4 text-[0.9375rem]',
  icon: 'size-11',
  iconSm: 'size-9',
};

export function buttonClass(variant: ButtonVariant = 'secondary', size: ButtonSize = 'md', extra?: string): string {
  return cx(base, variants[variant], sizes[size], extra);
}
