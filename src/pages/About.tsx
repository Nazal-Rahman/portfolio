import { Link, useDocumentTitle } from '../router';
import { Icon } from '../components/Icon';
import { Chip, PageTitle, SamplePill, SocialRow } from '../components/ui';
import { getProfile } from '../data/selectors';

export function About() {
  const p = getProfile();
  useDocumentTitle(`About · ${p.siteLabel}`);
  const initials = p.name
    .split(' ')
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="page page--narrow">
      <PageTitle eyebrow="The person behind the bench">About</PageTitle>

      <article className="profile">
        <header className="profile__head">
          <span className="avatar" aria-hidden="true">
            {initials}
          </span>
          <div>
            <h2 className="profile__name">
              {p.name}
              {p.sample ? <SamplePill /> : null}
            </h2>
            <p className="profile__handle">@{p.handle}</p>
          </div>
        </header>

        <dl className="facts facts--inline">
          <div>
            <dt>Location</dt>
            <dd>
              <Icon name="pin" size={16} /> {p.location}
            </dd>
          </div>
          <div>
            <dt>Status</dt>
            <dd>{p.status}</dd>
          </div>
          <div>
            <dt>Email</dt>
            <dd>
              <Link to={`mailto:${p.email}`} className="text-link">
                {p.email}
              </Link>
            </dd>
          </div>
        </dl>

        <div className="prose">
          {p.bio.map((para, i) => (
            <p key={i}>{para}</p>
          ))}
        </div>
      </article>

      <div className="skills">
        <section className="block">
          <h2 className="block__title">Electronics skills</h2>
          <ul className="chip-list">
            {p.electronicsSkills.map((s) => (
              <li key={s}>
                <Chip tone="orange">{s}</Chip>
              </li>
            ))}
          </ul>
        </section>
        <section className="block">
          <h2 className="block__title">Web skills</h2>
          <ul className="chip-list">
            {p.webSkills.map((s) => (
              <li key={s}>
                <Chip tone="mint">{s}</Chip>
              </li>
            ))}
          </ul>
        </section>
      </div>

      <section className="block" aria-labelledby="find-title">
        <h2 className="block__title" id="find-title">
          Find me
        </h2>
        <ul className="link-list">
          <li>
            <SocialRow label="Instagram" url={p.instagram} icon="camera" />
          </li>
          <li>
            <SocialRow label="Google Drive" url={p.drive} icon="folder" />
          </li>
          <li>
            <SocialRow label="GitHub" url={p.github} icon="repo" />
          </li>
        </ul>
      </section>
    </div>
  );
}
