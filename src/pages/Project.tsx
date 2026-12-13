import { Link, useDocumentTitle } from '../router';
import { Icon } from '../components/Icon';
import type { IconName } from '../components/Icon';
import { Art } from '../components/Art';
import { Chip, CodeFileRow, LinkRow, ProjectRow, SamplePill, StatusMeter } from '../components/ui';
import { CATEGORY_LABEL, KIND_LABEL, getProject, getRelated } from '../data/selectors';
import type { Project as ProjectT, Section } from '../data/types';
import { NotFound } from './NotFound';

function hasContent(s: Section | undefined): s is Section {
  return !!s && (s.text.trim() !== '' || s.links.length > 0 || s.files.length > 0);
}

function Column({ title, icon, tone, section }: { title: string; icon: IconName; tone: string; section: Section }) {
  return (
    <section className={`col col--${tone}`} aria-label={title}>
      <h3 className="col__head">
        <Icon name={icon} size={20} />
        {title}
      </h3>
      <div className="col__body">
        {section.text ? <p>{section.text}</p> : null}
        {section.links.length > 0 ? (
          <ul className="link-list">
            {section.links.map((l) => (
              <li key={l.url}>
                <LinkRow link={l} />
              </li>
            ))}
          </ul>
        ) : null}
        {section.files.length > 0 ? (
          <ul className="code-list">
            {section.files.map((f) => (
              <CodeFileRow key={f.path} file={f} />
            ))}
          </ul>
        ) : null}
      </div>
    </section>
  );
}

function ProjectView({ project }: { project: ProjectT }) {
  useDocumentTitle(`${project.title} · Bench Log`);
  const isElectronics = project.category === 'electronics';
  const columns = [
    { key: 'circuit', title: 'Circuit', icon: 'circuit' as const, tone: 'orange', section: project.circuit },
    { key: 'firmware', title: 'Firmware', icon: 'cpu' as const, tone: 'yellow', section: project.firmware },
    { key: 'webpage', title: 'Webpage', icon: 'globe' as const, tone: 'mint', section: project.webpage },
  ].filter((c): c is typeof c & { section: Section } => isElectronics && hasContent(c.section));
  const related = getRelated(project);
  const notesTitle = isElectronics ? 'Bench notes' : 'Build notes';

  return (
    <div className="page page--project">
      <article className="project-head">
        <div className="project-head__bar">
          <Link to="/work" className="back-link">
            <Icon name="arrowLeft" size={18} />
            Work
          </Link>
          <span className="project-head__bar-label">
            {CATEGORY_LABEL[project.category]} / {KIND_LABEL[project.kind]}
          </span>
        </div>
        <div className="project-head__body">
          <div className="project-head__copy">
            <p className="project-head__meta">
              <Chip tone={isElectronics ? 'orange' : 'mint'}>{CATEGORY_LABEL[project.category]}</Chip>
              <Chip>{KIND_LABEL[project.kind]}</Chip>
              <Chip mono>{project.year}</Chip>
              {project.aiAssisted ? <Chip tone="yellow">AI-assisted</Chip> : null}
              {project.sample ? <SamplePill /> : null}
            </p>
            <h1 className="project-head__title">{project.title}</h1>
            <p className="project-head__summary">{project.summary}</p>
            <dl className="facts facts--inline">
              <div>
                <dt>Status</dt>
                <dd>
                  <StatusMeter status={project.status} />
                </dd>
              </div>
              <div>
                <dt>Role</dt>
                <dd>{project.role}</dd>
              </div>
              {project.client ? (
                <div>
                  <dt>Client</dt>
                  <dd>{project.client}</dd>
                </div>
              ) : null}
            </dl>
          </div>
          <div className="project-head__art">
            <div className="polaroid">
              <Art kind={project.kind} />
            </div>
          </div>
        </div>
      </article>

      <div className="project-grid">
        <aside className="project-aside" aria-label="Links and stack">
          <section className="block block--tight">
            <h2 className="block__title">Links</h2>
            {project.links.length > 0 ? (
              <ul className="link-list">
                {project.links.map((l) => (
                  <li key={l.url}>
                    <LinkRow link={l} />
                  </li>
                ))}
              </ul>
            ) : (
              <p className="muted">No links yet.</p>
            )}
          </section>
          <section className="block block--tight">
            <h2 className="block__title">Stack</h2>
            <ul className="chip-list">
              {project.stack.map((s) => (
                <li key={s}>
                  <Chip mono>{s}</Chip>
                </li>
              ))}
            </ul>
          </section>
        </aside>

        <div className="project-main">
          {columns.length > 0 ? (
            <div className={`triptych triptych--${columns.length}`}>
              {columns.map((c) => (
                <Column key={c.key} title={c.title} icon={c.icon} tone={c.tone} section={c.section} />
              ))}
            </div>
          ) : null}

          <section className="block">
            <h2 className="block__title">Intent</h2>
            <p>{project.intent}</p>
          </section>

          <section className="block">
            <h2 className="block__title">What I built</h2>
            <p>{project.build}</p>
          </section>

          <section className="notebook" aria-labelledby="notes-title">
            <h2 className="notebook__title" id="notes-title">
              {notesTitle}
            </h2>
            <div className="notebook__sheet">
              {project.notes.map((n, i) => (
                <p key={i}>{n}</p>
              ))}
            </div>
          </section>

          <section className="block">
            <h2 className="block__title">Outcome</h2>
            <p>{project.outcome}</p>
          </section>

          {project.codeFiles.length > 0 ? (
            <section className="block">
              <h2 className="block__title">Code files</h2>
              <ul className="code-list">
                {project.codeFiles.map((f) => (
                  <CodeFileRow key={f.path} file={f} />
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      </div>

      {related.length > 0 ? (
        <section className="related" aria-labelledby="related-title">
          <h2 className="section-heading" id="related-title">
            <span>Related projects</span>
          </h2>
          <ol className="rows">
            {related.map((p, i) => (
              <ProjectRow key={p.slug} project={p} index={i} />
            ))}
          </ol>
        </section>
      ) : null}
    </div>
  );
}

export function Project({ slug }: { slug: string }) {
  const project = getProject(slug);
  return project ? <ProjectView project={project} /> : <NotFound />;
}
