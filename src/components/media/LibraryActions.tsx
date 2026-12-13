import {
  Bookmark02Icon,
  CheckmarkCircle02Icon,
  FavouriteIcon,
} from '@hugeicons/core-free-icons';
import { Button } from '@/components/ui/Button';
import type { IconSvgElement } from '@/components/ui/Icon';
import { cx } from '@/lib/cx';
import { useAppDispatch, useAppSelector } from '@/store';
import { libraryActions, libraryKey, type LibraryItem, type ListId } from '@/store/librarySlice';

const ACTIONS: { list: ListId; icon: IconSvgElement; off: string; on: string; iconOnly?: boolean }[] = [
  { list: 'watchlist', icon: Bookmark02Icon, off: 'Watchlist', on: 'On watchlist' },
  { list: 'watched', icon: CheckmarkCircle02Icon, off: 'Mark watched', on: 'Watched' },
  { list: 'favorites', icon: FavouriteIcon, off: 'Add to favourites', on: 'Favourite', iconOnly: true },
];

/** Watchlist, watched and favourite toggles. Pressed state is announced, not just coloured. */
export function LibraryActions({ item, onImage }: { item: Omit<LibraryItem, 'addedAt'>; onImage?: boolean }) {
  const dispatch = useAppDispatch();
  const key = libraryKey(item.mediaType, item.id);
  const lists = useAppSelector((s) => s.library);

  return (
    <div className="flex flex-wrap gap-2">
      {ACTIONS.map(({ list, icon, off, on, iconOnly }) => {
        const active = Boolean(lists[list][key]);
        return (
          <Button
            key={list}
            variant={onImage ? 'onImage' : 'secondary'}
            size={iconOnly ? 'icon' : 'md'}
            icon={icon}
            aria-pressed={active}
            aria-label={iconOnly ? (active ? `Remove ${item.title} from favourites` : `Add ${item.title} to favourites`) : undefined}
            onClick={() => dispatch(libraryActions.toggle({ list, item }))}
            title={active ? on : off}
            className={cx(
              !iconOnly && 'max-sm:w-11 max-sm:px-0',
              active && !onImage && 'border-accent-ink/60 bg-accent/15 text-ink hover:bg-accent/25',
              active && onImage && 'border-accent bg-accent/30 hover:bg-accent/40',
              active && '[&_svg]:text-accent-ink',
              active && onImage && '[&_svg]:text-accent',
            )}
          >
            {!iconOnly && <span className="max-sm:sr-only">{active ? on : off}</span>}
          </Button>
        );
      })}
    </div>
  );
}
