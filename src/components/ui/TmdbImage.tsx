import { Film02Icon, UserIcon } from '@hugeicons/core-free-icons';
import { useState } from 'react';
import { cx } from '@/lib/cx';
import { tmdbImage, tmdbSrcSet, type ImageSize, type PosterSize, type BackdropSize } from '@/lib/tmdb/images';
import { Icon } from './Icon';

interface TmdbImageProps {
  path: string | null | undefined;
  alt: string;
  size: ImageSize;
  srcSetSizes?: (PosterSize | BackdropSize)[];
  sizes?: string;
  /** What to show when there is no image: a title card or a person silhouette with initials. */
  fallback?: 'title' | 'person';
  className?: string;
  priority?: boolean;
}

function initials(name: string): string {
  return name
    .split(/\s+/)
    .slice(0, 2)
    .map((part) => part[0] ?? '')
    .join('')
    .toUpperCase();
}

/**
 * A TMDB image that fills its parent (give the parent the aspect ratio).
 * Missing or broken images become a designed card instead of a broken icon.
 */
export function TmdbImage({ path, alt, size, srcSetSizes, sizes, fallback = 'title', className, priority }: TmdbImageProps) {
  const [failedPath, setFailedPath] = useState<string | null | undefined>(null);
  const src = tmdbImage(path, size);

  if (!src || failedPath === path) {
    return (
      <div
        className={cx(
          'flex size-full flex-col justify-between bg-raised p-3 text-muted',
          fallback === 'person' && 'items-center justify-center',
          className,
        )}
        role="img"
        aria-label={alt}
      >
        {fallback === 'person' ? (
          <>
            <Icon icon={UserIcon} size={28} className="text-faint" />
            <span className="mt-2 font-display text-2xl font-bold text-ink/70">{initials(alt)}</span>
          </>
        ) : (
          <>
            <Icon icon={Film02Icon} size={18} className="text-faint" />
            <span className="line-clamp-4 font-display text-xl leading-[1.05] font-bold text-ink/80 uppercase">
              {alt}
            </span>
          </>
        )}
      </div>
    );
  }

  return (
    <img
      src={src}
      srcSet={srcSetSizes ? tmdbSrcSet(path, srcSetSizes) : undefined}
      sizes={sizes}
      alt={alt}
      loading={priority ? 'eager' : 'lazy'}
      fetchPriority={priority ? 'high' : undefined}
      decoding="async"
      onError={() => setFailedPath(path)}
      className={cx('size-full bg-raised object-cover', className)}
    />
  );
}
