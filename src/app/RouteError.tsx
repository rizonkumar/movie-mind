import { FireIcon, Home11Icon, RefreshIcon, Search01Icon } from '@hugeicons/core-free-icons';
import { useQuery } from '@tanstack/react-query';
import type { ReactNode } from 'react';
import { isRouteErrorResponse, useLocation, useRouteError } from 'react-router';
import { MediaRail } from '@/components/media/MediaRail';
import { useOpenSearch } from '@/components/search/searchContext';
import { Button, ButtonLink } from '@/components/ui/Button';
import { FilmStrip } from '@/components/ui/FilmStrip';
import { useDocumentTitle } from '@/lib/hooks/useDocumentTitle';
import { tmdbQueries } from '@/lib/tmdb/queries';

interface ScreenProps {
  code: string;
  title: string;
  body: ReactNode;
  actions: ReactNode;
  footer?: ReactNode;
}

/** Shared layout for full-page states: a film frame with an outlined code, the message and next steps. */
function StateScreen({ code, title, body, actions, footer }: ScreenProps) {
  return (
    <div className="flex flex-col gap-12 py-10 sm:py-14">
      <div className="gutter">
        <FilmStrip className="mx-auto max-w-4xl">
          <div className="flex flex-col gap-8 md:flex-row md:items-center md:gap-12">
            <p
              aria-hidden="true"
              className="font-display text-[clamp(6rem,18vw,11rem)] leading-[0.8] font-black text-transparent [-webkit-text-stroke:2px_var(--accent)]"
            >
              {code}
            </p>
            <div className="flex min-w-0 flex-col items-start gap-4">
              <h1 className="font-display text-[clamp(2.25rem,5vw,3.5rem)] leading-[0.9] font-extrabold tracking-[-0.01em] uppercase">{title}</h1>
              <div className="max-w-prose text-white/75">{body}</div>
              <div className="flex flex-wrap gap-2 pt-1">{actions}</div>
            </div>
          </div>
        </FilmStrip>
      </div>
      {footer}
    </div>
  );
}

function SuggestionsRail() {
  const trending = useQuery(tmdbQueries.trending('all', 'day'));
  return <MediaRail title="Something else to watch" note="Trending today" query={trending} showType hideWhenEmpty limit={12} />;
}

export function NotFound() {
  useDocumentTitle('Not found');
  const openSearch = useOpenSearch();
  const { pathname } = useLocation();
  return (
    <StateScreen
      code="404"
      title="This scene was cut"
      body={
        <p>
          Nothing lives at <code className="rounded-sm bg-white/10 px-1.5 py-0.5 font-mono text-sm break-all text-white">{pathname}</code>. The link may be
          old, or the title was removed from TMDB.
        </p>
      }
      actions={
        <>
          {openSearch && (
            <Button variant="primary" icon={Search01Icon} onClick={openSearch}>
              Search instead
            </Button>
          )}
          <ButtonLink to="/" variant="onImage" icon={Home11Icon}>
            Home
          </ButtonLink>
          <ButtonLink to="/trending" variant="onImage" icon={FireIcon}>
            Trending
          </ButtonLink>
        </>
      }
      footer={<SuggestionsRail />}
    />
  );
}

/** Last line of defence: a render crash or a failed lazy chunk lands here instead of a blank page. */
export function RouteError() {
  const error = useRouteError();
  useDocumentTitle('Something broke');
  if (isRouteErrorResponse(error) && error.status === 404) return <NotFound />;

  const message = error instanceof Error ? error.message : String(error);
  const chunkFailed = /dynamically imported module|Importing a module script|requested module/i.test(message);

  return (
    <StateScreen
      code={chunkFailed ? 'NEW' : 'ERR'}
      title={chunkFailed ? 'A new version is out' : 'The projector jammed'}
      body={
        <div className="flex flex-col gap-3">
          <p>
            {chunkFailed
              ? 'Part of the app changed while you had it open. Reload to pick up the latest version.'
              : 'Something broke while showing this page. Reloading usually fixes it; your library is saved on this device either way.'}
          </p>
          <details className="text-sm">
            <summary className="cursor-pointer font-semibold text-white/90">Technical details</summary>
            <pre className="mt-2 max-h-48 overflow-auto rounded-sm bg-white/10 p-3 font-mono text-xs break-words whitespace-pre-wrap text-white/80">
              {import.meta.env.DEV && error instanceof Error ? error.stack : message}
            </pre>
          </details>
        </div>
      }
      actions={
        <>
          <Button variant="primary" icon={RefreshIcon} onClick={() => window.location.reload()}>
            Reload
          </Button>
          <ButtonLink to="/" variant="onImage" icon={Home11Icon}>
            Home
          </ButtonLink>
        </>
      }
    />
  );
}
