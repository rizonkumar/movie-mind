import {
  Alert02Icon,
  RefreshIcon,
  SearchRemoveIcon,
  WifiDisconnected02Icon,
} from '@hugeicons/core-free-icons';
import type { ReactNode } from 'react';
import { cx } from '@/lib/cx';
import { describeError } from '@/lib/errors';
import { Button } from './Button';
import { Icon, type IconSvgElement } from './Icon';

interface ErrorStateProps {
  error: unknown;
  onRetry?: () => void;
  retrying?: boolean;
  /** Inline sits inside a row or panel; page fills the content area. */
  size?: 'inline' | 'page';
  action?: ReactNode;
  className?: string;
}

const KIND_ICON: Partial<Record<string, IconSvgElement>> = {
  offline: WifiDisconnected02Icon,
  'not-found': SearchRemoveIcon,
};

export function ErrorState({ error, onRetry, retrying, size = 'inline', action, className }: ErrorStateProps) {
  const copy = describeError(error);
  const page = size === 'page';
  return (
    <div
      role="alert"
      className={cx(
        'flex border border-dashed border-line-strong',
        page
          ? 'mx-auto my-16 max-w-md flex-col items-start gap-4 rounded-md p-6 sm:p-8'
          : 'flex-col items-start gap-3 rounded-md p-4 sm:flex-row sm:items-center sm:gap-4',
        className,
      )}
    >
      <span className="grid size-10 shrink-0 place-items-center rounded-sm bg-danger/12 text-danger">
        <Icon icon={KIND_ICON[copy.kind] ?? Alert02Icon} />
      </span>
      <div className="min-w-0 flex-1">
        <p className={cx('font-semibold text-ink', page && 'text-lg')}>{copy.title}</p>
        <p className="text-sm text-muted">{copy.detail}</p>
      </div>
      <div className="flex gap-2">
        {onRetry && copy.retryable && (
          <Button size="sm" icon={RefreshIcon} onClick={onRetry} disabled={retrying}>
            {retrying ? 'Retrying…' : 'Try again'}
          </Button>
        )}
        {action}
      </div>
    </div>
  );
}

interface EmptyStateProps {
  icon: IconSvgElement;
  title: string;
  children?: ReactNode;
  action?: ReactNode;
  className?: string;
}

export function EmptyState({ icon, title, children, action, className }: EmptyStateProps) {
  return (
    <div className={cx('flex flex-col items-start gap-3 rounded-md border border-dashed border-line-strong p-6 sm:p-8', className)}>
      <Icon icon={icon} size={28} className="text-accent-ink" />
      <h2 className="font-display text-2xl font-bold tracking-tight uppercase">{title}</h2>
      {children && <div className="max-w-prose text-muted">{children}</div>}
      {action}
    </div>
  );
}
