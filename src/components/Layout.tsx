import type { ReactNode } from 'react';
import { Link, useLocation } from '../router';
import { Icon } from './Icon';
import type { IconName } from './Icon';
import { getProfile } from '../data/selectors';
import { SocialRow } from './ui';

const NAV: { to: string; label: string; icon: IconName }[] = [
  { to: '/work', label: 'Work', icon: 'toolbox' },
  { to: '/journey', label: 'Journey', icon: 'flag' },
  { to: '/credentials', label: 'Credentials', icon: 'award' },
  { to: '/about', label: 'About', icon: 'user' },
];

function isActive(path: string, to: string) {
  return path === to || path.startsWith(`${to}/`);
}

function Header() {
  const { path } = useLocation();
  const profile = getProfile();
  return (
    <header className="site-header">
      <div className="site-header__inner">
        <Link to="/" className="brand" aria-label={`${profile.name}, ${profile.siteLabel}: home`}>
          <span className="brand__mark" aria-hidden="true">
            <Icon name="bolt" size={22} strokeWidth={2.4} />
          </span>
          <span className="brand__text">
            <span className="brand__logo">{profile.siteLabel}</span>
            <span className="brand__name">{profile.name}</span>
          </span>
        </Link>
        <nav className="top-nav" aria-label="Main">
          <ul>
            {NAV.map((item) => (
              <li key={item.to}>
                <Link to={item.to} className="top-nav__link" aria-current={isActive(path, item.to) ? 'page' : undefined}>
                  <Icon name={item.icon} size={20} />
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </nav>
      </div>
    </header>
  );
}

/** Bottom tab bar on phones, like the orange bar in the reference. */
function TabBar() {
  const { path } = useLocation();
  return (
    <nav className="tab-bar" aria-label="Main">
      <ul>
        {NAV.map((item) => (
          <li key={item.to}>
            <Link to={item.to} className="tab-bar__link" aria-current={isActive(path, item.to) ? 'page' : undefined}>
              <Icon name={item.icon} size={24} />
              <span>{item.label}</span>
            </Link>
          </li>
        ))}
      </ul>
    </nav>
  );
}

function Footer() {
  const profile = getProfile();
  return (
    <footer className="site-footer">
      <div className="site-footer__inner">
        <div>
          <p className="site-footer__title">{profile.siteLabel}</p>
          <p className="site-footer__note">
            Built on a breadboard in {profile.location}. Entries marked Sample are placeholders until replaced with real builds.
          </p>
        </div>
        <ul className="site-footer__links">
          <li>
            <SocialRow label="Instagram" url={profile.instagram} icon="camera" />
          </li>
          <li>
            <SocialRow label="Google Drive" url={profile.drive} icon="folder" />
          </li>
          <li>
            <SocialRow label="GitHub" url={profile.github} icon="repo" />
          </li>
        </ul>
      </div>
    </footer>
  );
}

/** Flat background shapes in two shades of mint, like the rewind arrows and headphones in the reference. */
function Backdrop() {
  return (
    <div className="backdrop" aria-hidden="true">
      <span className="backdrop__word">BENCH LOG</span>
      <svg className="backdrop__shape backdrop__shape--bolt" viewBox="0 0 120 140">
        <path d="M74 6 14 78h42l-10 56 62-76H66z" className="shade" transform="translate(7 7)" />
        <path d="M74 6 14 78h42l-10 56 62-76H66z" className="tint" />
      </svg>
      <svg className="backdrop__shape backdrop__shape--chip" viewBox="0 0 140 140">
        <g transform="translate(7 7)" className="shade">
          <rect x="30" y="30" width="80" height="80" rx="10" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={40 + i * 18} y="12" width="8" height="18" />
              <rect x={40 + i * 18} y="110" width="8" height="18" />
              <rect x="12" y={40 + i * 18} width="18" height="8" />
              <rect x="110" y={40 + i * 18} width="18" height="8" />
            </g>
          ))}
        </g>
        <g className="tint">
          <rect x="30" y="30" width="80" height="80" rx="10" />
          {[0, 1, 2, 3].map((i) => (
            <g key={i}>
              <rect x={40 + i * 18} y="12" width="8" height="18" />
              <rect x={40 + i * 18} y="110" width="8" height="18" />
              <rect x="12" y={40 + i * 18} width="18" height="8" />
              <rect x="110" y={40 + i * 18} width="18" height="8" />
            </g>
          ))}
        </g>
      </svg>
      <svg className="backdrop__shape backdrop__shape--wire" viewBox="0 0 160 120">
        <path d="M12 112V60a48 48 0 0 1 96 0v52" className="shade-stroke" transform="translate(6 6)" />
        <path d="M12 112V60a48 48 0 0 1 96 0v52" className="tint-stroke" />
      </svg>
      <svg className="backdrop__shape backdrop__shape--zig" viewBox="0 0 200 60">
        <path d="M4 30h34l10-22 20 44 20-44 20 44 10-22h78" className="shade-stroke" transform="translate(5 5)" />
        <path d="M4 30h34l10-22 20 44 20-44 20 44 10-22h78" className="tint-stroke" />
      </svg>
    </div>
  );
}

export function Layout({ children }: { children: ReactNode }) {
  return (
    <div className="shell">
      <a href="#main" className="skip-link">
        Skip to content
      </a>
      <Backdrop />
      <Header />
      <main id="main" className="main" tabIndex={-1}>
        {children}
      </main>
      <Footer />
      <TabBar />
    </div>
  );
}
