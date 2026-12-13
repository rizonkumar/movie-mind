/* Only the TMDB fields the app reads. Everything is optional where TMDB omits it in practice. */

export type MediaType = 'movie' | 'tv';
export type AnyMediaType = MediaType | 'person';

export interface Paged<T> {
  page: number;
  results: T[];
  total_pages: number;
  total_results: number;
}

export interface RawMedia {
  id: number;
  media_type?: AnyMediaType;
  title?: string;
  name?: string;
  original_title?: string;
  original_name?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  profile_path?: string | null;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  release_date?: string;
  first_air_date?: string;
  genre_ids?: number[];
  known_for_department?: string;
  known_for?: RawMedia[];
  character?: string;
  job?: string;
  department?: string;
  episode_count?: number;
}

export interface Genre {
  id: number;
  name: string;
}

export interface Video {
  id: string;
  key: string;
  name: string;
  site: string;
  type: string;
  official?: boolean;
  published_at?: string;
}

export interface CastMember {
  id: number;
  name: string;
  character?: string;
  profile_path?: string | null;
  order?: number;
  roles?: { character: string; episode_count: number }[];
  total_episode_count?: number;
}

export interface CrewMember {
  id: number;
  name: string;
  job?: string;
  department?: string;
  profile_path?: string | null;
  jobs?: { job: string }[];
}

export interface Provider {
  provider_id: number;
  provider_name: string;
  logo_path: string;
  display_priority?: number;
}

export interface RegionProviders {
  link?: string;
  flatrate?: Provider[];
  rent?: Provider[];
  buy?: Provider[];
  free?: Provider[];
  ads?: Provider[];
}

export interface Season {
  id: number;
  name: string;
  season_number: number;
  episode_count: number;
  air_date?: string | null;
  poster_path?: string | null;
  overview?: string;
  vote_average?: number;
}

export interface Episode {
  id: number;
  name: string;
  episode_number: number;
  air_date?: string | null;
  runtime?: number | null;
  overview?: string;
  still_path?: string | null;
  vote_average?: number;
}

export interface ImageAsset {
  file_path: string;
  width: number;
  height: number;
  aspect_ratio: number;
  vote_average?: number;
  iso_639_1?: string | null;
}

export interface ImageSet {
  backdrops?: ImageAsset[];
  posters?: ImageAsset[];
  logos?: ImageAsset[];
  profiles?: ImageAsset[];
}

export interface Review {
  id: string;
  author: string;
  content: string;
  created_at: string;
  url?: string;
  author_details?: { username?: string; rating?: number | null; avatar_path?: string | null };
}

export interface EpisodeRef {
  id: number;
  name: string;
  air_date?: string | null;
  episode_number: number;
  season_number: number;
  overview?: string;
}

export interface SeasonDetail extends Season {
  episodes: Episode[];
}

export interface TitleDetail {
  id: number;
  title?: string;
  name?: string;
  tagline?: string;
  overview?: string;
  poster_path?: string | null;
  backdrop_path?: string | null;
  vote_average?: number;
  vote_count?: number;
  popularity?: number;
  release_date?: string;
  first_air_date?: string;
  last_air_date?: string;
  runtime?: number;
  episode_run_time?: number[];
  number_of_seasons?: number;
  number_of_episodes?: number;
  status?: string;
  budget?: number;
  revenue?: number;
  homepage?: string;
  original_language?: string;
  spoken_languages?: { english_name: string; iso_639_1: string }[];
  genres?: Genre[];
  production_companies?: { id: number; name: string; logo_path?: string | null }[];
  networks?: { id: number; name: string; logo_path?: string | null }[];
  created_by?: { id: number; name: string }[];
  seasons?: Season[];
  belongs_to_collection?: { id: number; name: string; poster_path?: string | null; backdrop_path?: string | null } | null;
  credits?: { cast: CastMember[]; crew: CrewMember[] };
  aggregate_credits?: { cast: CastMember[]; crew: CrewMember[] };
  videos?: { results: Video[] };
  recommendations?: Paged<RawMedia>;
  similar?: Paged<RawMedia>;
  'watch/providers'?: { results: Record<string, RegionProviders> };
  external_ids?: ExternalIds;
  images?: ImageSet;
  reviews?: Paged<Review>;
  keywords?: { keywords?: Genre[]; results?: Genre[] };
  production_countries?: { iso_3166_1: string; name: string }[];
  origin_country?: string[];
  original_title?: string;
  original_name?: string;
  in_production?: boolean;
  type?: string;
  imdb_id?: string | null;
  next_episode_to_air?: EpisodeRef | null;
  last_episode_to_air?: EpisodeRef | null;
  release_dates?: {
    results: { iso_3166_1: string; release_dates: { certification: string; type: number; release_date: string; note?: string }[] }[];
  };
  content_ratings?: { results: { iso_3166_1: string; rating: string }[] };
}

export interface ExternalIds {
  imdb_id?: string | null;
  wikidata_id?: string | null;
  instagram_id?: string | null;
  twitter_id?: string | null;
  facebook_id?: string | null;
}

export interface PersonCredit extends RawMedia {
  credit_id: string;
}

export interface PersonDetail {
  id: number;
  name: string;
  biography?: string;
  birthday?: string | null;
  deathday?: string | null;
  place_of_birth?: string | null;
  profile_path?: string | null;
  known_for_department?: string;
  also_known_as?: string[];
  homepage?: string | null;
  combined_credits?: { cast: PersonCredit[]; crew: PersonCredit[] };
  external_ids?: ExternalIds;
  images?: ImageSet;
  gender?: number;
  popularity?: number;
}

export interface CollectionDetail {
  id: number;
  name: string;
  overview?: string;
  parts: RawMedia[];
}
