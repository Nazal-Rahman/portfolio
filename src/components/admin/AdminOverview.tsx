import { useState } from 'react';
import { Icon } from '../Icon';
import { AdminSectionHeader, ConfirmModal } from './AdminShared';
import { removeAllSampleContent, seedStarterContent } from '../../data/firestoreService';
import type { Content } from '../../data/types';

export type AdminTab =
  | 'overview'
  | 'home'
  | 'projects'
  | 'experience'
  | 'journey'
  | 'credentials'
  | 'about'
  | 'settings'
  | 'media';

export function AdminOverview({
  content,
  fromDatabase,
  onNavigateTab,
  onRefresh,
  onToast,
}: {
  content: Content;
  fromDatabase: boolean;
  onNavigateTab: (tab: AdminTab) => void;
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error' | 'info', message: string) => void;
}) {
  const [confirmSeed, setConfirmSeed] = useState(false);
  const [confirmClearSamples, setConfirmClearSamples] = useState(false);
  const [busy, setBusy] = useState(false);

  const sampleCount =
    content.projects.filter((p) => p.sample).length +
    content.journey.filter((j) => j.sample).length +
    content.qualifications.filter((q) => q.sample).length +
    content.certificates.filter((c) => c.sample).length +
    content.experience.filter((e) => e.sample).length +
    (content.profile.sample ? 1 : 0);

  const onBenchCount = content.projects.filter((p) => p.status !== 'shipped').length;
  const homeExpCount = content.experience.filter((e) => e.featuredOnHome).length;

  const handleSeed = async () => {
    setBusy(true);
    try {
      await seedStarterContent();
      await onRefresh();
      onToast('success', 'Starter content saved to Firestore. You can now edit or delete any entry.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to seed Firestore.');
    } finally {
      setBusy(false);
      setConfirmSeed(false);
    }
  };

  const handleClearSamples = async () => {
    setBusy(true);
    try {
      await removeAllSampleContent(content);
      await onRefresh();
      onToast('success', 'All sample placeholder records have been removed.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to clear sample records.');
    } finally {
      setBusy(false);
      setConfirmClearSamples(false);
    }
  };

  return (
    <div className="admin-stack">
      <AdminSectionHeader
        title="Studio Overview"
        appearsOn="Entire portfolio"
        description="Your portfolio CMS mirrors the public site sections so you can see where every edit appears."
      />

      <div className="stats-strip">
        <div className="stat-pill">
          <span className="stat-pill__val">{content.projects.length}</span>
          <span className="stat-pill__label">Projects ({onBenchCount} active)</span>
        </div>
        <div className="stat-pill">
          <span className="stat-pill__val">{content.experience.length}</span>
          <span className="stat-pill__label">Experience ({homeExpCount} on Home)</span>
        </div>
        <div className="stat-pill">
          <span className="stat-pill__val">{content.journey.length}</span>
          <span className="stat-pill__label">Journey entries</span>
        </div>
        <div className="stat-pill">
          <span className="stat-pill__val">
            {content.qualifications.length + content.certificates.length}
          </span>
          <span className="stat-pill__label">Credentials</span>
        </div>
      </div>

      <section className="block">
        <h3 className="block__title">Firestore Sync &amp; Sample Data</h3>
        <p style={{ marginBottom: 14 }}>
          Database status:{' '}
          <span className={`chip ${fromDatabase ? 'chip--mint' : 'chip--yellow'}`}>
            {fromDatabase ? 'Connected & synced with Firestore' : 'Showing starter template (not yet saved to Firestore)'}
          </span>
        </p>
        <p className="muted" style={{ marginBottom: 16 }}>
          {fromDatabase
            ? `Your site is reading live from Firestore. ${sampleCount} record(s) currently have the Sample flag.`
            : 'Click "Import Starter Content to Firestore" to save the current template into Firestore so you can edit or delete any item.'}
        </p>
        <div className="admin-row-actions">
          <button
            type="button"
            className="btn btn--orange"
            onClick={() => (fromDatabase ? setConfirmSeed(true) : void handleSeed())}
            disabled={busy}
          >
            <Icon name="upload" size={18} />
            {fromDatabase ? 'Re-import Starter Sample Content' : 'Import Starter Content to Firestore'}
          </button>
          {sampleCount > 0 && fromDatabase ? (
            <button
              type="button"
              className="btn btn--danger"
              onClick={() => setConfirmClearSamples(true)}
              disabled={busy}
            >
              <Icon name="trash" size={18} />
              Delete All Sample Items ({sampleCount})
            </button>
          ) : null}
        </div>
      </section>

      <section className="block">
        <h3 className="block__title">Edit by Frontend Section</h3>
        <div className="admin-quick-grid">
          <button type="button" className="admin-quick-card" onClick={() => onNavigateTab('home')}>
            <span className="card__icon">
              <Icon name="home" size={20} />
            </span>
            <strong>Home &amp; Hero</strong>
            <span className="muted">Headline, bench status, stats, Home sections</span>
          </button>
          <button type="button" className="admin-quick-card" onClick={() => onNavigateTab('projects')}>
            <span className="card__icon">
              <Icon name="toolbox" size={20} />
            </span>
            <strong>Work &amp; Projects</strong>
            <span className="muted">Builds, notes, code files, Cloudinary gallery</span>
          </button>
          <button type="button" className="admin-quick-card" onClick={() => onNavigateTab('experience')}>
            <span className="card__icon">
              <Icon name="briefcase" size={20} />
            </span>
            <strong>Experience &amp; Wins</strong>
            <span className="muted">Work, internships, hackathons (Home toggle)</span>
          </button>
          <button type="button" className="admin-quick-card" onClick={() => onNavigateTab('journey')}>
            <span className="card__icon">
              <Icon name="flag" size={20} />
            </span>
            <strong>Journey</strong>
            <span className="muted">Semester &amp; lab timeline entries</span>
          </button>
          <button type="button" className="admin-quick-card" onClick={() => onNavigateTab('credentials')}>
            <span className="card__icon">
              <Icon name="award" size={20} />
            </span>
            <strong>Credentials</strong>
            <span className="muted">Education &amp; certificates with images</span>
          </button>
          <button type="button" className="admin-quick-card" onClick={() => onNavigateTab('about')}>
            <span className="card__icon">
              <Icon name="user" size={20} />
            </span>
            <strong>About, Skills &amp; Social</strong>
            <span className="muted">Bio, photo, CV, skills &amp; social links</span>
          </button>
          <button type="button" className="admin-quick-card" onClick={() => onNavigateTab('settings')}>
            <span className="card__icon">
              <Icon name="settings" size={20} />
            </span>
            <strong>Site &amp; Labels</strong>
            <span className="muted">Nav labels, page titles, footer, SEO</span>
          </button>
          <button type="button" className="admin-quick-card" onClick={() => onNavigateTab('media')}>
            <span className="card__icon">
              <Icon name="image" size={20} />
            </span>
            <strong>Media Library</strong>
            <span className="muted">Cloudinary images &amp; videos manager</span>
          </button>
        </div>
      </section>

      <ConfirmModal
        open={confirmSeed}
        title="Re-import starter sample content?"
        message="This will overwrite starter sample IDs (profile, settings, and sample project/journey/credential/experience IDs) in Firestore. Custom items with different IDs are untouched."
        confirmLabel="Re-import starter content"
        busy={busy}
        onConfirm={() => void handleSeed()}
        onCancel={() => setConfirmSeed(false)}
      />

      <ConfirmModal
        open={confirmClearSamples}
        title="Delete all sample placeholder items?"
        message={`This permanently deletes ${sampleCount} record(s) marked as Sample across Projects, Experience, Journey, Qualifications, and Certificates, and clears the Sample flag on your profile.`}
        confirmLabel="Delete all samples"
        busy={busy}
        onConfirm={() => void handleClearSamples()}
        onCancel={() => setConfirmClearSamples(false)}
      />
    </div>
  );
}
