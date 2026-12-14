import { Link, useDocumentTitle } from '../router';
import { Icon } from '../components/Icon';
import { Chip, PageTitle, SamplePill } from '../components/ui';
import type { Tone } from '../components/ui';
import { formatMonth, getJourney, getProfile, getProject, getSettings } from '../data/selectors';
import { useContent } from '../data/ContentContext';
import { optimizeMediaUrl } from '../lib/cloudinary';
import type { JourneyKind } from '../data/types';

const KIND: Record<JourneyKind, { label: string; tone: Tone }> = {
  semester: { label: 'Semester', tone: 'mint' },
  lab: { label: 'Lab', tone: 'yellow' },
  'self-driven': { label: 'Self-driven', tone: 'orange' },
  client: { label: 'Client', tone: 'navy' },
  shipped: { label: 'Shipped', tone: 'cream' },
};

export function Journey() {
  const { content } = useContent();
  const profile = getProfile(content);
  const settings = getSettings(content);
  const entries = getJourney(content);
  useDocumentTitle(`${settings.pages.journeyTitle || 'Journey'} · ${profile.siteLabel}`);

  return (
    <div className="page page--narrow">
      <PageTitle eyebrow={settings.pages.journeyEyebrow || 'Semester by semester, and the work in between'}>
        {settings.pages.journeyTitle || 'Journey'}
      </PageTitle>
      {entries.length > 0 ? (
        <ol className="timeline">
          {entries.map((e) => {
            const project = e.projectSlug ? getProject(e.projectSlug, content) : undefined;
            const img = e.imageUrl ? optimizeMediaUrl(e.imageUrl) : '';
            const vid = e.videoUrl ? optimizeMediaUrl(e.videoUrl) : '';
            return (
              <li key={e.id} className="timeline__item">
                <span className="timeline__node" aria-hidden="true" />
                <article className="timeline__card">
                  <header className="timeline__head">
                    <time className="timeline__date" dateTime={e.date}>
                      {formatMonth(e.date)}
                    </time>
                    <Chip tone={KIND[e.kind].tone}>{KIND[e.kind].label}</Chip>
                    {e.sample ? <SamplePill /> : null}
                  </header>
                  <h2 className="timeline__title">{e.title}</h2>
                  <p>{e.summary}</p>
                  {img ? (
                    <div className="card__image">
                      <img src={img} alt={e.title} loading="lazy" />
                    </div>
                  ) : null}
                  {vid ? (
                    <div className="card__image">
                      <video src={vid} controls preload="metadata" className="media-video" />
                    </div>
                  ) : null}
                  {project ? (
                    <Link to={`/work/${project.slug}`} className="text-link">
                      {project.title}
                      <Icon name="arrowRight" size={16} />
                    </Link>
                  ) : null}
                </article>
              </li>
            );
          })}
        </ol>
      ) : (
        <div className="empty">
          <p className="empty__title">No journey entries yet</p>
          <p>Add milestones from the Admin Studio.</p>
        </div>
      )}
    </div>
  );
}
