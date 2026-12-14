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
import { formatMonth, getCertificates, getQualifications } from '../../data/selectors';
import type { Certificate, Content, Qualification } from '../../data/types';

const EMPTY_QUAL = (order: number): Qualification => ({
  id: '',
  title: '',
  place: '',
  department: '',
  startYear: '',
  endYear: '',
  span: '',
  status: '',
  points: [],
  order,
  sample: false,
});

const EMPTY_CERT = (order: number): Certificate => ({
  id: '',
  title: '',
  issuer: '',
  date: new Date().toISOString().slice(0, 7),
  credentialUrl: '',
  imageUrl: '',
  imagePublicId: '',
  order,
  sample: false,
});

export function CredentialsEditor({
  content,
  onRefresh,
  onToast,
}: {
  content: Content;
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error' | 'info', message: string) => void;
}) {
  const qualifications = getQualifications(content);
  const certificates = getCertificates(content);

  const [subTab, setSubTab] = useState<'qualifications' | 'certificates'>('qualifications');
  const [editQual, setEditQual] = useState<Qualification | null>(null);
  const [editCert, setEditCert] = useState<Certificate | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{
    col: 'qualifications' | 'certificates';
    id: string;
    title: string;
  } | null>(null);
  const [busy, setBusy] = useState(false);

  const handleSaveQual = async (e: FormEvent) => {
    e.preventDefault();
    if (!editQual || !editQual.title.trim() || !editQual.place.trim()) {
      onToast('error', 'Degree/course title and institution name are required.');
      return;
    }
    setBusy(true);
    try {
      const span =
        editQual.span.trim() ||
        [editQual.startYear, editQual.endYear].filter(Boolean).join(' to ');
      const payload: Qualification = {
        ...editQual,
        span,
        id: editQual.id || `q-${Date.now()}`,
        order: typeof editQual.order === 'number' ? editQual.order : qualifications.length,
      };
      await saveCollectionItem('qualifications', payload);
      await onRefresh();
      setEditQual(null);
      onToast('success', `Saved qualification "${payload.title}".`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save qualification.');
    } finally {
      setBusy(false);
    }
  };

  const handleSaveCert = async (e: FormEvent) => {
    e.preventDefault();
    if (!editCert || !editCert.title.trim() || !editCert.issuer.trim()) {
      onToast('error', 'Certificate title and issuer are required.');
      return;
    }
    setBusy(true);
    try {
      const payload: Certificate = {
        ...editCert,
        id: editCert.id || `c-${Date.now()}`,
        order: typeof editCert.order === 'number' ? editCert.order : certificates.length,
      };
      await saveCollectionItem('certificates', payload);
      await onRefresh();
      setEditCert(null);
      onToast('success', `Saved certificate "${payload.title}".`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save certificate.');
    } finally {
      setBusy(false);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteCollectionItem(deleteTarget.col, deleteTarget.id);
      await onRefresh();
      onToast('success', `Deleted "${deleteTarget.title}".`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusy(false);
      setDeleteTarget(null);
    }
  };

  const moveItem = async (col: 'qualifications' | 'certificates', idx: number, dir: -1 | 1) => {
    const list = col === 'qualifications' ? qualifications : certificates;
    const target = idx + dir;
    if (target < 0 || target >= list.length) return;
    const next = [...list];
    const [picked] = next.splice(idx, 1);
    if (!picked) return;
    next.splice(target, 0, picked);
    setBusy(true);
    try {
      await updateCollectionOrder(
        col,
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
        title="Credentials (Education & Certificates)"
        appearsOn="/credentials"
        description="Manage degrees, coursework, and certificates with Cloudinary certificate image uploads."
      />

      <div className="segmented" role="tablist" aria-label="Credentials section">
        <button
          type="button"
          className="segmented__btn"
          aria-pressed={subTab === 'qualifications'}
          onClick={() => {
            setSubTab('qualifications');
            setEditCert(null);
          }}
        >
          Education / Qualifications ({qualifications.length})
        </button>
        <button
          type="button"
          className="segmented__btn"
          aria-pressed={subTab === 'certificates'}
          onClick={() => {
            setSubTab('certificates');
            setEditQual(null);
          }}
        >
          Certificates ({certificates.length})
        </button>
      </div>

      {subTab === 'qualifications' ? (
        editQual ? (
          <form className="block admin-form" onSubmit={handleSaveQual}>
            <h3 className="block__title">{editQual.id ? 'Edit qualification' : 'New qualification'}</h3>
            <div className="admin-grid-2">
              <label className="field">
                <span className="field__label">Degree / Course *</span>
                <input
                  type="text"
                  className="input"
                  value={editQual.title}
                  onChange={(e) => setEditQual({ ...editQual, title: e.target.value })}
                  placeholder="B.Tech, Electronics and Communication Engineering"
                  required
                />
              </label>
              <label className="field">
                <span className="field__label">Institution name *</span>
                <input
                  type="text"
                  className="input"
                  value={editQual.place}
                  onChange={(e) => setEditQual({ ...editQual, place: e.target.value })}
                  required
                />
              </label>
              <label className="field">
                <span className="field__label">Department</span>
                <input
                  type="text"
                  className="input"
                  value={editQual.department || ''}
                  onChange={(e) => setEditQual({ ...editQual, department: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field__label">Status</span>
                <input
                  type="text"
                  className="input"
                  value={editQual.status}
                  placeholder="In progress, semester 5 / Completed"
                  onChange={(e) => setEditQual({ ...editQual, status: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field__label">Start year</span>
                <input
                  type="text"
                  className="input"
                  value={editQual.startYear || ''}
                  placeholder="2024"
                  onChange={(e) => setEditQual({ ...editQual, startYear: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field__label">Expected graduation / end year</span>
                <input
                  type="text"
                  className="input"
                  value={editQual.endYear || ''}
                  placeholder="2028"
                  onChange={(e) => setEditQual({ ...editQual, endYear: e.target.value })}
                />
              </label>
            </div>

            <label className="field">
              <span className="field__label">Display span (optional override, e.g. 2024 to 2028)</span>
              <input
                type="text"
                className="input"
                value={editQual.span}
                onChange={(e) => setEditQual({ ...editQual, span: e.target.value })}
              />
            </label>

            <StringListEditor
              label="Key coursework & achievements"
              items={editQual.points}
              onChange={(points) => setEditQual({ ...editQual, points })}
              placeholder="Add coursework or achievement bullet..."
            />

            <label className="checkbox-row">
              <input
                type="checkbox"
                checked={editQual.sample}
                onChange={(e) => setEditQual({ ...editQual, sample: e.target.checked })}
              />
              <span>Mark as Sample placeholder</span>
            </label>

            <div className="admin-row-actions">
              <button type="submit" className="btn btn--orange" disabled={busy}>
                <Icon name="check" size={18} />
                {busy ? 'Saving...' : 'Save Qualification'}
              </button>
              <button type="button" className="btn" onClick={() => setEditQual(null)}>
                Cancel
              </button>
            </div>
          </form>
        ) : (
          <div className="admin-stack">
            <div>
              <button
                type="button"
                className="btn btn--orange"
                onClick={() => setEditQual(EMPTY_QUAL(qualifications.length))}
              >
                <Icon name="plus" size={18} />
                Add qualification
              </button>
            </div>
            <ul className="admin-items">
              {qualifications.map((q, idx) => (
                <li key={q.id} className="admin-item">
                  <div className="admin-item__main">
                    <div className="admin-item__meta">
                      <Chip mono>{q.span || [q.startYear, q.endYear].filter(Boolean).join(' to ')}</Chip>
                      {q.status ? <Chip tone="mint">{q.status}</Chip> : null}
                      {q.sample ? <SamplePill /> : null}
                    </div>
                    <strong>{q.title}</strong>
                    <p className="muted">
                      {q.place}
                      {q.department ? ` · ${q.department}` : ''}
                    </p>
                  </div>
                  <div className="admin-item__actions">
                    <ReorderButtons
                      index={idx}
                      total={qualifications.length}
                      onMove={(d) => void moveItem('qualifications', idx, d)}
                      disabled={busy}
                    />
                    <button type="button" className="btn btn--small" onClick={() => setEditQual(q)}>
                      <Icon name="edit" size={16} />
                      Edit
                    </button>
                    <button
                      type="button"
                      className="btn btn--small btn--danger"
                      onClick={() =>
                        setDeleteTarget({ col: 'qualifications', id: q.id, title: q.title })
                      }
                    >
                      <Icon name="trash" size={16} />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )
      ) : editCert ? (
        <form className="block admin-form" onSubmit={handleSaveCert}>
          <h3 className="block__title">{editCert.id ? 'Edit certificate' : 'New certificate'}</h3>
          <div className="admin-grid-2">
            <label className="field">
              <span className="field__label">Certificate title *</span>
              <input
                type="text"
                className="input"
                value={editCert.title}
                onChange={(e) => setEditCert({ ...editCert, title: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span className="field__label">Issuer / Organization *</span>
              <input
                type="text"
                className="input"
                value={editCert.issuer}
                onChange={(e) => setEditCert({ ...editCert, issuer: e.target.value })}
                required
              />
            </label>
            <label className="field">
              <span className="field__label">Date (YYYY-MM)</span>
              <input
                type="text"
                className="input"
                value={editCert.date}
                placeholder="2026-04"
                onChange={(e) => setEditCert({ ...editCert, date: e.target.value })}
              />
            </label>
            <label className="field">
              <span className="field__label">Verification URL (optional)</span>
              <input
                type="url"
                className="input"
                value={editCert.credentialUrl || ''}
                placeholder="https://..."
                onChange={(e) => setEditCert({ ...editCert, credentialUrl: e.target.value })}
              />
            </label>
          </div>

          <MediaUploader
            label="Certificate image (Cloudinary)"
            url={editCert.imageUrl}
            publicId={editCert.imagePublicId}
            resourceType="image"
            folder="portfolio/certificates"
            accept="image/*"
            onUploaded={(res) =>
              setEditCert({ ...editCert, imageUrl: res.url, imagePublicId: res.publicId })
            }
            onCleared={() => setEditCert({ ...editCert, imageUrl: '', imagePublicId: '' })}
            onUrlChange={(url) => setEditCert({ ...editCert, imageUrl: url })}
            onError={(msg) => onToast('error', msg)}
          />

          <label className="checkbox-row">
            <input
              type="checkbox"
              checked={editCert.sample}
              onChange={(e) => setEditCert({ ...editCert, sample: e.target.checked })}
            />
            <span>Mark as Sample placeholder</span>
          </label>

          <div className="admin-row-actions">
            <button type="submit" className="btn btn--orange" disabled={busy}>
              <Icon name="check" size={18} />
              {busy ? 'Saving...' : 'Save Certificate'}
            </button>
            <button type="button" className="btn" onClick={() => setEditCert(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : (
        <div className="admin-stack">
          <div>
            <button
              type="button"
              className="btn btn--orange"
              onClick={() => setEditCert(EMPTY_CERT(certificates.length))}
            >
              <Icon name="plus" size={18} />
              Add certificate
            </button>
          </div>
          <ul className="admin-items">
            {certificates.map((c, idx) => (
              <li key={c.id} className="admin-item">
                <div className="admin-item__main">
                  <div className="admin-item__meta">
                    <Chip mono>{formatMonth(c.date)}</Chip>
                    {c.imageUrl ? <Chip tone="orange">Has image</Chip> : null}
                    {c.sample ? <SamplePill /> : null}
                  </div>
                  <strong>{c.title}</strong>
                  <p className="muted">{c.issuer}</p>
                </div>
                <div className="admin-item__actions">
                  <ReorderButtons
                    index={idx}
                    total={certificates.length}
                    onMove={(d) => void moveItem('certificates', idx, d)}
                    disabled={busy}
                  />
                  <button type="button" className="btn btn--small" onClick={() => setEditCert(c)}>
                    <Icon name="edit" size={16} />
                    Edit
                  </button>
                  <button
                    type="button"
                    className="btn btn--small btn--danger"
                    onClick={() => setDeleteTarget({ col: 'certificates', id: c.id, title: c.title })}
                  >
                    <Icon name="trash" size={16} />
                  </button>
                </div>
              </li>
            ))}
          </ul>
        </div>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete credential?"
        message={`Permanently delete "${deleteTarget?.title}"?`}
        busy={busy}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
