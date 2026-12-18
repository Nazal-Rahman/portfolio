import { useEffect, useState } from 'react';
import { useDocumentTitle } from '../router';
import { Icon } from '../components/Icon';
import { LinkRow, SamplePill, SectionHeading } from '../components/ui';
import {
  formatMonth,
  getCertificates,
  getProfile,
  getQualifications,
  getSettings,
} from '../data/selectors';
import { useContent } from '../data/ContentContext';
import { optimizeMediaUrl } from '../lib/cloudinary';

type PreviewCert = {
  url: string;
  title: string;
  issuer: string;
};

export function Credentials() {
  const { content } = useContent();
  const profile = getProfile(content);
  const settings = getSettings(content);
  const qualifications = getQualifications(content);
  const certificates = getCertificates(content);
  const [preview, setPreview] = useState<PreviewCert | null>(null);

  useDocumentTitle(`${settings.pages.credentialsTitle || 'Credentials'} · ${profile.siteLabel}`);

  useEffect(() => {
    if (!preview) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setPreview(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [preview]);

  return (
    <div className="page page--narrow">
      <header className="cover-book">
        <span className="cover-book__spine cover-book__spine--ochre" aria-hidden="true" />
        <span className="cover-book__spine cover-book__spine--green" aria-hidden="true" />
        <p className="cover-book__eyebrow">{settings.pages.credentialsEyebrow || 'Qualifications and certificates'}</p>
        <h1 className="cover-book__label">{settings.pages.credentialsTitle || 'Credentials'}</h1>
      </header>

      <section aria-labelledby="quals-title" className="stack">
        <SectionHeading id="quals-title">
          {settings.pages.qualificationsHeading || 'Qualifications'}
        </SectionHeading>
        {qualifications.length > 0 ? (
          <ul className="cards">
            {qualifications.map((q) => (
              <li key={q.id} className="card">
                <div className="card__top">
                  <span className="card__icon">
                    <Icon name="book" size={22} />
                  </span>
                  <p className="card__span">
                    {q.span || [q.startYear, q.endYear].filter(Boolean).join(' to ')}
                  </p>
                  {q.sample ? <SamplePill /> : null}
                </div>
                <h3 className="card__title">{q.title}</h3>
                <p className="card__place">
                  {q.place}
                  {q.department ? ` · ${q.department}` : ''}
                </p>
                {q.status ? <p className="card__status">{q.status}</p> : null}
                {q.points.length > 0 ? (
                  <ul className="ticks">
                    {q.points.map((p, idx) => (
                      <li key={idx}>
                        <Icon name="check" size={16} strokeWidth={2.6} />
                        {p}
                      </li>
                    ))}
                  </ul>
                ) : null}
              </li>
            ))}
          </ul>
        ) : (
          <div className="empty">
            <p className="empty__title">No qualifications added yet</p>
          </div>
        )}
      </section>

      <section aria-labelledby="certs-title" className="stack">
        <SectionHeading id="certs-title">
          {settings.pages.certificatesHeading || 'Certificates'}
        </SectionHeading>
        {certificates.length > 0 ? (
          <ul className="cards cards--grid">
            {certificates.map((c) => {
              const img = c.imageUrl ? optimizeMediaUrl(c.imageUrl) : '';
              const openFull = () => setPreview({ url: img, title: c.title, issuer: c.issuer });
              return (
                <li key={c.id} className="card">
                  {img ? (
                    <div className="card__media-wrap">
                      <button
                        type="button"
                        className="card__image card__image--trigger"
                        onClick={openFull}
                        aria-label={`View certificate image for ${c.title} in full screen`}
                      >
                        <img src={img} alt={`Certificate: ${c.title}, ${c.issuer}`} loading="lazy" />
                      </button>
                      <button
                        type="button"
                        className="btn btn--small card__fullscreen-btn"
                        onClick={openFull}
                      >
                        <Icon name="maximize" size={16} />
                        View full screen
                      </button>
                    </div>
                  ) : null}
                  <div className="card__top">
                    <span className="card__icon">
                      <Icon name="award" size={22} />
                    </span>
                    <p className="card__span">{formatMonth(c.date)}</p>
                    {c.sample ? <SamplePill /> : null}
                  </div>
                  <h3 className="card__title">{c.title}</h3>
                  <p className="card__place">{c.issuer}</p>
                  {c.credentialUrl ? (
                    <LinkRow link={{ kind: 'live', label: 'Verify credential', url: c.credentialUrl }} />
                  ) : null}
                </li>
              );
            })}
          </ul>
        ) : (
          <div className="empty">
            <p className="empty__title">No certificates added yet</p>
          </div>
        )}
      </section>

      {preview ? (
        <div
          className="lightbox"
          role="dialog"
          aria-modal="true"
          aria-label={`Certificate preview: ${preview.title}`}
          onClick={() => setPreview(null)}
        >
          <div className="lightbox__panel" onClick={(e) => e.stopPropagation()}>
            <header className="lightbox__bar">
              <div className="lightbox__meta">
                <strong className="lightbox__title">{preview.title}</strong>
                {preview.issuer ? <span className="lightbox__issuer">{preview.issuer}</span> : null}
              </div>
              <div className="lightbox__actions">
                <a
                  href={preview.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn--small"
                >
                  <Icon name="external" size={16} />
                  Open image
                </a>
                <button
                  type="button"
                  className="btn btn--small btn--orange"
                  onClick={() => setPreview(null)}
                  autoFocus
                >
                  <Icon name="close" size={16} />
                  Close
                </button>
              </div>
            </header>
            <div className="lightbox__stage">
              <img src={preview.url} alt={`Certificate: ${preview.title}, ${preview.issuer}`} />
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}
