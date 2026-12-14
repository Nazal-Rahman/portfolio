import { useRef, useState } from 'react';
import type { ChangeEvent, ReactNode } from 'react';
import { Icon } from '../Icon';
import { deleteFromCloudinary, inferResourceType, optimizeMediaUrl, uploadToCloudinary } from '../../lib/cloudinary';
import type { CloudinaryResourceType } from '../../lib/cloudinary';

export type ToastState = {
  kind: 'success' | 'error' | 'info';
  message: string;
} | null;

export function ToastBanner({ toast, onDismiss }: { toast: ToastState; onDismiss: () => void }) {
  if (!toast) return null;
  return (
    <div className={`admin-toast admin-toast--${toast.kind}`} role="status" aria-live="polite">
      <span>{toast.message}</span>
      <button type="button" className="btn btn--small" onClick={onDismiss} aria-label="Dismiss notification">
        Close
      </button>
    </div>
  );
}

export function ConfirmModal({
  open,
  title,
  message,
  confirmLabel = 'Delete',
  busy = false,
  onConfirm,
  onCancel,
}: {
  open: boolean;
  title: string;
  message: string;
  confirmLabel?: string;
  busy?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}) {
  if (!open) return null;
  return (
    <div className="admin-modal-backdrop" role="dialog" aria-modal="true" aria-labelledby="confirm-title">
      <div className="admin-modal">
        <h3 className="block__title" id="confirm-title">
          {title}
        </h3>
        <p>{message}</p>
        <div className="admin-modal__actions">
          <button type="button" className="btn" onClick={onCancel} disabled={busy}>
            Cancel
          </button>
          <button type="button" className="btn btn--danger" onClick={onConfirm} disabled={busy}>
            {busy ? 'Working...' : confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function AdminSectionHeader({
  title,
  appearsOn,
  description,
  action,
}: {
  title: string;
  appearsOn: string;
  description?: string;
  action?: ReactNode;
}) {
  return (
    <header className="admin-section-head">
      <div>
        <div className="admin-section-head__top">
          <h2 className="block__title">{title}</h2>
          <span className="chip chip--mint chip--mono">Appears on: {appearsOn}</span>
        </div>
        {description ? <p className="muted">{description}</p> : null}
      </div>
      {action ? <div className="admin-section-head__action">{action}</div> : null}
    </header>
  );
}

export function ReorderButtons({
  index,
  total,
  onMove,
  disabled,
}: {
  index: number;
  total: number;
  onMove: (dir: -1 | 1) => void;
  disabled?: boolean;
}) {
  return (
    <div className="admin-reorder">
      <button
        type="button"
        className="btn btn--small"
        onClick={() => onMove(-1)}
        disabled={disabled || index === 0}
        aria-label="Move up"
        title="Move up"
      >
        <Icon name="up" size={16} />
      </button>
      <button
        type="button"
        className="btn btn--small"
        onClick={() => onMove(1)}
        disabled={disabled || index >= total - 1}
        aria-label="Move down"
        title="Move down"
      >
        <Icon name="down" size={16} />
      </button>
    </div>
  );
}

export function StringListEditor({
  label,
  items,
  onChange,
  placeholder = 'Add item...',
  multiline = false,
}: {
  label: string;
  items: string[];
  onChange: (next: string[]) => void;
  placeholder?: string;
  multiline?: boolean;
}) {
  const [draft, setDraft] = useState('');

  const add = () => {
    const val = draft.trim();
    if (!val) return;
    onChange([...items, val]);
    setDraft('');
  };

  const updateAt = (idx: number, val: string) => {
    const next = [...items];
    next[idx] = val;
    onChange(next);
  };

  const removeAt = (idx: number) => {
    onChange(items.filter((_, i) => i !== idx));
  };

  const moveAt = (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= items.length) return;
    const next = [...items];
    const [picked] = next.splice(idx, 1);
    if (picked !== undefined) {
      next.splice(target, 0, picked);
      onChange(next);
    }
  };

  return (
    <div className="field">
      <span className="field__label">{label}</span>
      <div className="admin-list-editor">
        {items.map((item, idx) => (
          <div key={idx} className="admin-list-editor__row">
            {multiline ? (
              <textarea
                className="input input--textarea"
                rows={2}
                value={item}
                onChange={(e) => updateAt(idx, e.target.value)}
              />
            ) : (
              <input
                type="text"
                className="input"
                value={item}
                onChange={(e) => updateAt(idx, e.target.value)}
              />
            )}
            <ReorderButtons index={idx} total={items.length} onMove={(dir) => moveAt(idx, dir)} />
            <button
              type="button"
              className="btn btn--small btn--danger"
              onClick={() => removeAt(idx)}
              aria-label="Remove item"
            >
              <Icon name="trash" size={16} />
            </button>
          </div>
        ))}
        <div className="admin-list-editor__add">
          {multiline ? (
            <textarea
              className="input input--textarea"
              rows={2}
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={placeholder}
            />
          ) : (
            <input
              type="text"
              className="input"
              value={draft}
              onChange={(e) => setDraft(e.target.value)}
              placeholder={placeholder}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  add();
                }
              }}
            />
          )}
          <button type="button" className="btn btn--small btn--orange" onClick={add}>
            <Icon name="plus" size={16} />
            Add
          </button>
        </div>
      </div>
    </div>
  );
}

export function MediaUploader({
  label,
  url,
  publicId,
  resourceType = 'image',
  folder = 'portfolio',
  accept = 'image/*',
  onUploaded,
  onCleared,
  onUrlChange,
  onError,
}: {
  label: string;
  url?: string;
  publicId?: string;
  resourceType?: CloudinaryResourceType;
  folder?: string;
  accept?: string;
  onUploaded: (res: { url: string; publicId: string; resourceType: CloudinaryResourceType }) => void;
  onCleared: () => void;
  onUrlChange?: (nextUrl: string) => void;
  onError: (msg: string) => void;
}) {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);

  const handleFile = async (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setBusy(true);
    try {
      const detectedType = resourceType === 'raw' ? 'raw' : inferResourceType(file);
      const uploaded = await uploadToCloudinary(file, {
        folder,
        resourceType: detectedType,
        label,
      });
      onUploaded({
        url: uploaded.url,
        publicId: uploaded.publicId,
        resourceType: uploaded.resourceType,
      });
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Upload failed.');
    } finally {
      setBusy(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  const handleRemove = async () => {
    setBusy(true);
    try {
      if (publicId) {
        await deleteFromCloudinary(publicId, resourceType);
      }
      onCleared();
    } catch (err) {
      onError(err instanceof Error ? err.message : 'Could not delete media.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="field">
      <span className="field__label">{label}</span>
      <div className="media-uploader">
        {url ? (
          <div className="media-uploader__preview">
            {resourceType === 'video' ? (
              <video src={optimizeMediaUrl(url)} controls preload="metadata" className="media-video" />
            ) : resourceType === 'image' ? (
              <img src={optimizeMediaUrl(url)} alt={label} className="media-uploader__img" />
            ) : (
              <a href={url} target="_blank" rel="noopener noreferrer" className="text-link">
                <Icon name="file" size={18} />
                View uploaded file
              </a>
            )}
          </div>
        ) : null}

        <div className="media-uploader__controls">
          <input
            ref={inputRef}
            type="file"
            accept={accept}
            onChange={handleFile}
            style={{ display: 'none' }}
          />
          <button
            type="button"
            className="btn btn--small btn--orange"
            onClick={() => inputRef.current?.click()}
            disabled={busy}
          >
            <Icon name="upload" size={16} />
            {busy ? 'Uploading...' : url ? 'Replace via Cloudinary' : 'Upload to Cloudinary'}
          </button>
          {url ? (
            <button
              type="button"
              className="btn btn--small btn--danger"
              onClick={handleRemove}
              disabled={busy}
            >
              <Icon name="trash" size={16} />
              Remove
            </button>
          ) : null}
        </div>

        {onUrlChange ? (
          <input
            type="url"
            className="input"
            value={url || ''}
            onChange={(e) => onUrlChange(e.target.value)}
            placeholder="Or paste an external URL (https://...)"
          />
        ) : null}
      </div>
    </div>
  );
}
