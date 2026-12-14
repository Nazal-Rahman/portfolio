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

export function Credentials() {
  const { content } = useContent();
  const profile = getProfile(content);
  const settings = getSettings(content);
  const qualifications = getQualifications(content);
  const certificates = getCertificates(content);
  useDocumentTitle(`${settings.pages.credentialsTitle || 'Credentials'} · ${profile.siteLabel}`);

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
              return (
                <li key={c.id} className="card">
                  {img ? (
                    <div className="card__image">
                      <img src={img} alt={`Certificate: ${c.title}, ${c.issuer}`} loading="lazy" />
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
    </div>
  );
}
