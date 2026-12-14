import { useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '../Icon';
import { Chip, SamplePill } from '../ui';
import {
  AdminSectionHeader,
  ConfirmModal,
  MediaUploader,
  ReorderButtons,
} from './AdminShared';
import {
  deleteCollectionItem,
  saveCollectionItem,
  updateCollectionOrder,
} from '../../data/firestoreService';
import { formatMonth, getJourney, getProjects } from '../../data/selectors';
import type { Content, JourneyEntry, JourneyKind } from '../../data/types';

const EMPTY_ENTRY = (order: number): JourneyEntry => ({
  id: '',
  date: new Date().toISOString().slice(0, 7),
  title: '',
  kind: 'self-driven',
  summary: '',
  projectSlug: '',
  imageUrl: '',
  imagePublicId: '',
  videoUrl: '',
  videoPublicId: '',
  order,
  sample: false,
});

const KINDS: { value: JourneyKind; label: string }[] = [
  { value: 'semester', label: 'Semester' },
  { value: 'lab', label: 'Lab' },
  { value: 'self-driven', label: 'Self-driven' },
  { value: 'client', label: 'Client' },
  { value: 'shipped', label: 'Shipped' },
];

export function JourneyEditor({
  content,
  onRefresh,
  onToast,
}: {
  content: Content;
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error' | 'info', message: string) => void;
}) {
  const entries = getJourney(content);
  const projects = getProjects(content);

  const [editing, setEditing] = useState<JourneyEntry | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<JourneyEntry | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    if (!editing.title.trim() || !editing.date.trim()) {
      onToast('error', 'Title and date (YYYY-MM) are required.');
      return;
    }
    setBusy(true);
    try {
      const payload: JourneyEntry = {
        ...editing,
        id: editing.id || `j-${Date.now()}`,
        order: typeof editing.order === 'number' ? editing.order : entries.length,
      };
      await saveCollectionItem('journey', payload);
      await onRefresh();
      setEditing(null);
      onToast('success', `Saved journey entry "${payload.title}".`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save journey entry.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteCollectionItem('journey', deleteTarget.id);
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
    if (target < 0 || target >= entries.length) return;
    const next = [...entries];
    const [picked] = next.splice(idx, 1);
    if (!picked) return;
    next.splice(target, 0, picked);
    setBusy(true);
    try {
      await updateCollectionOrder(
        'journey',
        next.map((item) => item.id),
      );
      await onRefresh();
      onToast('success', 'Journey order updated.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Reorder failed.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="admin-stack">
      <AdminSectionHeader
        title="Journey Timeline"
        appearsOn="/journey"
        description="Add, edit, delete, and reorder semesters, lab milestones, client launches, and builds."
        action={
          editing ? (
            <button type="button" className="btn" onClick={() => setEditing(null)}>
              Back to list
            </button>
          ) : (
            <button
              type="button"
              className="btn btn--orange"
              onClick={() => setEditing(EMPTY_ENTRY(entries.length))}
            >
              <Icon name="plus" size={18} />
              Add entry
            </button>
          )
        }
      />

      {editing ? (
        <form className="block admin-form" onSubmit={handleSave}>
          <h3 className="block__title">{editing.id ? 'Edit journey entry' : 'New journey entry'}</h3>
          <div className="admin-grid-2">
            <label className="field">
              <span className="field__label">Date (YYYY-MM) *</span>
              <input
                type="text"
                className="input"
                value={editing.date}
                placeholder="2026-11"
                onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span className="field__label">Category</span>
              <select
                className="input"
                value={editing.kind}
                onChange={(e) => setEditing({ ...editing, kind: e.target.value as JourneyKind })}
              >
                {KINDS.map((k) => (
                  <option key={k.value} value={k.value}>
                    {k.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <label className="field">
            <span className="field__label">Title *</span>
            <input
              type="text"
              className="input"
              value={editing.title}
              onChange={(e) => setEditing({ ...editing, title: e.target.value })}
              required
            />
          </label>

          <label className="field">
            <span className="field__label">Summary</span>
            <textarea
              className="input input--textarea"
              rows={3}
              value={editing.summary}
              onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
            />
          </label>

          <label className="field">
            <span className="field__label">Linked project (optional)</span>
            <select
              className="input"
              value={editing.projectSlug || ''}
              onChange={(e) => setEditing({ ...editing, projectSlug: e.target.value })}
            >
              <option value="">None</option>
              {projects.map((p) => (
                <option key={p.slug} value={p.slug}>
                  {p.title} ({p.slug})
                </option>
              ))}
            </select>
          </label>

          <div className="admin-grid-2">
            <MediaUploader
              label="Optional photo (Cloudinary)"
              url={editing.imageUrl}
              publicId={editing.imagePublicId}
              resourceType="image"
              folder="portfolio/journey"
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
              folder="portfolio/journey"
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
      ) : entries.length === 0 ? (
        <div className="empty">
          <p className="empty__title">No journey entries yet</p>
          <button
            type="button"
            className="btn btn--orange"
            onClick={() => setEditing(EMPTY_ENTRY(0))}
          >
            <Icon name="plus" size={18} />
            Add first entry
          </button>
        </div>
      ) : (
        <ul className="admin-items">
          {entries.map((item, idx) => (
            <li key={item.id} className="admin-item">
              <div className="admin-item__main">
                <div className="admin-item__meta">
                  <Chip mono>{formatMonth(item.date)}</Chip>
                  <Chip tone="mint">{item.kind}</Chip>
                  {item.sample ? <SamplePill /> : null}
                </div>
                <strong>{item.title}</strong>
                <p className="muted">{item.summary}</p>
              </div>
              <div className="admin-item__actions">
                <ReorderButtons
                  index={idx}
                  total={entries.length}
                  onMove={(d) => void handleMove(idx, d)}
                  disabled={busy}
                />
                <button
                  type="button"
                  className="btn btn--small"
                  onClick={() => setEditing(item)}
                >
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
        title="Delete journey entry?"
        message={`Permanently delete "${deleteTarget?.title}" from your Journey timeline?`}
        busy={busy}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
