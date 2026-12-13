import { useQuery } from '@tanstack/react-query';
import { useParams } from 'react-router';
import { NotFound } from '@/app/RouteError';
import { MediaRail } from '@/components/media/MediaRail';
import { ErrorState } from '@/components/ui/States';
import { TabNav } from '@/components/ui/TabNav';
import { useActiveTab, type TabItem } from '@/components/ui/tabState';
import { TmdbError } from '@/lib/tmdb/client';
import { useDocumentTitle } from '@/lib/hooks/useDocumentTitle';
import { useRecordView } from '@/lib/hooks/useRecordView';
import { titleOf, toSummaries, yearOf } from '@/lib/tmdb/media';
import { tmdbQueries } from '@/lib/tmdb/queries';
import type { MediaType, TitleDetail } from '@/lib/tmdb/types';
import { CollectionRail } from './CollectionRail';
import { castOf, youtubeVideos } from './creditHelpers';
import { Seasons } from './Seasons';
import { CastCrewTab } from './tabs/CastCrewTab';
import { ImagesTab } from './tabs/ImagesTab';
import { OverviewTab } from './tabs/OverviewTab';
import { ReviewsTab } from './tabs/ReviewsTab';
import { VideosTab } from './tabs/VideosTab';
import { TitleHero, TitlePageSkeleton } from './TitleHero';

type TabId = 'overview' | 'cast' | 'episodes' | 'videos' | 'images' | 'reviews';

function tabsFor(detail: TitleDetail, mediaType: MediaType): TabItem<TabId>[] {
  const images = (detail.images?.backdrops?.length ?? 0) + (detail.images?.posters?.length ?? 0);
  return [
    { id: 'overview', label: 'Overview' },
    { id: 'cast', label: 'Cast & crew', count: castOf(detail, mediaType).length || undefined },
    ...(mediaType === 'tv' ? [{ id: 'episodes' as const, label: 'Episodes', count: detail.number_of_episodes }] : []),
    { id: 'videos', label: 'Videos', count: youtubeVideos(detail).length },
    { id: 'images', label: 'Images', count: images },
    { id: 'reviews', label: 'Reviews', count: detail.reviews?.total_results ?? 0 },
  ];
}

function TabPanel({ tab, detail, mediaType }: { tab: TabId; detail: TitleDetail; mediaType: MediaType }) {
  switch (tab) {
    case 'cast':
      return <CastCrewTab detail={detail} mediaType={mediaType} />;
    case 'episodes':
      return <Seasons tvId={detail.id} seasons={detail.seasons ?? []} />;
    case 'videos':
      return <VideosTab detail={detail} mediaType={mediaType} />;
    case 'images':
      return <ImagesTab images={detail.images} title={titleOf(detail)} />;
    case 'reviews':
      return <ReviewsTab reviews={detail.reviews?.results ?? []} />;
    default:
      return <OverviewTab detail={detail} mediaType={mediaType} />;
  }
}

function TitleBody({ detail, mediaType }: { detail: TitleDetail; mediaType: MediaType }) {
  const tabs = tabsFor(detail, mediaType);
  const tab = useActiveTab(tabs);
  const options = tmdbQueries.title(mediaType, detail.id);
  // Two cheap views onto the same cached response, shaped for rails.
  const recommendations = useQuery({ ...options, select: (d) => toSummaries(d.recommendations?.results ?? [], mediaType) });
  const similar = useQuery({ ...options, select: (d) => toSummaries(d.similar?.results ?? [], mediaType) });

  return (
    <div className="flex flex-col gap-10 pb-4">
      <TitleHero detail={detail} mediaType={mediaType} />
      <div>
        <TabNav tabs={tabs} label="Title sections" />
        <div key={tab} className="gutter animate-enter pt-8">
          <TabPanel tab={tab} detail={detail} mediaType={mediaType} />
        </div>
      </div>
      <div className="flex flex-col gap-12 pt-4">
        {detail.belongs_to_collection && <CollectionRail id={detail.belongs_to_collection.id} name={detail.belongs_to_collection.name} />}
        <MediaRail title="If you liked this" note="Recommended by TMDB members" query={recommendations} hideWhenEmpty />
        <MediaRail title="More like this" note="Similar genres and keywords" query={similar} hideWhenEmpty />
      </div>
    </div>
  );
}

/** Detail page for a film or a series. One request loads everything via append_to_response. */
export function TitlePage({ mediaType }: { mediaType: MediaType }) {
  const id = Number(useParams().id);
  const valid = Number.isInteger(id) && id > 0;
  const query = useQuery({ ...tmdbQueries.title(mediaType, id), enabled: valid });
  const detail = query.data;
  useDocumentTitle(detail ? titleOf(detail) : null);
  useRecordView(
    detail
      ? { id: detail.id, mediaType, title: titleOf(detail), imagePath: detail.poster_path ?? null, year: yearOf(detail.release_date || detail.first_air_date) }
      : null,
  );

  if (!valid) return <NotFound />;
  if (query.isPending) return <TitlePageSkeleton />;
  if (query.isError) {
    if (query.error instanceof TmdbError && query.error.kind === 'not-found') return <NotFound />;
    return (
      <div className="gutter">
        <ErrorState error={query.error} onRetry={() => void query.refetch()} retrying={query.isFetching} size="page" />
      </div>
    );
  }
  if (!detail) return null;
  return <TitleBody detail={detail} mediaType={mediaType} />;
}
