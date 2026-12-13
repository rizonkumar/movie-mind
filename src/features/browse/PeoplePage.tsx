import { UserGroupIcon } from '@hugeicons/core-free-icons';
import { useInfiniteQuery } from '@tanstack/react-query';
import { PageHeader } from '@/components/layout/PageHeader';
import { InfiniteGrid } from '@/components/media/CardGrid';
import { PersonCard, PersonCardSkeleton } from '@/components/media/PersonCard';
import { EmptyState } from '@/components/ui/States';
import { useDocumentTitle } from '@/lib/hooks/useDocumentTitle';
import { tmdbQueries } from '@/lib/tmdb/queries';

export default function PeoplePage() {
  useDocumentTitle('People');
  const query = useInfiniteQuery(tmdbQueries.popularPeople());

  return (
    <div className="flex flex-col gap-8">
      <PageHeader kicker="In front of and behind the camera" title="People" note="The actors, directors and writers people are looking up most right now." />
      <div className="gutter">
        <InfiniteGrid
          label="Popular people"
          items={query.data?.items ?? []}
          getKey={(person) => person.id}
          renderItem={(person) => (
            <PersonCard
              id={person.id}
              name={person.name}
              profilePath={person.profilePath}
              caption={[person.department, person.knownFor.join(', ')].filter(Boolean).join(' · ')}
            />
          )}
          renderSkeleton={(i) => <PersonCardSkeleton key={i} />}
          isPending={query.isPending}
          error={query.error}
          onRetry={() => void query.refetch()}
          hasNextPage={query.hasNextPage}
          isFetchingNextPage={query.isFetchingNextPage}
          isFetchNextPageError={query.isFetchNextPageError}
          fetchNextPage={() => void query.fetchNextPage()}
          empty={<EmptyState icon={UserGroupIcon} title="No one here" />}
        />
      </div>
    </div>
  );
}
