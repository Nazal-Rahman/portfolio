import { useCallback, useEffect, useState } from 'react';
import { onAuthStateChanged, signOut } from 'firebase/auth';
import type { User } from 'firebase/auth';
import { auth } from '../lib/firebase';
import { useContent } from '../data/ContentContext';
import { Link, useDocumentTitle } from '../router';
import { Icon } from '../components/Icon';
import type { IconName } from '../components/Icon';
import { PageTitle } from '../components/ui';
import { AdminLogin } from '../components/admin/AdminLogin';
import { ToastBanner } from '../components/admin/AdminShared';
import type { ToastState } from '../components/admin/AdminShared';
import { AdminOverview } from '../components/admin/AdminOverview';
import type { AdminTab } from '../components/admin/AdminOverview';
import { HomeEditor } from '../components/admin/HomeEditor';
import { ProjectsEditor } from '../components/admin/ProjectsEditor';
import { ExperienceEditor } from '../components/admin/ExperienceEditor';
import { JourneyEditor } from '../components/admin/JourneyEditor';
import { CredentialsEditor } from '../components/admin/CredentialsEditor';
import { AboutSocialEditor } from '../components/admin/AboutSocialEditor';
import { SiteSettingsEditor } from '../components/admin/SiteSettingsEditor';
import { MediaLibrary } from '../components/admin/MediaLibrary';

const TABS: { id: AdminTab; label: string; icon: IconName }[] = [
  { id: 'overview', label: 'Overview', icon: 'layers' },
  { id: 'home', label: 'Home & Hero', icon: 'home' },
  { id: 'projects', label: 'Work / Projects', icon: 'toolbox' },
  { id: 'experience', label: 'Experience & Wins', icon: 'briefcase' },
  { id: 'journey', label: 'Journey', icon: 'flag' },
  { id: 'credentials', label: 'Credentials', icon: 'award' },
  { id: 'about', label: 'About & Social', icon: 'user' },
  { id: 'settings', label: 'Site & Labels', icon: 'settings' },
  { id: 'media', label: 'Media Library', icon: 'image' },
];

export function Admin() {
  const { content, fromDatabase, refreshContent } = useContent();
  useDocumentTitle(`Admin Studio · ${content.profile.siteLabel}`);

  const [user, setUser] = useState<User | null>(null);
  const [authReady, setAuthReady] = useState(false);
  const [isAdmin, setIsAdmin] = useState(false);
  const [activeTab, setActiveTab] = useState<AdminTab>('overview');
  const [toast, setToast] = useState<ToastState>(null);

  const checkClaims = useCallback(async (u: User | null) => {
    if (!u) {
      setIsAdmin(false);
      return;
    }
    try {
      const tokenResult = await u.getIdTokenResult(true);
      if (tokenResult.claims.admin === true) {
        setIsAdmin(true);
        window.scrollTo({ top: 0, left: 0 });
        return;
      }
      const res = await fetch('/api/auth/verify', {
        method: 'POST',
        headers: { Authorization: `Bearer ${tokenResult.token}` },
      });
      const data = await res.json().catch(() => ({ ok: false }));
      const allowed = Boolean(res.ok && data?.ok);
      setIsAdmin(allowed);
      if (allowed) window.scrollTo({ top: 0, left: 0 });
    } catch {
      setIsAdmin(false);
    }
  }, []);

  useEffect(() => {
    if (!auth) {
      setAuthReady(true);
      return;
    }
    const unsub = onAuthStateChanged(auth, (nextUser) => {
      setUser(nextUser);
      void checkClaims(nextUser).finally(() => setAuthReady(true));
    });
    return unsub;
  }, [checkClaims]);

  const showToast = useCallback((kind: 'success' | 'error' | 'info', message: string) => {
    setToast({ kind, message });
  }, []);

  if (!authReady) {
    return (
      <div className="page page--narrow">
        <div className="empty">
          <p className="empty__title">Checking administrator session...</p>
        </div>
      </div>
    );
  }

  if (!user || !isAdmin) {
    return (
      <AdminLogin
        currentUser={user}
        isAdmin={isAdmin}
        onRecheckClaims={() => checkClaims(user)}
      />
    );
  }

  return (
    <div className="page page--admin">
      <div className="admin-topbar">
        <PageTitle eyebrow={`Signed in as ${user.email || 'Admin'}`}>Admin Studio</PageTitle>
        <div className="admin-topbar__actions">
          <Link to="/" className="btn btn--small">
            <Icon name="eye" size={16} />
            View site
          </Link>
          <button
            type="button"
            className="btn btn--small"
            onClick={() =>
              void refreshContent().then(() => showToast('info', 'Reloaded latest data from Firestore.'))
            }
          >
            <Icon name="refresh" size={16} />
            Refresh
          </button>
          <button
            type="button"
            className="btn btn--small btn--danger"
            onClick={() => auth && void signOut(auth)}
          >
            <Icon name="logout" size={16} />
            Log out
          </button>
        </div>
      </div>

      <ToastBanner toast={toast} onDismiss={() => setToast(null)} />

      <div className="admin-shell">
        <aside className="admin-sidebar" aria-label="CMS modules">
          <nav>
            <ul className="admin-nav">
              {TABS.map((t) => (
                <li key={t.id}>
                  <button
                    type="button"
                    className={`admin-nav__btn${activeTab === t.id ? ' is-active' : ''}`}
                    aria-current={activeTab === t.id ? 'page' : undefined}
                    onClick={() => setActiveTab(t.id)}
                  >
                    <Icon name={t.icon} size={18} />
                    <span>{t.label}</span>
                  </button>
                </li>
              ))}
            </ul>
          </nav>
        </aside>

        <div className="admin-workspace">
          {activeTab === 'overview' ? (
            <AdminOverview
              content={content}
              fromDatabase={fromDatabase}
              onNavigateTab={setActiveTab}
              onRefresh={refreshContent}
              onToast={showToast}
            />
          ) : null}
          {activeTab === 'home' ? (
            <HomeEditor content={content} onRefresh={refreshContent} onToast={showToast} />
          ) : null}
          {activeTab === 'projects' ? (
            <ProjectsEditor content={content} onRefresh={refreshContent} onToast={showToast} />
          ) : null}
          {activeTab === 'experience' ? (
            <ExperienceEditor content={content} onRefresh={refreshContent} onToast={showToast} />
          ) : null}
          {activeTab === 'journey' ? (
            <JourneyEditor content={content} onRefresh={refreshContent} onToast={showToast} />
          ) : null}
          {activeTab === 'credentials' ? (
            <CredentialsEditor content={content} onRefresh={refreshContent} onToast={showToast} />
          ) : null}
          {activeTab === 'about' ? (
            <AboutSocialEditor content={content} onRefresh={refreshContent} onToast={showToast} />
          ) : null}
          {activeTab === 'settings' ? (
            <SiteSettingsEditor content={content} onRefresh={refreshContent} onToast={showToast} />
          ) : null}
          {activeTab === 'media' ? <MediaLibrary onToast={showToast} /> : null}
        </div>
      </div>
    </div>
  );
}
