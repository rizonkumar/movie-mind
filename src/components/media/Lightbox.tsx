import { ArrowLeft01Icon, ArrowRight01Icon, Cancel01Icon, Download04Icon } from '@hugeicons/core-free-icons';
import { useEffect, useRef, type KeyboardEvent } from 'react';
import { Button } from '@/components/ui/Button';
import { buttonClass } from '@/components/ui/buttonStyles';
import { Icon } from '@/components/ui/Icon';
import { tmdbImage } from '@/lib/tmdb/images';
import type { ImageAsset } from '@/lib/tmdb/types';

interface LightboxProps {
  images: ImageAsset[];
  index: number | null;
  onIndexChange: (index: number | null) => void;
  label: string;
}

/** Full-screen image viewer: arrow keys step through, Escape closes, focus stays inside. */
export function Lightbox({ images, index, onIndexChange, label }: LightboxProps) {
  const ref = useRef<HTMLDialogElement>(null);
  const image = index === null ? undefined : images[index];

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (image && !dialog.open) dialog.showModal();
    if (!image && dialog.open) dialog.close();
  }, [image]);

  const step = (delta: number) => {
    if (index === null) return;
    onIndexChange((index + delta + images.length) % images.length);
  };

  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === 'ArrowRight') step(1);
    if (event.key === 'ArrowLeft') step(-1);
  };

  const original = tmdbImage(image?.file_path, 'original');

  return (
    <dialog
      ref={ref}
      aria-label={label}
      onClose={() => onIndexChange(null)}
      onKeyDown={onKeyDown}
      onClick={(e) => {
        if (e.target === e.currentTarget) onIndexChange(null);
      }}
      className="m-auto h-dvh max-h-none w-screen max-w-none bg-transparent p-0 text-white"
    >
      {image && (
        <div className="flex h-full flex-col gap-3 p-3 sm:p-6" onClick={(e) => e.target === e.currentTarget && onIndexChange(null)}>
          <div className="flex items-center justify-between gap-3">
            <p className="font-mono text-xs tracking-[0.12em] uppercase opacity-80 tabular-nums">
              {label} · {(index ?? 0) + 1} / {images.length} · {image.width}×{image.height}
            </p>
            <div className="flex gap-2">
              {original && (
                <a href={original} target="_blank" rel="noopener noreferrer" aria-label="Open full resolution" title="Open full resolution" className={buttonClass('onImage', 'iconSm')}>
                  <Icon icon={Download04Icon} size={18} />
                </a>
              )}
              <Button variant="onImage" size="iconSm" icon={Cancel01Icon} aria-label="Close" onClick={() => onIndexChange(null)} autoFocus />
            </div>
          </div>
          <div className="relative flex min-h-0 flex-1 items-center justify-center">
            <img
              key={image.file_path}
              src={tmdbImage(image.file_path, image.aspect_ratio > 1 ? 'w1280' : 'w780') ?? ''}
              alt=""
              className="max-h-full max-w-full animate-pop rounded-sm object-contain"
            />
            {images.length > 1 && (
              <>
                <Button variant="onImage" size="icon" icon={ArrowLeft01Icon} aria-label="Previous image" onClick={() => step(-1)} className="absolute left-0 sm:left-2" />
                <Button variant="onImage" size="icon" icon={ArrowRight01Icon} aria-label="Next image" onClick={() => step(1)} className="absolute right-0 sm:right-2" />
              </>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
