import { useId, useState } from 'react';
import { Link } from '../router';
import { Icon } from './Icon';
import { Art } from './Art';
import { Chip, SamplePill, StatusMeter } from './ui';
import { CATEGORY_LABEL, KIND_LABEL, STATUS_LABEL, STATUS_ORDER } from '../data/selectors';
import { useContent } from '../data/ContentContext';
import { optimizeMediaUrl } from '../lib/cloudinary';
import type { Project } from '../data/types';

function Disc({ spinning, label }: { spinning: boolean; label: string }) {
  return (
    <svg className={`disc${spinning ? ' is-spinning' : ''}`} viewBox="0 0 200 200" aria-hidden="true">
      <circle cx="100" cy="100" r="98" fill="#1A1410" />
      {[88, 79, 70, 61, 52].map((r) => (
        <circle key={r} cx="100" cy="100" r={r} fill="none" stroke="#3A322A" strokeWidth="1.5" />
      ))}
      <path d="M40 60a72 72 0 0 1 40-30" fill="none" stroke="#F5EFE4" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
      <path d="M160 140a72 72 0 0 1-40 30" fill="none" stroke="#F5EFE4" strokeWidth="3" strokeLinecap="round" opacity="0.35" />
      <circle cx="100" cy="100" r="34" fill="#FF7A33" stroke="#F5EFE4" strokeWidth="3" />
      <text x="100" y="106" textAnchor="middle" fontFamily="'Courier Prime', 'Courier New', monospace" fontWeight="700" fontSize="18" fill="#1A1410">
        {label}
      </text>
      <circle cx="100" cy="100" r="3.5" fill="#F5EFE4" />
    </svg>
  );
}

export function NowPlaying({ queue }: { queue: Project[] }) {
  const titleId = useId();
  const { content } = useContent();
  const [i, setI] = useState(0);
  const [spinning, setSpinning] = useState(true);
  const safeIdx = queue.length > 0 ? i % queue.length : 0;
  const project = queue[safeIdx];
  if (!project) return null;

  const stage = STATUS_ORDER.indexOf(project.status) + 1;
  const percent = (stage / STATUS_ORDER.length) * 100;
  const step = (d: number) => setI((safeIdx + d + queue.length) % queue.length);
  const thumb = project.thumbnailUrl ? optimizeMediaUrl(project.thumbnailUrl) : '';

  return (
    <section className="player" aria-labelledby={titleId}>
      <header className="player__top">
        <p className="player__eyebrow">{content.settings.hero.nowBuildingHeading || 'Now building...'}</p>
        <p className="player__count" aria-live="polite">
          {safeIdx + 1} of {queue.length}
        </p>
      </header>

      <div className="player__stage">
        <div className="player__sleeve">
          {thumb ? <img src={thumb} alt={project.title} className="art art--photo" loading="lazy" /> : <Art kind={project.kind} />}
        </div>
        <div className="player__disc-wrap">
          <Disc spinning={spinning} label={String(safeIdx + 1).padStart(2, '0')} />
        </div>
      </div>

      <div className="player__info" aria-live="polite">
        <h2 className="player__title" id={titleId}>
          {project.title}
          {project.sample ? <SamplePill /> : null}
        </h2>
        <p className="player__meta">
          {CATEGORY_LABEL[project.category]} / {KIND_LABEL[project.kind]} / {project.year}
        </p>
      </div>

      <div
        className="player__progress"
        role="img"
        aria-label={`Stage ${stage} of ${STATUS_ORDER.length}: ${STATUS_LABEL[project.status]}`}
      >
        <span className="player__track">
          <span className="player__fill" style={{ width: `${percent}%` }} />
          <span className="player__knob" style={{ left: `${percent}%` }} />
        </span>
        <span className="player__scale" aria-hidden="true">
          {STATUS_ORDER.map((s) => (
            <span key={s} className={s === project.status ? 'is-current' : ''}>
              {STATUS_LABEL[s]}
            </span>
          ))}
        </span>
      </div>

      <div className="player__controls">
        <div className="segmented" role="group" aria-label="Browse projects on the bench">
          <button type="button" className="segmented__btn" onClick={() => step(-1)} aria-label="Previous project">
            <Icon name="rewind" size={22} />
          </button>
          <button
            type="button"
            className="segmented__btn segmented__btn--accent"
            onClick={() => setSpinning((s) => !s)}
            aria-pressed={spinning}
            aria-label={spinning ? 'Stop the record spinning' : 'Spin the record'}
          >
            <Icon name={spinning ? 'pause' : 'play'} size={22} />
          </button>
          <button type="button" className="segmented__btn" onClick={() => step(1)} aria-label="Next project">
            <Icon name="forward" size={22} />
          </button>
        </div>
        <Link to={`/work/${project.slug}`} className="btn btn--orange">
          {content.settings.hero.nowBuildingCtaLabel || 'Open build'}
          <Icon name="arrowRight" size={18} />
        </Link>
      </div>

      <div className="player__foot">
        <StatusMeter status={project.status} />
        {project.stack.slice(0, 2).map((s) => (
          <Chip key={s} mono>
            {s}
          </Chip>
        ))}
      </div>
    </section>
  );
}
