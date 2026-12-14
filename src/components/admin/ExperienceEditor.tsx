import { useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '../Icon';
import { Chip, SamplePill } from '../ui';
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
  updateCollectionOrder,
} from '../../data/firestoreService';
import { EXPERIENCE_KIND_LABEL, formatMonth, getExperience } from '../../data/selectors';
import type { Content, ExperienceItem, ExperienceKind } from '../../data/types';

const KINDS: { value: ExperienceKind; label: string }[] = [
  { value: 'work', label: 'Work experience' },
  { value: 'internship', label: 'Internship' },
  { value: 'freelance', label: 'Freelancing' },
  { value: 'hackathon', label: 'Hackathon' },
  { value: 'workshop', label: 'Workshop' },
  { value: 'achievement', label: 'Achievement' },
  { value: 'extracurricular', label: 'Extracurricular' },
];

const EMPTY_EXP = (order: number): ExperienceItem => ({
  id: '',
  title: '',
  organization: '',
  kind: 'internship',
  date: new Date().toISOString().slice(0, 7),
  span: '',
  location: '',
  summary: '',
  points: [],
  linkUrl: '',
  linkLabel: '',
  imageUrl: '',
  imagePublicId: '',
  videoUrl: '',
  videoPublicId: '',
  featuredOnHome: true,
  order,
  sample: false,
});

export function ExperienceEditor({
  content,
  onRefresh,
  onToast,
}: {
  content: Content;
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error' | 'info', message: string) => void;
}) {
  const items = getExperience(content);
  const [editing, setEditing] = useState<ExperienceItem | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<ExperienceItem | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing || !editing.title.trim()) {
      onToast('error', 'Title is required.');
      return;
    }
    setBusy(true);
    try {
      const payload: ExperienceItem = {
        ...editing,
        id: editing.id || `exp-${Date.now()}`,
        order: typeof editing.order === 'number' ? editing.order : items.length,
      };
      await saveCollectionItem('experience', payload);
      await onRefresh();
      setEditing(null);
      onToast('success', `Saved "${payload.title}".`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Save failed.');
    } finally {
      setBusy(false);
    }
  };

  const toggleHome = async (item: ExperienceItem) => {
    setBusy(true);
    try {
      await saveCollectionItem('experience', { ...item, featuredOnHome: !item.featuredOnHome });
      await onRefresh();
      onToast(
        'success',
        !item.featuredOnHome ? `"${item.title}" added to Home.` : `"${item.title}" hidden from Home.`,
      );
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Update failed.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteCollectionItem('experience', deleteTarget.id);
      await onRefresh();
      onToast('success', `Deleted "${deleteTarget.title}".`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusy(false);
      setDeleteTarget(null);
    }
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [picked] = next.splice(idx, 1);
    if (!picked) return;
    next.splice(target, 0, picked);
    setBusy(true);
    try {
      await updateCollectionOrder(
        'experience',
        next.map((i) => i.id),
      );
      await onRefresh();
      onToast('success', 'Order updated.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Reorder failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-stack">
      <AdminSectionHeader
        title="Experience, Hackathons & Achievements"
        appearsOn="/ (Home when pinned) & /about"
        description="Manage work experience, internships, freelancing, hackathons, workshops, achievements, and extracurriculars. Toggle 'Show on Home' for any entry."
        action={
          editing ? (
            <button type="button" className="btn" onClick={() => setEditing(null)}>
              Back to list
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--orange"
              onClick={() => setEditing(EMPTY_EXP(items.length))}
            >
              <Icon name="plus" size={18} />
              Add entry
            </button>
          )
        }
      />

      {editing ? (
        <form className="block admin-form" onSubmit={handleSave}>
          <h3 className="block__title">{editing.id ? 'Edit entry' : 'New experience / milestone'}</h3>
          <div className="admin-grid-2">
            <label className="field">
              <span className="field__label">Title / Role *</span>
              <input
                type="text"
                className="input"
                value={editing.title}
                onChange={(e) => setEditing({ ...editing, title: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span className="field__label">Category</span>
              <select
                className="input"
                value={editing.kind}
                onChange={(e) => setEditing({ ...editing, kind: e.target.value as ExperienceKind })}
              >
                {KINDS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            </label>
            <label className="field">
              <span className="field__label">Organization / Event</span>
              <input
                type="text"
                className="input"
                value={editing.organization}
                onChange={(e) => setEditing({ ...editing, organization: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field__label">Location</span>
              <input
                type="text"
                className="input"
                value={editing.location}
                placeholder="Remote / Campus / City"
                onChange={(e) => setEditing({ ...editing, location: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field__label">Sort date (YYYY-MM)</span>
              <input
                type="text"
                className="input"
                value={editing.date}
                placeholder="2026-05"
                onChange={(e) => setEditing({ ...editing, date: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field__label">Display span (e.g. May – Jul 2026)</span>
              <input
                type="text"
                className="input"
                value={editing.span}
                onChange={(e) => setEditing({ ...editing, span: e.target.value })}
              />
            </label>
          </div>

          <label className="field">
            <span className="field__label">Summary</span>
            <textarea
              className="input input--textarea"
              rows={3}
              value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
            />
          </label>

          <StringListEditor
            label="Key highlights / bullet points"
            items={editing.points}
            onChange={(points) => setEditing({ ...editing, points })}
            placeholder="Add highlight..."
          />

          <div className="admin-grid-2">
            <label className="field">
              <span className="field__label">Optional link label</span>
              <input
                type="text"
                className="input"
                value={editing.linkLabel || ''}
                placeholder="Certificate / Demo / Repo"
                onChange={(e) => setEditing({ ...editing, linkLabel: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field__label">Optional link URL</span>
              <input
                type="url"
                className="input"
                value={editing.linkUrl || ''}
                placeholder="https://..."
                onChange={(e) => setEditing({ ...editing, linkUrl: e.target.value })}
              />
            </label>
          </div>

          <div className="admin-grid-2">
            <MediaUploader
              label="Optional photo (Cloudinary)"
              url={editing.imageUrl}
              publicId={editing.imagePublicId}
              resourceType="image"
              folder="portfolio/experience"
              accept="image/*"
              onUploaded={(res) =>
                setEditing({ ...editing, imageUrl: res.url, imagePublicId: res.publicId })
              }
              onCleared={() => setEditing({ ...editing, imageUrl: '', imagePublicId: '' })}
              onUrlChange={(url) => setEditing({ ...editing, imageUrl: url })}
              onError={(msg) => onToast('error', msg)}
            />
            <MediaUploader
              label="Optional video (Cloudinary)"
              url={editing.videoUrl}
              publicId={editing.videoPublicId}
              resourceType="video"
              folder="portfolio/experience"
              accept="video/*"
              onUploaded={(res) =>
                setEditing({ ...editing, videoUrl: res.url, videoPublicId: res.publicId })
              }
              onCleared={() => setEditing({ ...editing, videoUrl: '', videoPublicId: '' })}
              onUrlChange={(url) => setEditing({ ...editing, videoUrl: url })}
              onError={(msg) => onToast('error', msg)}
            />
          </div>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={editing.featuredOnHome}
              onChange={(e) => setEditing({ ...editing, featuredOnHome: e.target.checked })}
            />
            <span>Show on Home page (&ldquo;Experience &amp; milestones&rdquo; section)</span>
          </label>

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={editing.sample}
              onChange={(e) => setEditing({ ...editing, sample: e.target.checked })}
            />
            <span>Mark as Sample placeholder</span>
          </label>

          <div className="admin-row-actions">
            <button type="submit" className="btn btn--orange" disabled={busy}>
              <Icon name="check" size={18} />
              {busy ? 'Saving...' : 'Save Entry'}
            </button>
            <button type="button" className="btn" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : items.length === 0 ? (
        <div className="empty">
          <p className="empty__title">No experience or achievement entries yet</p>
          <button
            type="button"
            className="btn btn--orange"
            onClick={() => setEditing(EMPTY_EXP(0))}
          >
            <Icon name="plus" size={18} />
            Add first entry
          </button>
        </div>
      ) : (
        <ul className="admin-items">
          {items.map((item, idx) => (
            <li key={item.id} className="admin-item">
              <div className="admin-item__main">
                <div className="admin-item__meta">
                  <Chip tone="orange">{EXPERIENCE_KIND_LABEL[item.kind]}</Chip>
                  <Chip mono>{item.span || formatMonth(item.date)}</Chip>
                  {item.featuredOnHome ? <Chip tone="yellow">Shown on Home</Chip> : null}
                  {item.sample ? <SamplePill /> : null}
                </div>
                <strong>{item.title}</strong>
                <p className="muted">
                  {item.organization}
                  {item.location ? ` · ${item.location}` : ''}
                </p>
              </div>
              <div className="admin-item__actions">
                <button
                  type="button"
                  className={`btn btn--small ${item.featuredOnHome ? 'btn--orange' : ''}`}
                  onClick={() => void toggleHome(item)}
                  disabled={busy}
                >
                  <Icon name="home" size={16} />
                  {item.featuredOnHome ? 'On Home' : 'Pin to Home'}
                </button>
                <ReorderButtons
                  index={idx}
                  total={items.length}
                  onMove={(d) => void handleMove(idx, d)}
                  disabled={busy}
                />
                <button type="button" className="btn btn--small" onClick={() => setEditing(item)}>
                  <Icon name="edit" size={16} />
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn--small btn--danger"
                  onClick={() => setDeleteTarget(item)}
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete experience entry?"
        message={`Permanently delete "${deleteTarget?.title}"?`}
        busy={busy}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
