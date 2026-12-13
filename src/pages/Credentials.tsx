import { useDocumentTitle } from '../router';
import { Icon } from '../components/Icon';
import { LinkRow, SamplePill, SectionHeading } from '../components/ui';
import { formatMonth, getCertificates, getQualifications } from '../data/selectors';

export function Credentials() {
  const qualifications = getQualifications();
  const certificates = getCertificates();
  useDocumentTitle('Credentials · Bench Log');

  return (
    <div className="page page--narrow">
      <header className="cover-book">
        <span className="cover-book__spine cover-book__spine--ochre" aria-hidden="true" />
        <span className="cover-book__spine cover-book__spine--green" aria-hidden="true" />
        <p className="cover-book__eyebrow">Qualifications and certificates</p>
        <h1 className="cover-book__label">Credentials</h1>
      </header>

      <section aria-labelledby="quals-title" className="stack">
        <SectionHeading id="quals-title">Qualifications</SectionHeading>
        <ul className="cards">
          {qualifications.map((q) => (
            <li key={q.id} className="card">
              <div className="card__top">
                <span className="card__icon">
                  <Icon name="book" size={22} />
                </span>
                <p className="card__span">{q.span}</p>
                {q.sample ? <SamplePill /> : null}
              </div>
              <h3 className="card__title">{q.title}</h3>
              <p className="card__place">{q.place}</p>
              <p className="card__status">{q.status}</p>
              <ul className="ticks">
                {q.points.map((p) => (
                  <li key={p}>
                    <Icon name="check" size={16} strokeWidth={2.6} />
                    {p}
                  </li>
                ))}
              </ul>
            </li>
          ))}
        </ul>
      </section>

      <section aria-labelledby="certs-title" className="stack">
        <SectionHeading id="certs-title">Certificates</SectionHeading>
        <ul className="cards cards--grid">
          {certificates.map((c) => (
            <li key={c.id} className="card">
              {c.imageUrl ? (
                <div className="card__image">
                  <img src={c.imageUrl} alt={`Certificate: ${c.title}, ${c.issuer}`} loading="lazy" />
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
          ))}
        </ul>
      </section>
    </div>
  );
}
