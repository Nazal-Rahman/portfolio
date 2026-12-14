import { Link, useDocumentTitle, useLocation } from '../router';
import { PageTitle, ProjectRow } from '../components/ui';
import {
  ELECTRONICS_KINDS,
  WEB_KINDS,
  filterProjects,
  getProfile,
  getSettings,
  parseFilters,
} from '../data/selectors';
import { useContent } from '../data/ContentContext';
import type { Track } from '../data/selectors';

const TRACKS: { value: Track; label: string }[] = [
  { value: 'all', label: 'All' },
  { value: 'web', label: 'Web' },
  { value: 'electronics', label: 'Electronics' },
];

function href(track: Track, kind: string): string {
  const q = new URLSearchParams();
  if (track !== 'all') q.set('track', track);
  if (kind !== 'all') q.set('kind', kind);
  const s = q.toString();
  return s ? `/work?${s}` : '/work';
}

export function Work() {
  const { search } = useLocation();
  const { content } = useContent();
  const profile = getProfile(content);
  const settings = getSettings(content);
  const { track, kind } = parseFilters(search);
  const projects = filterProjects(track, kind, content);
  useDocumentTitle(`${settings.pages.workTitle || 'Work'} · ${profile.siteLabel}`);

  const kinds = track === 'web' ? WEB_KINDS : track === 'electronics' ? ELECTRONICS_KINDS : [];

  return (
    <div className="page page--work">
      <PageTitle eyebrow={settings.pages.workEyebrow || 'Everything I have built'}>
        {settings.pages.workTitle || 'Work'}
      </PageTitle>

      <section className="filters" aria-label="Filter projects">
        <div className="filters__group">
          <p className="filters__label" id="track-label">
            Track
          </p>
          <ul className="segmented segmented--links" aria-labelledby="track-label">
            {TRACKS.map((t) => (
              <li key={t.value}>
                <Link
                  to={href(t.value, 'all')}
                  className="segmented__btn"
                  aria-current={track === t.value ? 'true' : undefined}
                >
                  {t.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>

        {kinds.length > 0 ? (
          <div className="filters__group">
            <p className="filters__label" id="kind-label">
              Kind
            </p>
            <ul className="segmented segmented--links segmented--wrap" aria-labelledby="kind-label">
              {kinds.map((k) => (
                <li key={k.value}>
                  <Link
                    to={href(track, k.value)}
                    className="segmented__btn"
                    aria-current={kind === k.value ? 'true' : undefined}
                  >
                    {k.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>
        ) : null}

        <p className="filters__count" role="status">
          {projects.length} {projects.length === 1 ? 'project' : 'projects'}
        </p>
      </section>

      {projects.length > 0 ? (
        <ol className="rows">
          {projects.map((p, i) => (
            <ProjectRow key={p.slug} project={p} index={i} />
          ))}
        </ol>
      ) : (
        <div className="empty">
          <p className="empty__title">Nothing here yet</p>
          <p>No projects match this filter.</p>
          <Link to="/work" className="btn btn--orange">
            Reset filters
          </Link>
        </div>
      )}
    </div>
  );
}
