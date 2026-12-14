import { Link, useDocumentTitle } from '../router';
import { Icon } from '../components/Icon';
import { Chip, ExperienceCard, PageTitle, SamplePill, SocialRow } from '../components/ui';
import { getExperience, getProfile, getSettings, getSocialLinks } from '../data/selectors';
import { useContent } from '../data/ContentContext';
import { optimizeMediaUrl } from '../lib/cloudinary';

export function About() {
  const { content } = useContent();
  const p = getProfile(content);
  const settings = getSettings(content);
  const socialLinks = getSocialLinks(content);
  const experience = getExperience(content);

  useDocumentTitle(`${settings.pages.aboutTitle || 'About'} · ${p.siteLabel}`);
  const initials = p.name
    .split(' ')
    .filter(Boolean)
    .map((w) => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase();

  const photo = p.photoUrl ? optimizeMediaUrl(p.photoUrl) : '';
  const skillGroups = p.skillGroups && p.skillGroups.length > 0 ? p.skillGroups : null;

  return (
    <div className="page page--narrow">
      <PageTitle eyebrow={settings.pages.aboutEyebrow || 'The person behind the bench'}>
        {settings.pages.aboutTitle || 'About'}
      </PageTitle>

      <article className="profile">
        <header className="profile__head">
          {photo ? (
            <img src={photo} alt={p.name} className="avatar avatar--photo" />
          ) : (
            <span className="avatar" aria-hidden="true">
              {initials || 'BL'}
            </span>
          )}
          <div>
            <h2 className="profile__name">
              {p.name}
              {p.sample ? <SamplePill /> : null}
            </h2>
            {p.roleTitle ? <p className="profile__role">{p.roleTitle}</p> : null}
            {p.handle ? <p className="profile__handle">@{p.handle}</p> : null}
          </div>
        </header>

        <dl className="facts facts--inline">
          {p.location ? (
            <div>
              <dt>Location</dt>
              <dd>
                <Icon name="pin" size={16} /> {p.location}
              </dd>
            </div>
          ) : null}
          {p.availability ? (
            <div>
              <dt>Availability</dt>
              <dd>{p.availability}</dd>
            </div>
          ) : null}
          {p.status ? (
            <div>
              <dt>Status</dt>
              <dd>{p.status}</dd>
            </div>
          ) : null}
          {p.email ? (
            <div>
              <dt>Email</dt>
              <dd>
                <Link to={`mailto:${p.email}`} className="text-link">
                  {p.email}
                </Link>
              </dd>
            </div>
          ) : null}
          {p.phone ? (
            <div>
              <dt>Phone</dt>
              <dd>
                <Icon name="phone" size={15} /> {p.phone}
              </dd>
            </div>
          ) : null}
        </dl>

        {p.resumeUrl ? (
          <div>
            <Link to={p.resumeUrl} className="btn btn--orange">
              <Icon name="download" size={18} />
              Download Resume / CV
            </Link>
          </div>
        ) : null}

        {p.bio.length > 0 ? (
          <div className="prose">
            {p.bio.map((para, i) => (
              <p key={i}>{para}</p>
            ))}
          </div>
        ) : null}

        {p.interests && p.interests.length > 0 ? (
          <div>
            <p className="filters__label" style={{ marginBottom: 8 }}>
              Interests
            </p>
            <ul className="chip-list">
              {p.interests.map((item) => (
                <li key={item}>
                  <Chip tone="yellow">{item}</Chip>
                </li>
              ))}
            </ul>
          </div>
        ) : null}
      </article>

      {skillGroups ? (
        <div className="skills">
          {[...skillGroups]
            .sort((a, b) => a.order - b.order)
            .map((grp) => (
              <section key={grp.id} className="block">
                <h2 className="block__title">{grp.name}</h2>
                <ul className="chip-list">
                  {grp.skills.map((s) => (
                    <li key={s.name}>
                      <Chip tone={grp.tone}>
                        {s.name}
                        {s.level ? ` (${s.level})` : ''}
                      </Chip>
                    </li>
                  ))}
                </ul>
              </section>
            ))}
        </div>
      ) : (
        <div className="skills">
          {p.electronicsSkills.length > 0 ? (
            <section className="block">
              <h2 className="block__title">
                {settings.pages.electronicsSkillsHeading || 'Electronics skills'}
              </h2>
              <ul className="chip-list">
                {p.electronicsSkills.map((s) => (
                  <li key={s}>
                    <Chip tone="orange">{s}</Chip>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          {p.webSkills.length > 0 ? (
            <section className="block">
              <h2 className="block__title">{settings.pages.webSkillsHeading || 'Web skills'}</h2>
              <ul className="chip-list">
                {p.webSkills.map((s) => (
                  <li key={s}>
                    <Chip tone="mint">{s}</Chip>
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
        </div>
      )}

      {experience.length > 0 ? (
        <section className="stack" aria-labelledby="about-exp-title">
          <h2 className="section-heading" id="about-exp-title">
            <span>{settings.pages.experienceSectionHeading || 'Experience & highlights'}</span>
          </h2>
          <ul className="cards cards--grid">
            {experience.map((item) => (
              <ExperienceCard key={item.id} item={item} />
            ))}
          </ul>
        </section>
      ) : null}

      {socialLinks.length > 0 ? (
        <section className="block" aria-labelledby="find-title">
          <h2 className="block__title" id="find-title">
            {settings.pages.findMeHeading || 'Find me'}
          </h2>
          <ul className="link-list">
            {socialLinks.map((s) => (
              <li key={s.id}>
                <SocialRow label={s.label} url={s.url} icon={s.icon} />
              </li>
            ))}
          </ul>
        </section>
      ) : null}
    </div>
  );
}
