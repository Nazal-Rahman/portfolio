import { Link, useDocumentTitle } from '../router';
import { Icon } from '../components/Icon';
import { Featured } from '../components/Featured';
import { NowPlaying } from '../components/Player';
import { ProjectRow, SectionHeading } from '../components/ui';
import { getFeatured, getNowQueue, getProfile, getRecent } from '../data/selectors';

export function Home() {
  const profile = getProfile();
  const featured = getFeatured();
  const queue = getNowQueue();
  const recent = getRecent(5);
  useDocumentTitle(`${profile.siteLabel} · ${profile.name}`);

  return (
    <div className="page page--home">
      <section className="hero" aria-labelledby="hero-title">
        <div className="hero__copy">
          <p className="eyebrow">
            <span className="eyebrow__dot" aria-hidden="true" />
            On the bench: {profile.status}
          </p>
          <h1 className="hero__title" id="hero-title">
            {profile.headline}
          </h1>
          <p className="hero__lede">{profile.lede}</p>
          <div className="hero__actions">
            <Link to="/work" className="btn btn--orange btn--large">
              All work
              <Icon name="arrowRight" size={20} />
            </Link>
            <Link to="/about" className="btn btn--large">
              About
            </Link>
          </div>
          <p className="hero__focus">
            <span>Focus</span>
            {profile.focus}
          </p>
        </div>
        {queue.length > 0 ? <NowPlaying queue={queue} /> : null}
      </section>

      {featured ? <Featured project={featured} /> : null}

      <section className="index-block" aria-labelledby="recent-title">
        <SectionHeading id="recent-title">Recent index</SectionHeading>
        <ol className="rows">
          {recent.map((p, i) => (
            <ProjectRow key={p.slug} project={p} index={i} />
          ))}
        </ol>
        <p className="index-block__more">
          <Link to="/work" className="btn">
            See all projects
            <Icon name="arrowRight" size={18} />
          </Link>
        </p>
      </section>
    </div>
  );
}
