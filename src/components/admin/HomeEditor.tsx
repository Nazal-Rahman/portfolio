import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '../Icon';
import { AdminSectionHeader, ReorderButtons } from './AdminShared';
import { saveProfile, saveWebsiteSettings } from '../../data/firestoreService';
import type { Content, Profile, StatItem, WebsiteSettings } from '../../data/types';

export function HomeEditor({
  content,
  onRefresh,
  onToast,
}: {
  content: Content;
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error' | 'info', message: string) => void;
}) {
  const [profile, setProfile] = useState<Profile>(content.profile);
  const [settings, setSettings] = useState<WebsiteSettings>(content.settings);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setProfile(content.profile);
    setSettings(content.settings);
  }, [content]);

  const homeExpItems = content.experience.filter((e) => e.featuredOnHome);

  const addStat = () => {
    const next: StatItem = { id: `st-${Date.now()}`, value: '10+', label: 'Builds shipped' };
    setSettings((s) => ({ ...s, stats: [...s.stats, next] }));
  };

  const updateStat = (idx: number, patch: Partial<StatItem>) => {
    setSettings((s) => ({
      ...s,
      stats: s.stats.map((st, i) => (i === idx ? { ...st, ...patch } : st)),
    }));
  };

  const removeStat = (idx: number) => {
    setSettings((s) => ({ ...s, stats: s.stats.filter((_, i) => i !== idx) }));
  };

  const moveStat = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= settings.stats.length) return;
    const copy = [...settings.stats];
    const [picked] = copy.splice(idx, 1);
    if (picked) {
      copy.splice(target, 0, picked);
      setSettings((s) => ({ ...s, stats: copy }));
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile.headline.trim()) {
      onToast('error', 'Hero headline cannot be empty.');
      return;
    }
    setBusy(true);
    try {
      await Promise.all([saveProfile(profile), saveWebsiteSettings(settings)]);
      await onRefresh();
      onToast('success', 'Home page & hero content saved.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save Home settings.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="admin-stack" onSubmit={handleSave}>
      <AdminSectionHeader
        title="Home & Hero"
        appearsOn="/ (Home page)"
        description="Edit the hero copy, Now Building & Featured headings, Experience on Home toggle, and optional stats."
        action={
          <button type="submit" className="btn btn--orange" disabled={busy}>
            <Icon name="check" size={18} />
            {busy ? 'Saving...' : 'Save Home Changes'}
          </button>
        }
      />

      <section className="block admin-form">
        <h3 className="block__title">Hero Copy</h3>
        <div className="admin-grid-2">
          <label className="field">
            <span className="field__label">Bench eyebrow prefix</span>
            <input
              type="text"
              className="input"
              value={settings.hero.eyebrowPrefix}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hero: { ...s.hero, eyebrowPrefix: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Current bench status</span>
            <input
              type="text"
              className="input"
              value={profile.status}
              onChange={(e) => setProfile((p) => ({ ...p, status: e.target.value }))}
            />
          </label>
        </div>

        <label className="field">
          <span className="field__label">Hero headline *</span>
          <input
            type="text"
            className="input"
            value={profile.headline}
            onChange={(e) => setProfile((p) => ({ ...p, headline: e.target.value }))}
            required
          />
        </label>

        <label className="field">
          <span className="field__label">Hero introduction (lede)</span>
          <textarea
            className="input input--textarea"
            rows={3}
            value={profile.lede}
            onChange={(e) => setProfile((p) => ({ ...p, lede: e.target.value }))}
          />
        </label>

        <div className="admin-grid-2">
          <label className="field">
            <span className="field__label">Focus badge label</span>
            <input
              type="text"
              className="input"
              value={settings.hero.focusLabel}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hero: { ...s.hero, focusLabel: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Focus text</span>
            <input
              type="text"
              className="input"
              value={profile.focus}
              onChange={(e) => setProfile((p) => ({ ...p, focus: e.target.value }))}
            />
          </label>
        </div>

        <div className="admin-grid-2">
          <label className="field">
            <span className="field__label">Primary button label</span>
            <input
              type="text"
              className="input"
              value={settings.hero.primaryCtaLabel}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hero: { ...s.hero, primaryCtaLabel: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Secondary button label</span>
            <input
              type="text"
              className="input"
              value={settings.hero.secondaryCtaLabel}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hero: { ...s.hero, secondaryCtaLabel: e.target.value } }))
              }
            />
          </label>
        </div>
      </section>

      <section className="block admin-form">
        <h3 className="block__title">Home Sections (Player, Featured, Recent)</h3>
        <div className="admin-grid-2">
          <label className="field">
            <span className="field__label">Player panel heading</span>
            <input
              type="text"
              className="input"
              value={settings.hero.nowBuildingHeading}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hero: { ...s.hero, nowBuildingHeading: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Player CTA button</span>
            <input
              type="text"
              className="input"
              value={settings.hero.nowBuildingCtaLabel || 'Open build'}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hero: { ...s.hero, nowBuildingCtaLabel: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Featured card eyebrow</span>
            <input
              type="text"
              className="input"
              value={settings.hero.featuredEyebrow}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hero: { ...s.hero, featuredEyebrow: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Featured CTA button</span>
            <input
              type="text"
              className="input"
              value={settings.hero.featuredCtaLabel}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hero: { ...s.hero, featuredCtaLabel: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Recent index heading</span>
            <input
              type="text"
              className="input"
              value={settings.hero.recentHeading}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hero: { ...s.hero, recentHeading: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Recent projects count</span>
            <input
              type="number"
              min={0}
              max={20}
              className="input"
              value={settings.hero.recentCount}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  hero: { ...s.hero, recentCount: Math.max(0, Number(e.target.value) || 0) },
                }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Recent &ldquo;See all&rdquo; button label</span>
            <input
              type="text"
              className="input"
              value={settings.hero.recentMoreLabel}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hero: { ...s.hero, recentMoreLabel: e.target.value } }))
              }
            />
          </label>
        </div>
      </section>

      <section className="block admin-form">
        <h3 className="block__title">Experience &amp; Milestones on Home</h3>
        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={settings.hero.showExperienceOnHome}
            onChange={(e) =>
              setSettings((s) => ({
                ...s,
                hero: { ...s.hero, showExperienceOnHome: e.target.checked },
              }))
            }
          />
          <span>Show &ldquo;Experience &amp; milestones&rdquo; section on Home page</span>
        </label>
        <div className="admin-grid-2">
          <label className="field">
            <span className="field__label">Section heading</span>
            <input
              type="text"
              className="input"
              value={settings.hero.experienceHeading}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hero: { ...s.hero, experienceHeading: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Section description / subtitle</span>
            <input
              type="text"
              className="input"
              value={settings.hero.experienceEyebrow}
              onChange={(e) =>
                setSettings((s) => ({ ...s, hero: { ...s.hero, experienceEyebrow: e.target.value } }))
              }
            />
          </label>
        </div>
        <p className="muted">
          Currently pinned to Home: <strong>{homeExpItems.length}</strong> entry/entries. Manage individual items in
          the Experience tab.
        </p>
      </section>

      <section className="block admin-form">
        <div className="admin-section-head__top" style={{ justifyContent: 'space-between' }}>
          <h3 className="block__title" style={{ marginBottom: 0 }}>
            Optional Stats / Counters Strip
          </h3>
          <button type="button" className="btn btn--small btn--orange" onClick={addStat}>
            <Icon name="plus" size={16} />
            Add counter
          </button>
        </div>
        {settings.stats.length === 0 ? (
          <p className="muted">No counters configured. Add one to show a stats bar below the hero.</p>
        ) : (
          <div className="admin-list-editor">
            {settings.stats.map((st, idx) => (
              <div key={st.id} className="admin-list-editor__row">
                <input
                  type="text"
                  className="input"
                  style={{ maxWidth: 140 }}
                  value={st.value}
                  placeholder="Value (e.g. 12+)"
                  onChange={(e) => updateStat(idx, { value: e.target.value })}
                />
                <input
                  type="text"
                  className="input"
                  value={st.label}
                  placeholder="Label (e.g. Hardware builds)"
                  onChange={(e) => updateStat(idx, { label: e.target.value })}
                />
                <ReorderButtons index={idx} total={settings.stats.length} onMove={(d) => moveStat(idx, d)} />
                <button
                  type="button"
                  className="btn btn--small btn--danger"
                  onClick={() => removeStat(idx)}
                  aria-label="Delete counter"
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </section>

      <div>
        <button type="submit" className="btn btn--orange btn--large" disabled={busy}>
          <Icon name="check" size={18} />
          {busy ? 'Saving...' : 'Save Home Changes'}
        </button>
      </div>
    </form>
  );
}
