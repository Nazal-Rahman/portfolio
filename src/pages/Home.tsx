import { Link, useDocumentTitle } from '../router';
import { Icon } from '../components/Icon';
import { Featured } from '../components/Featured';
import { NowPlaying } from '../components/Player';
import { ExperienceCard, ProjectRow, SectionHeading } from '../components/ui';
import { useContent } from '../data/ContentContext';
import {
  getFeatured,
  getHomeExperience,
  getNowQueue,
  getProfile,
  getRecent,
  getSettings,
} from '../data/selectors';

export function Home() {
  const { content } = useContent();
  const profile = getProfile(content);
  const settings = getSettings(content);
  const featured = getFeatured(content);
  const queue = getNowQueue(content);
  const recent = getRecent(settings.hero.recentCount || 5, content);
  const homeExperience = getHomeExperience(content);

  useDocumentTitle(settings.seoTitle || `${profile.siteLabel} · ${profile.name}`);

  return (
    <div className="page page--home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__copy">
          {profile.status ? (
            <p className="eyebrow">
              <span className="eyebrow__dot" aria-hidden="true" />
              {settings.hero.eyebrowPrefix || 'On the bench:'} {profile.status}
            </p>
          ) : null}
          <h1 className="hero__title" id="hero-title">
            {profile.headline}
          </h1>
          <p className="hero__lede">{profile.lede}</p>
          <div className="hero__actions">
            <Link to="/work" className="btn btn--orange btn--large">
              {settings.hero.primaryCtaLabel || 'All work'}
              <Icon name="arrowRight" size={20} />
            </Link>
            <Link to="/about" className="btn btn--large">
              {settings.hero.secondaryCtaLabel || 'About'}
            </Link>
          </div>
          {profile.focus ? (
            <p className="hero__focus">
              <span>{settings.hero.focusLabel || 'Focus'}</span>
              {profile.focus}
            </p>
          ) : null}
        </div>
        {queue.length > 0 ? <NowPlaying queue={queue} /> : null}
      </section>

      {settings.stats.length > 0 ? (
        <section className="stats-strip" aria-label="Bench highlights">
          {settings.stats.map((st) => (
            <div key={st.id} className="stat-pill">
              <span className="stat-pill__val">{st.value}</span>
              <span className="stat-pill__label">{st.label}</span>
            </div>
          ))}
        </section>
      ) : null}

      {featured ? <Featured project={featured} /> : null}

      {settings.hero.showExperienceOnHome && homeExperience.length > 0 ? (
        <section className="index-block" aria-labelledby="exp-home-title">
          <SectionHeading id="exp-home-title">
            {settings.hero.experienceHeading || 'Experience & milestones'}
          </SectionHeading>
          {settings.hero.experienceEyebrow ? (
            <p className="section-note">{settings.hero.experienceEyebrow}</p>
          ) : null}
          <ul className="cards cards--grid">
            {homeExperience.map((item) => (
              <ExperienceCard key={item.id} item={item} />
            ))}
          </ul>
        </section>
      ) : null}

      {recent.length > 0 ? (
        <section className="index-block" aria-labelledby="recent-title">
          <SectionHeading id="recent-title">{settings.hero.recentHeading || 'Recent index'}</SectionHeading>
          <ol className="rows">
            {recent.map((p, i) => (
              <ProjectRow key={p.slug} project={p} index={i} />
            ))}
          </ol>
          <p className="index-block__more">
            <Link to="/work" className="btn">
              {settings.hero.recentMoreLabel || 'See all projects'}
              <Icon name="arrowRight" size={18} />
            </Link>
          </p>
        </section>
      ) : null}
    </div>
  );
}
