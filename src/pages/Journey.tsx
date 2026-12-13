import { Link, useDocumentTitle } from '../router';
import { Icon } from '../components/Icon';
import { Chip, PageTitle, SamplePill } from '../components/ui';
import type { Tone } from '../components/ui';
import { formatMonth, getJourney, getProject } from '../data/selectors';
import type { JourneyKind } from '../data/types';

const KIND: Record<JourneyKind, { label: string; tone: Tone }> = {
  semester: { label: 'Semester', tone: 'mint' },
  lab: { label: 'Lab', tone: 'yellow' },
  'self-driven': { label: 'Self-driven', tone: 'orange' },
  client: { label: 'Client', tone: 'navy' },
  shipped: { label: 'Shipped', tone: 'cream' },
};

export function Journey() {
  const entries = getJourney();
  useDocumentTitle('Journey · Bench Log');

  return (
    <div className="page page--narrow">
      <PageTitle eyebrow="Semester by semester, and the work in between">Journey</PageTitle>
      <ol className="timeline">
        {entries.map((e) => {
          const project = e.projectSlug ? getProject(e.projectSlug) : undefined;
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
    </div>
  );
}
