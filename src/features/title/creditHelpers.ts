import type { CastMember, CrewMember, MediaType, TitleDetail, Video } from '@/lib/tmdb/types';

export function youtubeVideos(detail: TitleDetail): Video[] {
  return (detail.videos?.results ?? []).filter((v) => v.site === 'YouTube');
}

export function castOf(detail: TitleDetail, mediaType: MediaType): CastMember[] {
  return (mediaType === 'tv' ? detail.aggregate_credits?.cast : detail.credits?.cast) ?? [];
}

export function crewOf(detail: TitleDetail, mediaType: MediaType): CrewMember[] {
  return (mediaType === 'tv' ? detail.aggregate_credits?.crew : detail.credits?.crew) ?? [];
}

export function characterOf(member: CastMember): string | null {
  if (member.character) return member.character;
  const role = member.roles?.[0];
  if (!role) return null;
  return member.total_episode_count ? `${role.character} · ${member.total_episode_count} ep` : role.character;
}

export function jobsOf(member: CrewMember): string[] {
  return member.job ? [member.job] : (member.jobs ?? []).map((j) => j.job);
}

export interface Department {
  name: string;
  people: { id: number; name: string; jobs: string[] }[];
}

const DEPARTMENT_ORDER = ['Directing', 'Writing', 'Production', 'Camera', 'Editing', 'Sound', 'Art', 'Costume & Make-Up', 'Visual Effects', 'Crew', 'Lighting'];

/** Crew grouped by department, one entry per person with every job they did. */
export function crewByDepartment(crew: CrewMember[]): Department[] {
  const departments = new Map<string, Map<number, { id: number; name: string; jobs: string[] }>>();
  for (const member of crew) {
    const dept = member.department ?? 'Crew';
    const people = departments.get(dept) ?? new Map();
    const entry = people.get(member.id) ?? { id: member.id, name: member.name, jobs: [] };
    entry.jobs = [...new Set([...entry.jobs, ...jobsOf(member)])];
    people.set(member.id, entry);
    departments.set(dept, people);
  }
  const rank = (name: string) => {
    const i = DEPARTMENT_ORDER.indexOf(name);
    return i === -1 ? DEPARTMENT_ORDER.length : i;
  };
  return [...departments.entries()]
    .map(([name, people]) => ({ name, people: [...people.values()] }))
    .sort((a, b) => rank(a.name) - rank(b.name));
}
