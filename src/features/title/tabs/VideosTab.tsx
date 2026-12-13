import { PlayIcon, Video02Icon } from '@hugeicons/core-free-icons';
import { useState } from 'react';
import { usePlayTrailer } from '@/components/media/trailer';
import { Icon } from '@/components/ui/Icon';
import { Segmented } from '@/components/ui/Segmented';
import { EmptyState } from '@/components/ui/States';
import { formatDate } from '@/lib/tmdb/media';
import type { MediaType, TitleDetail } from '@/lib/tmdb/types';
import { youtubeVideos } from '../creditHelpers';

const TYPE_ORDER = ['Trailer', 'Teaser', 'Clip', 'Featurette', 'Behind the Scenes', 'Bloopers', 'Opening Credits'];

/** Every trailer, teaser, clip and featurette, filterable by type, each playable in the shared player. */
export function VideosTab({ detail, mediaType }: { detail: TitleDetail; mediaType: MediaType }) {
  const play = usePlayTrailer();
  const videos = youtubeVideos(detail);
  const types = [...new Set(videos.map((v) => v.type))].sort((a, b) => {
    const rank = (t: string) => (TYPE_ORDER.includes(t) ? TYPE_ORDER.indexOf(t) : 99);
    return rank(a) - rank(b);
  });
  const [type, setType] = useState('all');
  const shown = (type === 'all' ? videos : videos.filter((v) => v.type === type)).sort((a, b) =>
    (b.published_at ?? '').localeCompare(a.published_at ?? ''),
  );

  if (videos.length === 0) return <EmptyState icon={Video02Icon} title="No videos yet">TMDB has no trailers or clips for this title.</EmptyState>;

  const options = [
    { value: 'all', label: `All ${videos.length}` },
    ...types.map((t) => ({ value: t, label: `${t}s ${videos.filter((v) => v.type === t).length}`.replace('ss ', 's ') })),
  ];

  return (
    <div className="flex flex-col gap-6">
      {types.length > 1 && <Segmented label="Video type" value={type} options={options} onChange={setType} className="max-w-full self-start overflow-x-auto no-scrollbar" />}
      <ul className="grid gap-x-4 gap-y-6 sm:grid-cols-2 lg:grid-cols-3 2xl:grid-cols-4">
        {shown.map((video) => (
          <li key={video.id}>
            <button type="button" onClick={() => play(mediaType, detail.id, video.key)} className="group flex w-full cursor-pointer flex-col gap-2.5 text-left">
              <span className="relative block aspect-video overflow-hidden rounded-md border border-line bg-raised transition-[border-color] group-hover:border-accent group-focus-visible:outline-2 group-focus-visible:outline-accent">
                <img src={`https://i.ytimg.com/vi/${video.key}/hqdefault.jpg`} alt="" loading="lazy" decoding="async" className="size-full object-cover" />
                <span className="absolute inset-0 grid place-items-center bg-black/20 transition-colors group-hover:bg-black/35">
                  <span className="grid size-12 place-items-center rounded-full bg-accent text-on-accent">
                    <Icon icon={PlayIcon} size={20} strokeWidth={2} />
                  </span>
                </span>
                <span className="absolute top-2 left-2 rounded-sm bg-black/70 px-1.5 py-0.5 font-mono text-2xs tracking-wider text-white uppercase">{video.type}</span>
              </span>
              <span className="line-clamp-2 font-semibold group-hover:text-accent-ink">{video.name}</span>
              {video.published_at && <span className="-mt-1.5 font-mono text-xs text-faint">{formatDate(video.published_at.slice(0, 10), 'short')}</span>}
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
