import { Link } from '../router';
import { Icon } from './Icon';
import { Art } from './Art';
import { Chip, LinkRow, SamplePill, StatusMeter, Tabs } from './ui';
import { CATEGORY_LABEL, KIND_LABEL } from '../data/selectors';
import type { Project } from '../data/types';

/** Featured build: a navy cover card beside a tabbed sheet (Overview, Parts, Links). */
export function Featured({ project }: { project: Project }) {
  const parts = project.circuit?.text;

  return (
    <article className="featured" aria-label="Featured project">
      <div className="cover">
        <p className="cover__eyebrow">Featured build</p>
        <div className="cover__label">
          <h2 className="cover__title">{project.title}</h2>
          {project.sample ? <SamplePill /> : null}
        </div>
        <div className="cover__photo">
          <Art kind={project.kind} />
        </div>
        <p className="cover__word" aria-hidden="true">
          {KIND_LABEL[project.kind]}
        </p>
        <span className="cover__spark" aria-hidden="true">
          <Icon name="bolt" size={30} strokeWidth={2.2} />
        </span>
      </div>

      <div className="sheet">
        <Tabs
          label="Featured project details"
          tabs={[
            {
              id: 'overview',
              label: 'Overview',
              content: (
                <>
                  <p className="sheet__lede">{project.summary}</p>
                  <dl className="facts">
                    <div>
                      <dt>Type</dt>
                      <dd>
                        {CATEGORY_LABEL[project.category]}, {KIND_LABEL[project.kind]}
                      </dd>
                    </div>
                    <div>
                      <dt>Year</dt>
                      <dd>{project.year}</dd>
                    </div>
                    <div>
                      <dt>Role</dt>
                      <dd>{project.role}</dd>
                    </div>
                    <div>
                      <dt>Status</dt>
                      <dd>
                        <StatusMeter status={project.status} />
                      </dd>
                    </div>
                  </dl>
                  <Link to={`/work/${project.slug}`} className="btn btn--orange">
                    Read the full build
                    <Icon name="arrowRight" size={18} />
                  </Link>
                </>
              ),
            },
            {
              id: 'parts',
              label: 'Parts',
              content: (
                <>
                  <ol className="parts">
                    {project.stack.map((item, i) => (
                      <li key={item}>
                        <span className="parts__n">{String(i + 1).padStart(2, '0')}</span>
                        {item}
                      </li>
                    ))}
                  </ol>
                  {parts ? <p className="sheet__note">{parts}</p> : null}
                </>
              ),
            },
            {
              id: 'links',
              label: 'Links',
              content: (
                <ul className="link-list">
                  {project.links.map((l) => (
                    <li key={l.url}>
                      <LinkRow link={l} />
                    </li>
                  ))}
                </ul>
              ),
            },
          ]}
        />
        <div className="sheet__chips">
          {project.stack.slice(0, 4).map((s) => (
            <Chip key={s} mono>
              {s}
            </Chip>
          ))}
        </div>
      </div>
    </article>
  );
}
