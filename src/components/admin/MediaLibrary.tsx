import { useEffect, useRef, useState } from 'react';
import type { ChangeEvent } from 'react';
import { Icon } from '../Icon';
import { Chip } from '../ui';
import { AdminSectionHeader, ConfirmModal } from './AdminShared';
import { deleteCollectionItem, fetchMediaRecords } from '../../data/firestoreService';
import {
  deleteFromCloudinary,
  inferResourceType,
  optimizeMediaUrl,
  uploadToCloudinary,
} from '../../lib/cloudinary';
import type { MediaRecord } from '../../data/types';

export function MediaLibrary({
  onToast,
}: {
  onToast: (kind: 'success' | 'error' | 'info', message: string) => void;
}) {
  const [items, setItems] = useState<MediaRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [filter, setFilter] = useState<'all' | 'image' | 'video' | 'raw'>('all');
  const [deleteTarget, setDeleteTarget] = useState<MediaRecord | null>(null);
  const [busy, setBusy] = useState(false);
  const fileRef = useRef<HTMLInputElement | null>(null);

  const load = async () => {
    setLoading(true);
    try {
      const list = await fetchMediaRecords();
      setItems(list);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Could not load media library.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    void load();
  }, []);

  const handleUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      await uploadToCloudinary(file, {
        folder: 'portfolio/library',
        resourceType: inferResourceType(file),
        label: file.name,
      });
      await load();
      onToast('success', `Uploaded "${file.name}" to Cloudinary.`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setUploading(false);
      if (fileRef.current) fileRef.current.value = '';
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;
    setBusy(true);
    try {
      await deleteFromCloudinary(deleteTarget.publicId, deleteTarget.resourceType, deleteTarget.id);
      await deleteCollectionItem('media', deleteTarget.id).catch(() => {});
      await load();
      onToast('success', `Deleted "${deleteTarget.label}" from Cloudinary.`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusy(false);
      setDeleteTarget(null);
    }
  };

  const copyUrl = async (url: string) => {
    try {
      await navigator.clipboard.writeText(url);
      onToast('info', 'Copied Cloudinary URL to clipboard.');
    } catch {
      onToast('error', 'Could not copy to clipboard.');
    }
  };

  const visible = items.filter((m) => filter === 'all' || m.resourceType === filter);

  return (
    <div className="admin-stack">
      <AdminSectionHeader
        title="Cloudinary Media Library"
        appearsOn="Profile, Certificates, Projects & Experience"
        description="Upload images, demo videos, or PDFs to Cloudinary and manage existing uploads."
        action={
          <>
            <input
              ref={fileRef}
              type="file"
              accept="image/*,video/*,.pdf"
              onChange={handleUpload}
              style={{ display: 'none' }}
            />
            <button
              type="button"
              className="btn btn--orange"
              onClick={() => fileRef.current?.click()}
              disabled={uploading}
            >
              <Icon name="upload" size={18} />
              {uploading ? 'Uploading...' : 'Upload file'}
            </button>
          </>
        }
      />

      <div className="segmented" role="group" aria-label="Filter media">
        {([
          { value: 'all', label: 'All' },
          { value: 'image', label: 'Images' },
          { value: 'video', label: 'Videos' },
          { value: 'raw', label: 'Documents' },
        ] as const).map((f) => (
          <button
            key={f.value}
            type="button"
            className="segmented__btn"
            aria-pressed={filter === f.value}
            onClick={() => setFilter(f.value)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {loading ? (
        <div className="empty">
          <p className="empty__title">Loading media inventory...</p>
        </div>
      ) : visible.length === 0 ? (
        <div className="empty">
          <p className="empty__title">No uploaded media yet</p>
          <p>Files uploaded anywhere in the Admin Studio will appear here for easy reuse or cleanup.</p>
        </div>
      ) : (
        <ul className="cards cards--grid">
          {visible.map((m) => (
            <li key={m.id} className="card">
              {m.resourceType === 'image' ? (
                <div className="card__image">
                  <img src={optimizeMediaUrl(m.url)} alt={m.label} loading="lazy" />
                </div>
              ) : m.resourceType === 'video' ? (
                <div className="card__image">
                  <video src={optimizeMediaUrl(m.url)} controls preload="metadata" className="media-video" />
                </div>
              ) : null}
              <div className="card__top">
                <Chip tone="mint">{m.resourceType}</Chip>
                {m.format ? <Chip mono>{m.format}</Chip> : null}
              </div>
              <strong style={{ overflowWrap: 'anywhere' }}>{m.label}</strong>
              <p className="muted" style={{ fontFamily: 'var(--f-type)', fontSize: 12, overflowWrap: 'anywhere' }}>
                {m.publicId}
              </p>
              <div className="admin-row-actions">
                <button type="button" className="btn btn--small" onClick={() => void copyUrl(m.url)}>
                  Copy URL
                </button>
                <button
                  type="button"
                  className="btn btn--small btn--danger"
                  onClick={() => setDeleteTarget(m)}
                >
                  <Icon name="trash" size={16} />
                  Delete
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      <ConfirmModal
        open={Boolean(deleteTarget)}
        title="Delete file from Cloudinary?"
        message={`This permanently deletes "${deleteTarget?.label}" from Cloudinary. Any portfolio item still referencing this URL will lose its image/video.`}
        busy={busy}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
