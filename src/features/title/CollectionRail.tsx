import { useQuery } from '@tanstack/react-query';
import { MediaRail } from '@/components/media/MediaRail';
import { toSummaries } from '@/lib/tmdb/media';
import { tmdbQueries } from '@/lib/tmdb/queries';

/** Every film in the franchise, in release order. */
export function CollectionRail({ id, name }: { id: number; name: string }) {
  const query = useQuery({
    ...tmdbQueries.collection(id),
    select: (data) => toSummaries(data.parts, 'movie').sort((a, b) => (a.date ?? '9999').localeCompare(b.date ?? '9999')),
  });
  return <MediaRail title={name} note="The full collection, in release order" query={query} hideWhenEmpty />;
}
