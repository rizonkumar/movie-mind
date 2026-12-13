import { Cancel01Icon, Video01Icon } from '@hugeicons/core-free-icons';
import { useQuery } from '@tanstack/react-query';
import { useEffect, useRef } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { Button } from '@/components/ui/Button';
import { Icon } from '@/components/ui/Icon';
import { Skeleton } from '@/components/ui/Skeleton';
import { ErrorState } from '@/components/ui/States';
import { pickTrailer } from '@/lib/tmdb/media';
import { tmdbQueries } from '@/lib/tmdb/queries';
import { parsePlayParam, PLAY_PARAM, VIDEO_PARAM } from './trailer';

/** The app-wide trailer player. Mounted once in the shell and opened by the ?play= search param. */
export function TrailerDialog() {
  const [params, setParams] = useSearchParams();
  const navigate = useNavigate();
  const target = parsePlayParam(params.get(PLAY_PARAM));
  const ref = useRef<HTMLDialogElement>(null);

  const videos = useQuery({
    ...tmdbQueries.videos(target?.mediaType ?? 'movie', target?.id ?? 0),
    enabled: Boolean(target),
  });
  const requested = params.get(VIDEO_PARAM);
  const trailer = (requested && videos.data?.find((v) => v.key === requested)) || pickTrailer(videos.data);

  useEffect(() => {
    const dialog = ref.current;
    if (!dialog) return;
    if (target && !dialog.open) dialog.showModal();
    if (!target && dialog.open) dialog.close();
  }, [target]);

  const close = () => {
    // Step back if we opened it in this session, so Back does not reopen it; otherwise just drop the param.
    if (window.history.state?.idx > 0) {
      navigate(-1);
    } else {
      setParams((prev) => {
        const next = new URLSearchParams(prev);
        next.delete(PLAY_PARAM);
        next.delete(VIDEO_PARAM);
        return next;
      }, { replace: true, preventScrollReset: true });
    }
  };

  return (
    <dialog
      ref={ref}
      aria-label="Trailer"
      onCancel={(e) => {
        e.preventDefault();
        close();
      }}
      onClick={(e) => {
        if (e.target === e.currentTarget) close();
      }}
      className="m-auto w-[min(64rem,calc(100vw-2rem))] max-w-none bg-transparent p-0 text-ink open:animate-pop backdrop:backdrop-blur-sm"
    >
      {target && (
        <div className="flex flex-col gap-3">
          <div className="flex items-center justify-between gap-4 text-white">
            <p className="truncate font-mono text-xs tracking-[0.12em] uppercase opacity-80">
              {trailer ? trailer.name : 'Trailer'}
            </p>
            <Button variant="onImage" size="iconSm" icon={Cancel01Icon} aria-label="Close trailer" onClick={close} autoFocus />
          </div>
          <div className="aspect-video w-full overflow-hidden rounded-md bg-black">
            {videos.isPending ? (
              <Skeleton className="size-full rounded-none" />
            ) : videos.isError ? (
              <div className="grid size-full place-items-center bg-surface p-4">
                <ErrorState error={videos.error} onRetry={() => void videos.refetch()} />
              </div>
            ) : trailer ? (
              <iframe
                className="size-full"
                src={`https://www.youtube-nocookie.com/embed/${trailer.key}?autoplay=1&rel=0&modestbranding=1`}
                title={trailer.name}
                allow="autoplay; encrypted-media; picture-in-picture; fullscreen"
                allowFullScreen
              />
            ) : (
              <div className="flex size-full flex-col items-center justify-center gap-3 bg-surface text-center">
                <Icon icon={Video01Icon} size={32} className="text-faint" />
                <p className="font-display text-2xl font-bold uppercase">No trailer yet</p>
                <p className="text-sm text-muted">TMDB has no trailer for this title.</p>
              </div>
            )}
          </div>
        </div>
      )}
    </dialog>
  );
}
