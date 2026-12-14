import { useId, useRef, useState } from 'react';
import type { KeyboardEvent, ReactNode } from 'react';
import { Link } from '../router';
import { Icon } from './Icon';
import type { IconName } from './Icon';
import { Art } from './Art';
import {
  CATEGORY_LABEL,
  EXPERIENCE_KIND_LABEL,
  KIND_LABEL,
  STATUS_LABEL,
  STATUS_ORDER,
  displayUrl,
  formatMonth,
} from '../data/selectors';
import { useContent } from '../data/ContentContext';
import { optimizeMediaUrl } from '../lib/cloudinary';
import type {
  CodeFile,
  ExperienceItem,
  ExperienceKind,
  Link as ContentLink,
  LinkKind,
  Project,
  ProjectStatus,
} from '../data/types';

/* ---------- small atoms ---------- */

export type Tone = 'cream' | 'mint' | 'orange' | 'yellow' | 'navy';

export function Chip({ children, tone = 'cream', mono = false }: { children: ReactNode; tone?: Tone; mono?: boolean }) {
  return <span className={`chip chip--${tone}${mono ? ' chip--mono' : ''}`}>{children}</span>;
}

export function SamplePill() {
  const { content } = useContent();
  if (!content.settings.showSampleBadges) return null;
  return <span className="sample-pill">Sample</span>;
}

export function StatusMeter({ status }: { status: ProjectStatus }) {
  const index = STATUS_ORDER.indexOf(status);
  return (
    <span className="status">
      <span className="status__dots" aria-hidden="true">
        {STATUS_ORDER.map((s, i) => (
          <span key={s} className={i <= index ? 'is-on' : ''} />
        ))}
      </span>
      <span className="status__label">{STATUS_LABEL[status]}</span>
    </span>
  );
}

const LINK_ICON: Record<LinkKind, IconName> = {
  github: 'repo',
  live: 'globe',
  vercel: 'vercel',
  netlify: 'netlify',
  firmware: 'cpu',
  circuit: 'circuit',
  drive: 'folder',
  instagram: 'camera',
};

/** One external link. The full address is always visible next to its label. */
export function SocialRow({ label, url, icon }: { label: string; url: string; icon: IconName }) {
  return (
    <Link to={url} className="link-row">
      <span className="link-row__icon">
        <Icon name={icon} size={20} />
      </span>
      <span className="link-row__text">
        <span className="link-row__label">{label}</span>
        <span className="link-row__url">{displayUrl(url)}</span>
      </span>
      <Icon name="external" size={18} className="link-row__out" />
      <span className="sr-only"> (opens in a new tab)</span>
    </Link>
  );
}

/** A content link: picks its icon from the link kind. */
export function LinkRow({ link }: { link: ContentLink }) {
  return <SocialRow label={link.label} url={link.url} icon={LINK_ICON[link.kind]} />;
}

/** A source file with its repo path and a button that opens it on GitHub. */
export function CodeFileRow({ file }: { file: CodeFile }) {
  return (
    <li className="code-file">
      <span className="code-file__icon">
        <Icon name="file" size={20} />
      </span>
      <span className="code-file__text">
        <span className="code-file__name">{file.name}</span>
        <span className="code-file__path">{file.path}</span>
        <Link to={file.repoUrl} className="code-file__repo">
          {displayUrl(file.repoUrl)}
          <span className="sr-only"> (repository, opens in a new tab)</span>
        </Link>
      </span>
      <Link to={file.url} className="btn btn--small">
        View on GitHub
        <Icon name="external" size={16} />
        <span className="sr-only"> (opens in a new tab)</span>
      </Link>
    </li>
  );
}

/* ---------- layout pieces ---------- */

export function Panel({
  tone = 'cream',
  className = '',
  children,
}: {
  tone?: 'cream' | 'navy' | 'yellow' | 'orange' | 'paper';
  className?: string;
  children: ReactNode;
}) {
  return <section className={`panel panel--${tone} ${className}`.trim()}>{children}</section>;
}

/** Page heading: orange extruded title with a typewriter eyebrow above it. */
export function PageTitle({ eyebrow, children, id }: { eyebrow: string; children: ReactNode; id?: string }) {
  return (
    <header className="page-title">
      <p className="page-title__eyebrow">{eyebrow}</p>
      <h1 className="page-title__text" id={id}>
        {children}
      </h1>
    </header>
  );
}

export function SectionHeading({ children, id }: { children: ReactNode; id?: string }) {
  return (
    <h2 className="section-heading" id={id}>
      <span>{children}</span>
    </h2>
  );
}

/* ---------- tabs ---------- */

export type TabDef = { id: string; label: string; content: ReactNode };

/** Accessible tabs: roving tabindex, arrow keys, Home and End. */
export function Tabs({ tabs, label }: { tabs: TabDef[]; label: string }) {
  const uid = useId();
  const [active, setActive] = useState(0);
  const refs = useRef<(HTMLButtonElement | null)[]>([]);

  const move = (next: number) => {
    const i = (next + tabs.length) % tabs.length;
    setActive(i);
    refs.current[i]?.focus();
  };

  const onKey = (e: KeyboardEvent<HTMLButtonElement>, i: number) => {
    if (e.key === 'ArrowRight') move(i + 1);
    else if (e.key === 'ArrowLeft') move(i - 1);
    else if (e.key === 'Home') move(0);
    else if (e.key === 'End') move(tabs.length - 1);
    else return;
    e.preventDefault();
  };

  const current = tabs[active];

  return (
    <div className="tabs">
      <div className="tabs__bar" role="tablist" aria-label={label}>
        {tabs.map((t, i) => (
          <button
            key={t.id}
            ref={(el: HTMLButtonElement | null) => {
              refs.current[i] = el;
            }}
            type="button"
            role="tab"
            id={`${uid}-tab-${t.id}`}
            aria-selected={i === active}
            aria-controls={`${uid}-panel-${t.id}`}
            tabIndex={i === active ? 0 : -1}
            className="tabs__tab"
            onClick={() => setActive(i)}
            onKeyDown={(e: KeyboardEvent<HTMLButtonElement>) => onKey(e, i)}
          >
            {t.label}
          </button>
        ))}
      </div>
      {current ? (
        <div
          className="tabs__panel"
          role="tabpanel"
          id={`${uid}-panel-${current.id}`}
          aria-labelledby={`${uid}-tab-${current.id}`}
          tabIndex={0}
        >
          {current.content}
        </div>
      ) : null}
    </div>
  );
}

/* ---------- project list row ---------- */

export function ProjectRow({ project, index }: { project: Project; index: number }) {
  const thumb = project.thumbnailUrl ? optimizeMediaUrl(project.thumbnailUrl) : '';
  return (
    <li className="row-wrap">
      <Link to={`/work/${project.slug}`} className="row">
        <span className="row__index" aria-hidden="true">
          {String(index + 1).padStart(2, '0')}
        </span>
        <span className="row__art">
          {thumb ? <img src={thumb} alt="" className="art art--photo" loading="lazy" /> : <Art kind={project.kind} />}
        </span>
        <span className="row__main">
          <span className="row__title">
            {project.title}
            {project.sample ? <SamplePill /> : null}
          </span>
          <span className="row__summary">{project.summary}</span>
          <span className="row__chips">
            <Chip tone={project.category === 'electronics' ? 'orange' : 'mint'}>{CATEGORY_LABEL[project.category]}</Chip>
            <Chip tone="cream">{KIND_LABEL[project.kind]}</Chip>
            {project.aiAssisted ? <Chip tone="yellow">AI-assisted</Chip> : null}
            {project.stack.slice(0, 3).map((s) => (
              <Chip key={s} tone="cream" mono>
                {s}
              </Chip>
            ))}
          </span>
        </span>
        <span className="row__side">
          <span className="row__year">{project.year}</span>
          <StatusMeter status={project.status} />
          <Icon name="arrowRight" size={20} className="row__go" />
        </span>
      </Link>
    </li>
  );
}

/* ---------- experience / achievement card ---------- */

const EXP_TONE: Record<ExperienceKind, Tone> = {
  work: 'orange',
  internship: 'mint',
  freelance: 'yellow',
  hackathon: 'navy',
  workshop: 'cream',
  achievement: 'yellow',
  extracurricular: 'mint',
};

const EXP_ICON: Record<ExperienceKind, IconName> = {
  work: 'briefcase',
  internship: 'cpu',
  freelance: 'globe',
  hackathon: 'bolt',
  workshop: 'toolbox',
  achievement: 'award',
  extracurricular: 'sparkle',
};

export function ExperienceCard({ item }: { item: ExperienceItem }) {
  const img = item.imageUrl ? optimizeMediaUrl(item.imageUrl) : '';
  const vid = item.videoUrl ? optimizeMediaUrl(item.videoUrl) : '';
  return (
    <li className="card exp-card">
      {img ? (
        <div className="card__image">
          <img src={img} alt={item.title} loading="lazy" />
        </div>
      ) : null}
      {vid ? (
        <div className="card__image">
          <video src={vid} controls preload="metadata" className="media-video" />
        </div>
      ) : null}
      <div className="card__top">
        <span className="card__icon">
          <Icon name={EXP_ICON[item.kind]} size={20} />
        </span>
        <Chip tone={EXP_TONE[item.kind]}>{EXPERIENCE_KIND_LABEL[item.kind]}</Chip>
        <p className="card__span">{item.span || formatMonth(item.date)}</p>
        {item.sample ? <SamplePill /> : null}
      </div>
      <h3 className="card__title">{item.title}</h3>
      {item.organization ? (
        <p className="card__place">
          {item.organization}
          {item.location ? ` · ${item.location}` : ''}
        </p>
      ) : null}
      {item.summary ? <p>{item.summary}</p> : null}
      {item.points.length > 0 ? (
        <ul className="ticks">
          {item.points.map((pt, idx) => (
            <li key={idx}>
              <Icon name="check" size={16} strokeWidth={2.6} />
              {pt}
            </li>
          ))}
        </ul>
      ) : null}
      {item.linkUrl ? (
        <LinkRow link={{ kind: 'live', label: item.linkLabel || 'View details', url: item.linkUrl }} />
      ) : null}
    </li>
  );
}
