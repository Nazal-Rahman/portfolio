import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '../Icon';
import type { IconName } from '../Icon';
import { Chip } from '../ui';
import {
  AdminSectionHeader,
  ConfirmModal,
  MediaUploader,
  ReorderButtons,
  StringListEditor,
} from './AdminShared';
import {
  deleteCollectionItem,
  saveCollectionItem,
  saveProfile,
  updateCollectionOrder,
} from '../../data/firestoreService';
import { getAllSocialLinks } from '../../data/selectors';
import type { Content, Profile, SkillGroup, SocialLink } from '../../data/types';

const SOCIAL_ICONS: { value: IconName; label: string }[] = [
  { value: 'repo', label: 'GitHub' },
  { value: 'linkedin', label: 'LinkedIn' },
  { value: 'camera', label: 'Instagram' },
  { value: 'folder', label: 'Google Drive' },
  { value: 'youtube', label: 'YouTube' },
  { value: 'x', label: 'X (Twitter)' },
  { value: 'reddit', label: 'Reddit' },
  { value: 'facebook', label: 'Facebook' },
  { value: 'globe', label: 'Website / Custom' },
  { value: 'vercel', label: 'Vercel' },
  { value: 'netlify', label: 'Netlify' },
  { value: 'mail', label: 'Email' },
  { value: 'phone', label: 'Phone / WhatsApp' },
];

const SOCIAL_PRESETS: { platform: string; label: string; icon: IconName; placeholder: string }[] = [
  { platform: 'GitHub', label: 'GitHub', icon: 'repo', placeholder: 'https://github.com/username' },
  { platform: 'LinkedIn', label: 'LinkedIn', icon: 'linkedin', placeholder: 'https://linkedin.com/in/username' },
  { platform: 'Instagram', label: 'Instagram', icon: 'camera', placeholder: 'https://instagram.com/username' },
  { platform: 'Google Drive', label: 'Google Drive', icon: 'folder', placeholder: 'https://drive.google.com/...' },
  { platform: 'YouTube', label: 'YouTube', icon: 'youtube', placeholder: 'https://youtube.com/@channel' },
  { platform: 'X', label: 'X', icon: 'x', placeholder: 'https://x.com/username' },
  { platform: 'Reddit', label: 'Reddit', icon: 'reddit', placeholder: 'https://reddit.com/u/username' },
  { platform: 'Facebook', label: 'Facebook', icon: 'facebook', placeholder: 'https://facebook.com/username' },
  { platform: 'Website', label: 'Website', icon: 'globe', placeholder: 'https://yourdomain.com' },
];

export function AboutSocialEditor({
  content,
  onRefresh,
  onToast,
}: {
  content: Content;
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error' | 'info', message: string) => void;
}) {
  const [profile, setProfile] = useState<Profile>(content.profile);
  const [socialDraft, setSocialDraft] = useState<(SocialLink & { placeholder?: string }) | null>(null);
  const [deleteSocialTarget, setDeleteSocialTarget] = useState<SocialLink | null>(null);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setProfile(content.profile);
  }, [content.profile]);

  const socialLinks = getAllSocialLinks(content);
  const skillGroups = profile.skillGroups || [];

  const handleSaveProfile = async (e: FormEvent) => {
    e.preventDefault();
    if (!profile.name.trim() || !profile.siteLabel.trim()) {
      onToast('error', 'Name and Site Label are required.');
      return;
    }
    setBusy(true);
    try {
      await saveProfile(profile);
      await onRefresh();
      onToast('success', 'Personal info & skills saved.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save profile.');
    } finally {
      setBusy(false);
    }
  };

  /* --- Skill groups helpers --- */
  const addSkillGroup = () => {
    const next: SkillGroup = {
      id: `sg-${Date.now()}`,
      name: 'New Skill Category',
      tone: 'orange',
      skills: [],
      order: skillGroups.length,
    };
    setProfile((p) => ({ ...p, skillGroups: [...(p.skillGroups || []), next] }));
  };

  const updateSkillGroup = (idx: number, patch: Partial<SkillGroup>) => {
    setProfile((p) => ({
      ...p,
      skillGroups: (p.skillGroups || []).map((g, i) => (i === idx ? { ...g, ...patch } : g)),
    }));
  };

  const removeSkillGroup = (idx: number) => {
    setProfile((p) => ({
      ...p,
      skillGroups: (p.skillGroups || []).filter((_, i) => i !== idx),
    }));
  };

  const moveSkillGroup = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= skillGroups.length) return;
    const copy = [...skillGroups];
    const [picked] = copy.splice(idx, 1);
    if (!picked) return;
    copy.splice(target, 0, picked);
    setProfile((p) => ({
      ...p,
      skillGroups: copy.map((g, i) => ({ ...g, order: i })),
    }));
  };

  /* --- Social links CRUD --- */
  const syncUnpersistedStarterLinks = async (excludeId?: string) => {
    if (content.settings.initialized) return;
    await Promise.all(
      socialLinks
        .filter((s) => s.id !== excludeId)
        .map((s) => saveCollectionItem('socialLinks', s)),
    );
  };

  const handleSaveSocial = async (e: FormEvent) => {
    e.preventDefault();
    if (!socialDraft || !socialDraft.label.trim() || !socialDraft.url.trim()) {
      onToast('error', 'Platform label and URL are required.');
      return;
    }
    setBusy(true);
    try {
      const id = socialDraft.id || `soc-${Date.now()}`;
      await syncUnpersistedStarterLinks(id);
      const { placeholder: _ph, ...cleanDraft } = socialDraft;
      const payload: SocialLink = {
        ...cleanDraft,
        id,
        platform: cleanDraft.platform || cleanDraft.label,
        visible: cleanDraft.visible !== false,
        order: typeof cleanDraft.order === 'number' ? cleanDraft.order : socialLinks.length,
      };
      await saveCollectionItem('socialLinks', payload);
      await onRefresh();
      setSocialDraft(null);
      onToast(
        'success',
        `Saved "${payload.label}" (${payload.visible ? 'Public · shown on site' : 'Private · hidden from site'}).`,
      );
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save social link.');
    } finally {
      setBusy(false);
    }
  };

  const toggleSocialVisibility = async (item: SocialLink) => {
    setBusy(true);
    try {
      await syncUnpersistedStarterLinks(item.id);
      const nextVisible = item.visible === false;
      await saveCollectionItem('socialLinks', { ...item, visible: nextVisible });
      await onRefresh();
      onToast(
        'success',
        nextVisible
          ? `"${item.label}" is now Public (shown on frontend).`
          : `"${item.label}" is now Private (hidden from frontend).`,
      );
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to toggle visibility.');
    } finally {
      setBusy(false);
    }
  };

  const handleDeleteSocial = async () => {
    if (!deleteSocialTarget) return;
    setBusy(true);
    try {
      await syncUnpersistedStarterLinks(deleteSocialTarget.id);
      await deleteCollectionItem('socialLinks', deleteSocialTarget.id);
      await onRefresh();
      onToast('success', `Deleted "${deleteSocialTarget.label}".`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusy(false);
      setDeleteSocialTarget(null);
    }
  };

  const moveSocial = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= socialLinks.length) return;
    const copy = [...socialLinks];
    const [picked] = copy.splice(idx, 1);
    if (!picked) return;
    copy.splice(target, 0, picked);
    setBusy(true);
    try {
      await syncUnpersistedStarterLinks();
      await updateCollectionOrder(
        'socialLinks',
        copy.map((s) => s.id),
      );
      await onRefresh();
      onToast('success', 'Social links order updated.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Reorder failed.');
    } finally {
      setBusy(false);
    }
  };

  const startPreset = (preset: (typeof SOCIAL_PRESETS)[number]) => {
    setSocialDraft({
      id: '',
      platform: preset.platform,
      label: preset.label,
      url: '',
      icon: preset.icon,
      visible: true,
      order: socialLinks.length,
      placeholder: preset.placeholder,
    });
  };

  return (
    <div className="admin-stack">
      <AdminSectionHeader
        title="About, Skills & Social"
        appearsOn="/about & Footer"
        description="Edit your personal details, biography, profile photo, resume/CV, skills, and social platforms (Public vs Private)."
      />

      <form className="admin-stack" onSubmit={handleSaveProfile}>
        <section className="block admin-form">
          <div className="admin-section-head__top" style={{ justifyContent: 'space-between' }}>
            <h3 className="block__title" style={{ marginBottom: 0 }}>
              Personal Information
            </h3>
            <button type="submit" className="btn btn--orange" disabled={busy}>
              <Icon name="check" size={18} />
              {busy ? 'Saving...' : 'Save Personal & Skills'}
            </button>
          </div>

          <div className="admin-grid-2">
            <label className="field">
              <span className="field__label">Full name *</span>
              <input
                type="text"
                className="input"
                value={profile.name}
                onChange={(e) => setProfile({ ...profile, name: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span className="field__label">Site label (header brand) *</span>
              <input
                type="text"
                className="input"
                value={profile.siteLabel}
                onChange={(e) => setProfile({ ...profile, siteLabel: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span className="field__label">Professional title</span>
              <input
                type="text"
                className="input"
                value={profile.roleTitle || ''}
                placeholder="B.Tech ECE Student & Developer"
                onChange={(e) => setProfile({ ...profile, roleTitle: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field__label">Handle (without @)</span>
              <input
                type="text"
                className="input"
                value={profile.handle}
                onChange={(e) => setProfile({ ...profile, handle: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field__label">Location</span>
              <input
                type="text"
                className="input"
                value={profile.location}
                onChange={(e) => setProfile({ ...profile, location: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field__label">Availability status</span>
              <input
                type="text"
                className="input"
                value={profile.availability || ''}
                placeholder="Open to internships & freelance"
                onChange={(e) => setProfile({ ...profile, availability: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field__label">Email address</span>
              <input
                type="email"
                className="input"
                value={profile.email}
                onChange={(e) => setProfile({ ...profile, email: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field__label">Phone number (optional)</span>
              <input
                type="tel"
                className="input"
                value={profile.phone || ''}
                onChange={(e) => setProfile({ ...profile, phone: e.target.value })}
              />
            </label>
          </div>

          <div className="admin-grid-2">
            <MediaUploader
              label="Profile photograph (Cloudinary)"
              url={profile.photoUrl}
              publicId={profile.photoPublicId}
              resourceType="image"
              folder="portfolio/profile"
              accept="image/*"
              onUploaded={(res) =>
                setProfile({ ...profile, photoUrl: res.url, photoPublicId: res.publicId })
              }
              onCleared={() => setProfile({ ...profile, photoUrl: '', photoPublicId: '' })}
              onUrlChange={(url) => setProfile({ ...profile, photoUrl: url })}
              onError={(msg) => onToast('error', msg)}
            />
            <MediaUploader
              label="Resume / CV (PDF via Cloudinary or link)"
              url={profile.resumeUrl}
              publicId={profile.resumePublicId}
              resourceType="raw"
              folder="portfolio/resume"
              accept=".pdf,application/pdf"
              onUploaded={(res) =>
                setProfile({ ...profile, resumeUrl: res.url, resumePublicId: res.publicId })
              }
              onCleared={() => setProfile({ ...profile, resumeUrl: '', resumePublicId: '' })}
              onUrlChange={(url) => setProfile({ ...profile, resumeUrl: url })}
              onError={(msg) => onToast('error', msg)}
            />
          </div>

          <StringListEditor
            label="Biography paragraphs"
            items={profile.bio}
            onChange={(bio) => setProfile({ ...profile, bio })}
            placeholder="Write a biography paragraph..."
            multiline
          />

          <StringListEditor
            label="Professional interests"
            items={profile.interests || []}
            onChange={(interests) => setProfile({ ...profile, interests })}
            placeholder="e.g. Embedded Systems, PCB Layout..."
          />

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={profile.sample}
              onChange={(e) => setProfile({ ...profile, sample: e.target.checked })}
            />
            <span>Mark profile as Sample placeholder</span>
          </label>
        </section>

        <section className="block admin-form">
          <h3 className="block__title">Default Skill Lists (Electronics &amp; Web)</h3>
          <p className="muted">
            Used automatically on About unless you add Custom Skill Categories below (which override these two boxes).
          </p>
          <div className="admin-grid-2">
            <StringListEditor
              label="Electronics skills"
              items={profile.electronicsSkills}
              onChange={(electronicsSkills) => setProfile({ ...profile, electronicsSkills })}
              placeholder="Add electronics skill..."
            />
            <StringListEditor
              label="Web skills"
              items={profile.webSkills}
              onChange={(webSkills) => setProfile({ ...profile, webSkills })}
              placeholder="Add web skill..."
            />
          </div>
        </section>

        <section className="block admin-form">
          <div className="admin-section-head__top" style={{ justifyContent: 'space-between' }}>
            <div>
              <h3 className="block__title" style={{ marginBottom: 4 }}>
                Custom Categorized Skill Groups (Optional)
              </h3>
              <p className="muted">
                Create custom skill categories with optional proficiency levels (e.g. Intermediate, Advanced).
              </p>
            </div>
            <button type="button" className="btn btn--small btn--orange" onClick={addSkillGroup}>
              <Icon name="plus" size={16} />
              Add category
            </button>
          </div>

          {skillGroups.map((grp, gIdx) => (
            <div key={grp.id} className="admin-subcard">
              <div className="admin-list-editor__row">
                <input
                  type="text"
                  className="input"
                  value={grp.name}
                  placeholder="Category name"
                  onChange={(e) => updateSkillGroup(gIdx, { name: e.target.value })}
                />
                <select
                  className="input"
                  style={{ maxWidth: 150 }}
                  value={grp.tone}
                  onChange={(e) =>
                    updateSkillGroup(gIdx, {
                      tone: e.target.value as SkillGroup['tone'],
                    })
                  }
                >
                  <option value="orange">Orange</option>
                  <option value="mint">Mint</option>
                  <option value="yellow">Yellow</option>
                  <option value="cream">Cream</option>
                </select>
                <ReorderButtons
                  index={gIdx}
                  total={skillGroups.length}
                  onMove={(d) => moveSkillGroup(gIdx, d)}
                />
                <button
                  type="button"
                  className="btn btn--small btn--danger"
                  onClick={() => removeSkillGroup(gIdx)}
                  aria-label="Delete category"
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>

              <div className="admin-list-editor" style={{ marginTop: 10 }}>
                {grp.skills.map((sk, sIdx) => (
                  <div key={sIdx} className="admin-list-editor__row">
                    <input
                      type="text"
                      className="input"
                      value={sk.name}
                      placeholder="Skill name"
                      onChange={(e) =>
                        updateSkillGroup(gIdx, {
                          skills: grp.skills.map((item, i) =>
                            i === sIdx ? { ...item, name: e.target.value } : item,
                          ),
                        })
                      }
                    />
                    <input
                      type="text"
                      className="input"
                      style={{ maxWidth: 180 }}
                      value={sk.level || ''}
                      placeholder="Proficiency (optional)"
                      onChange={(e) =>
                        updateSkillGroup(gIdx, {
                          skills: grp.skills.map((item, i) =>
                            i === sIdx ? { ...item, level: e.target.value } : item,
                          ),
                        })
                      }
                    />
                    <button
                      type="button"
                      className="btn btn--small btn--danger"
                      onClick={() =>
                        updateSkillGroup(gIdx, {
                          skills: grp.skills.filter((_, i) => i !== sIdx),
                        })
                      }
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                ))}
                <button
                  type="button"
                  className="btn btn--small"
                  onClick={() =>
                    updateSkillGroup(gIdx, {
                      skills: [...grp.skills, { name: '', level: '' }],
                    })
                  }
                >
                  <Icon name="plus" size={16} />
                  Add skill to {grp.name || 'category'}
                </button>
              </div>
            </div>
          ))}
        </section>

        <div>
          <button type="submit" className="btn btn--orange btn--large" disabled={busy}>
            <Icon name="check" size={18} />
            {busy ? 'Saving...' : 'Save Personal & Skills'}
          </button>
        </div>
      </form>

      <section className="block admin-form">
        <div className="admin-section-head__top" style={{ justifyContent: 'space-between' }}>
          <div>
            <h3 className="block__title" style={{ marginBottom: 4 }}>
              Social &amp; Contact Platforms
            </h3>
            <p className="muted">
              Edit GitHub, LinkedIn, Instagram, Google Drive, or add X, Reddit, Facebook, YouTube, etc. Only{' '}
              <strong>Public</strong> platforms are shown on the frontend Footer and About page.
            </p>
          </div>
          {!socialDraft ? (
            <button
              type="button"
              className="btn btn--small btn--orange"
              onClick={() =>
                setSocialDraft({
                  id: '',
                  platform: '',
                  label: '',
                  url: '',
                  icon: 'globe',
                  visible: true,
                  order: socialLinks.length,
                })
              }
            >
              <Icon name="plus" size={16} />
              Add custom link
            </button>
          ) : null}
        </div>

        <div>
          <span className="field__label" style={{ display: 'block', marginBottom: 8 }}>
            Quick add platform
          </span>
          <div className="admin-row-actions">
            {SOCIAL_PRESETS.map((preset) => (
              <button
                key={preset.platform}
                type="button"
                className="btn btn--small"
                onClick={() => startPreset(preset)}
              >
                <Icon name={preset.icon} size={15} />
                + {preset.label}
              </button>
            ))}
          </div>
        </div>

        {socialDraft ? (
          <form className="admin-subcard admin-form" onSubmit={handleSaveSocial}>
            <div className="admin-grid-2">
              <label className="field">
                <span className="field__label">Display label *</span>
                <input
                  type="text"
                  className="input"
                  value={socialDraft.label}
                  placeholder="GitHub / LinkedIn / X / YouTube"
                  onChange={(e) => setSocialDraft({ ...socialDraft, label: e.target.value })}
                  required
                />
              </label>
              <label className="field">
                <span className="field__label">Platform icon</span>
                <select
                  className="input"
                  value={socialDraft.icon}
                  onChange={(e) =>
                    setSocialDraft({ ...socialDraft, icon: e.target.value as IconName })
                  }
                >
                  {SOCIAL_ICONS.map((ic) => (
                    <option key={ic.value} value={ic.value}>
                      {ic.label}
                    </option>
                  ))}
                </select>
              </label>
            </div>
            <label className="field">
              <span className="field__label">Full URL *</span>
              <input
                type="url"
                className="input"
                value={socialDraft.url}
                placeholder={socialDraft.placeholder || 'https://...'}
                onChange={(e) => setSocialDraft({ ...socialDraft, url: e.target.value })}
                required
              />
            </label>
            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={socialDraft.visible !== false}
                onChange={(e) => setSocialDraft({ ...socialDraft, visible: e.target.checked })}
              />
              <span>Public — show on frontend (uncheck to keep Private / saved only in Admin)</span>
            </label>
            <div className="admin-row-actions">
              <button type="submit" className="btn btn--orange" disabled={busy}>
                <Icon name="check" size={18} />
                Save Social Link
              </button>
              <button type="button" className="btn" onClick={() => setSocialDraft(null)}>
                Cancel
              </button>
            </div>
          </form>
        ) : null}

        <ul className="admin-items">
          {socialLinks.map((s, idx) => {
            const isPublic = s.visible !== false;
            return (
              <li key={s.id} className="admin-item">
                <div className="admin-item__main">
                  <div className="admin-item__meta">
                    <strong>
                      <Icon name={s.icon} size={16} /> {s.label}
                    </strong>
                    <Chip tone={isPublic ? 'mint' : 'yellow'}>
                      {isPublic ? 'Public · Shown on site' : 'Private · Hidden'}
                    </Chip>
                  </div>
                  <p className="muted" style={{ fontFamily: 'var(--f-type)', fontSize: 13 }}>
                    {s.url}
                  </p>
                </div>
                <div className="admin-item__actions">
                  <button
                    type="button"
                    className={`btn btn--small ${isPublic ? 'btn--orange' : ''}`}
                    onClick={() => void toggleSocialVisibility(s)}
                    disabled={busy}
                  >
                    <Icon name="eye" size={15} />
                    {isPublic ? 'Public' : 'Private'}
                  </button>
                  <ReorderButtons
                    index={idx}
                    total={socialLinks.length}
                    onMove={(d) => void moveSocial(idx, d)}
                    disabled={busy}
                  />
                  <button
                    type="button"
                    className="btn btn--small"
                    onClick={() => setSocialDraft(s)}
                  >
                    <Icon name="edit" size={16} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn--small btn--danger"
                    onClick={() => setDeleteSocialTarget(s)}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </li>
            );
          })}
        </ul>
      </section>

      <ConfirmModal
        open={Boolean(deleteSocialTarget)}
        title="Delete social link?"
        message={`Remove "${deleteSocialTarget?.label}" completely? (Tip: you can also click Public/Private to just hide it from visitors.)`}
        busy={busy}
        onConfirm={() => void handleDeleteSocial()}
        onCancel={() => setDeleteSocialTarget(null)}
      />
    </div>
  );
}
