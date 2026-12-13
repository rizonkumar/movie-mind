import { Image02Icon } from '@hugeicons/core-free-icons';
import { useState } from 'react';
import { Lightbox } from '@/components/media/Lightbox';
import { Segmented } from '@/components/ui/Segmented';
import { EmptyState } from '@/components/ui/States';
import { TmdbImage } from '@/components/ui/TmdbImage';
import { cx } from '@/lib/cx';
import type { ImageAsset, ImageSet } from '@/lib/tmdb/types';

type Kind = 'backdrops' | 'posters';
const PAGE = 24;

/** Backdrops and posters in a grid; any image opens full screen. */
export function ImagesTab({ images, title }: { images?: ImageSet; title: string }) {
  const sets: Record<Kind, ImageAsset[]> = { backdrops: images?.backdrops ?? [], posters: images?.posters ?? [] };
  const [kind, setKind] = useState<Kind>(sets.backdrops.length ? 'backdrops' : 'posters');
  const [limit, setLimit] = useState(PAGE);
  const [open, setOpen] = useState<number | null>(null);
  const list = sets[kind];

  if (sets.backdrops.length + sets.posters.length === 0) {
    return <EmptyState icon={Image02Icon} title="No images yet">TMDB has no stills or posters for this title.</EmptyState>;
  }

  const wide = kind === 'backdrops';
  return (
    <div className="flex flex-col gap-6">
      <Segmented
        label="Image type"
        value={kind}
        onChange={(k) => {
          setKind(k);
          setLimit(PAGE);
        }}
        options={[
          { value: 'backdrops', label: `Backdrops ${sets.backdrops.length}` },
          { value: 'posters', label: `Posters ${sets.posters.length}` },
        ]}
        className="self-start"
      />
      <ul className={cx('grid gap-3', wide ? 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3' : 'grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6')}>
        {list.slice(0, limit).map((image, i) => (
          <li key={image.file_path}>
            <button
              type="button"
              onClick={() => setOpen(i)}
              aria-label={`Open ${kind === 'backdrops' ? 'backdrop' : 'poster'} ${i + 1}`}
              className={cx('block w-full cursor-pointer overflow-hidden rounded-md border border-line bg-raised transition-[border-color] hover:border-accent', wide ? 'aspect-video' : 'aspect-[2/3]')}
            >
              <TmdbImage path={image.file_path} alt="" size={wide ? 'w780' : 'w342'} />
            </button>
          </li>
        ))}
      </ul>
      {list.length > limit && (
        <button type="button" onClick={() => setLimit((l) => l + PAGE)} className="self-start text-sm font-semibold text-accent-ink hover:text-ink">
          Show {Math.min(PAGE, list.length - limit)} more of {list.length - limit}
        </button>
      )}
      <Lightbox images={list} index={open} onIndexChange={setOpen} label={`${title} ${kind}`} />
    </div>
  );
}
