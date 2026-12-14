import { useRef, useState } from 'react';
import type { ChangeEvent, FormEvent } from 'react';
import { Icon } from '../Icon';
import { Chip, SamplePill, StatusMeter } from '../ui';
import {
  AdminSectionHeader,
  ConfirmModal,
  MediaUploader,
  ReorderButtons,
  StringListEditor,
} from './AdminShared';
import {
  deleteProject,
  saveProject,
  updateCollectionOrder,
} from '../../data/firestoreService';
import { CATEGORY_LABEL, KIND_LABEL, getProjects } from '../../data/selectors';
import {
  deleteFromCloudinary,
  inferResourceType,
  optimizeMediaUrl,
  uploadToCloudinary,
} from '../../lib/cloudinary';
import type {
  Category,
  CodeFile,
  Content,
  ElectronicsKind,
  Link as ContentLink,
  LinkKind,
  MediaItem,
  Project,
  ProjectKind,
  ProjectStatus,
  Section,
  WebKind,
} from '../../data/types';

const WEB_KIND_OPTS: { value: WebKind; label: string }[] = [
  { value: 'personal', label: 'Personal' },
  { value: 'client', label: 'Client' },
  { value: 'tool', label: 'Tool' },
];

const ELEC_KIND_OPTS: { value: ElectronicsKind; label: string }[] = [
  { value: 'iot', label: 'IoT' },
  { value: 'breadboard', label: 'Breadboard' },
  { value: 'circuit', label: 'Circuit' },
];

const STATUS_OPTS: { value: ProjectStatus; label: string }[] = [
  { value: 'sketch', label: 'Sketch' },
  { value: 'on-bench', label: 'On the bench' },
  { value: 'tested', label: 'Tested' },
  { value: 'shipped', label: 'Shipped' },
];

const LINK_KINDS: LinkKind[] = [
  'github',
  'live',
  'vercel',
  'netlify',
  'firmware',
  'circuit',
  'drive',
  'instagram',
];

function slugify(input: string): string {
  return input
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

const EMPTY_SECTION = (): Section => ({ text: '', links: [], files: [] });

const EMPTY_PROJECT = (order: number): Project => ({
  id: '',
  slug: '',
  title: '',
  year: new Date().getFullYear(),
  date: '',
  summary: '',
  role: '',
  client: '',
  featured: false,
  sample: false,
  category: 'web',
  kind: 'personal',
  status: 'on-bench',
  aiAssisted: false,
  stack: [],
  links: [],
  codeFiles: [],
  intent: '',
  build: '',
  notes: [],
  outcome: '',
  thumbnailUrl: '',
  thumbnailPublicId: '',
  videoUrl: '',
  videoPublicId: '',
  gallery: [],
  order,
  circuit: EMPTY_SECTION(),
  firmware: EMPTY_SECTION(),
  webpage: EMPTY_SECTION(),
});

function LinksEditor({
  label,
  links,
  onChange,
}: {
  label: string;
  links: ContentLink[];
  onChange: (next: ContentLink[]) => void;
}) {
  return (
    <div className="field">
      <div className="admin-section-head__top" style={{ justifyContent: 'space-between' }}>
        <span className="field__label">{label}</span>
        <button
          type="button"
          className="btn btn--small"
          onClick={() => onChange([...links, { kind: 'live', label: '', url: '' }])}
        >
          <Icon name="plus" size={14} />
          Add link
        </button>
      </div>
      <div className="admin-list-editor">
        {links.map((lk, idx) => (
          <div key={idx} className="admin-list-editor__row">
            <select
              className="input"
              style={{ maxWidth: 130 }}
              value={lk.kind}
              onChange={(e) =>
                onChange(links.map((item, i) => (i === idx ? { ...item, kind: e.target.value as LinkKind } : item)))
              }
            >
              {LINK_KINDS.map((k) => (
                <option key={k} value={k}>
                  {k}
                </option>
              ))}
            </select>
            <input
              type="text"
              className="input"
              style={{ maxWidth: 190 }}
              value={lk.label}
              placeholder="Label"
              onChange={(e) =>
                onChange(links.map((item, i) => (i === idx ? { ...item, label: e.target.value } : item)))
              }
            />
            <input
              type="url"
              className="input"
              value={lk.url}
              placeholder="https://..."
              onChange={(e) =>
                onChange(links.map((item, i) => (i === idx ? { ...item, url: e.target.value } : item)))
              }
            />
            <button
              type="button"
              className="btn btn--small btn--danger"
              onClick={() => onChange(links.filter((_, i) => i !== idx))}
            >
              <Icon name="trash" size={16} />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}

function CodeFilesEditor({
  label,
  files,
  onChange,
}: {
  label: string;
  files: CodeFile[];
  onChange: (next: CodeFile[]) => void;
}) {
  return (
    <div className="field">
      <div className="admin-section-head__top" style={{ justifyContent: 'space-between' }}>
        <span className="field__label">{label}</span>
        <button
          type="button"
          className="btn btn--small"
          onClick={() => onChange([...files, { name: '', path: '', repoUrl: '', url: '' }])}
        >
          <Icon name="plus" size={14} />
          Add code file
        </button>
      </div>
      <div className="admin-list-editor">
        {files.map((cf, idx) => (
          <div key={idx} className="admin-subcard">
            <div className="admin-grid-2">
              <input
                type="text"
                className="input"
                value={cf.name}
                placeholder="File name (e.g. main.cpp)"
                onChange={(e) =>
                  onChange(files.map((item, i) => (i === idx ? { ...item, name: e.target.value } : item)))
                }
              />
              <input
                type="text"
                className="input"
                value={cf.path}
                placeholder="Repo path (e.g. firmware/src/main.cpp)"
                onChange={(e) =>
                  onChange(files.map((item, i) => (i === idx ? { ...item, path: e.target.value } : item)))
                }
              />
              <input
                type="url"
                className="input"
                value={cf.repoUrl}
                placeholder="Repo URL (https://github.com/...)"
                onChange={(e) =>
                  onChange(files.map((item, i) => (i === idx ? { ...item, repoUrl: e.target.value } : item)))
                }
              />
              <div className="admin-list-editor__row">
                <input
                  type="url"
                  className="input"
                  value={cf.url}
                  placeholder="Direct file URL on GitHub"
                  onChange={(e) =>
                    onChange(files.map((item, i) => (i === idx ? { ...item, url: e.target.value } : item)))
                  }
                />
                <button
                  type="button"
                  className="btn btn--small btn--danger"
                  onClick={() => onChange(files.filter((_, i) => i !== idx))}
                >
                  <Icon name="trash" size={16} />
                </button>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}

export function ProjectsEditor({
  content,
  onRefresh,
  onToast,
}: {
  content: Content;
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error' | 'info', message: string) => void;
}) {
  const projects = getProjects(content);
  const [editing, setEditing] = useState<Project | null>(null);
  const [originalDocId, setOriginalDocId] = useState<string | undefined>(undefined);
  const [deleteTarget, setDeleteTarget] = useState<Project | null>(null);
  const [busy, setBusy] = useState(false);
  const [galleryBusy, setGalleryBusy] = useState(false);
  const galleryInputRef = useRef<HTMLInputElement | null>(null);

  const startNew = () => {
    setOriginalDocId(undefined);
    setEditing(EMPTY_PROJECT(projects.length));
  };

  const startEdit = (p: Project) => {
    setOriginalDocId(p.id || p.slug);
    setEditing({
      ...EMPTY_PROJECT(p.order ?? 0),
      ...p,
      gallery: p.gallery || [],
      circuit: p.circuit || EMPTY_SECTION(),
      firmware: p.firmware || EMPTY_SECTION(),
      webpage: p.webpage || EMPTY_SECTION(),
    });
  };

  const handleCategoryChange = (category: Category) => {
    if (!editing) return;
    const kind: ProjectKind = category === 'electronics' ? 'iot' : 'personal';
    setEditing({ ...editing, category, kind });
  };

  const handleGalleryUpload = async (e: ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (!editing || files.length === 0) return;
    setGalleryBusy(true);
    try {
      const uploadedItems: MediaItem[] = [];
      for (const file of files) {
        const res = await uploadToCloudinary(file, {
          folder: `portfolio/projects/${editing.slug || 'gallery'}`,
          resourceType: inferResourceType(file),
          label: `${editing.title || 'Project'} - ${file.name}`,
        });
        uploadedItems.push({
          id: `m-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
          url: res.url,
          publicId: res.publicId,
          resourceType: res.resourceType,
          caption: '',
        });
      }
      setEditing((prev) =>
        prev ? { ...prev, gallery: [...(prev.gallery || []), ...uploadedItems] } : prev,
      );
      onToast('success', `Uploaded ${uploadedItems.length} media file(s). Click Save Project to persist.`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Gallery upload failed.');
    } finally {
      setGalleryBusy(false);
      if (galleryInputRef.current) galleryInputRef.current.value = '';
    }
  };

  const removeGalleryItem = async (item: MediaItem) => {
    if (!editing) return;
    try {
      if (item.publicId) {
        await deleteFromCloudinary(item.publicId, item.resourceType);
      }
      setEditing({
        ...editing,
        gallery: (editing.gallery || []).filter((g) => g.id !== item.id),
      });
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Could not delete media item.');
    }
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!editing) return;
    const cleanSlug = slugify(editing.slug || editing.title);
    if (!editing.title.trim() || !cleanSlug) {
      onToast('error', 'Project title and URL slug are required.');
      return;
    }
    const duplicate = projects.find(
      (p) => p.slug === cleanSlug && (p.id || p.slug) !== originalDocId,
    );
    if (duplicate) {
      onToast('error', `Slug "${cleanSlug}" is already used by "${duplicate.title}".`);
      return;
    }

    setBusy(true);
    try {
      const cleanLinks = (arr: ContentLink[]) => arr.filter((l) => l.label.trim() && l.url.trim());
      const cleanFiles = (arr: CodeFile[]) => arr.filter((f) => f.name.trim() && f.url.trim());

      const payload: Project = {
        ...editing,
        id: cleanSlug,
        slug: cleanSlug,
        links: cleanLinks(editing.links),
        codeFiles: cleanFiles(editing.codeFiles),
        order: typeof editing.order === 'number' ? editing.order : projects.length,
        circuit:
          editing.category === 'electronics' && editing.circuit
            ? {
                text: editing.circuit.text,
                links: cleanLinks(editing.circuit.links),
                files: cleanFiles(editing.circuit.files),
              }
            : undefined,
        firmware:
          editing.category === 'electronics' && editing.firmware
            ? {
                text: editing.firmware.text,
                links: cleanLinks(editing.firmware.links),
                files: cleanFiles(editing.firmware.files),
              }
            : undefined,
        webpage:
          editing.category === 'electronics' && editing.webpage
            ? {
                text: editing.webpage.text,
                links: cleanLinks(editing.webpage.links),
                files: cleanFiles(editing.webpage.files),
              }
            : undefined,
      };

      await saveProject(payload, originalDocId);
      await onRefresh();
      setEditing(null);
      onToast('success', `Saved project "${payload.title}".`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save project.');
    } finally {
      setBusy(false);
    }
  };

  const toggleFeatured = async (target: Project) => {
    setBusy(true);
    try {
      await saveProject({ ...target, featured: !target.featured }, target.id || target.slug);
      await onRefresh();
      onToast(
        'success',
        !target.featured
          ? `"${target.title}" marked as featured.`
          : `"${target.title}" unfeatured.`,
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
      await deleteProject(deleteTarget.id || deleteTarget.slug);
      await onRefresh();
      onToast('success', `Deleted project "${deleteTarget.title}".`);
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Delete failed.');
    } finally {
      setBusy(false);
      setDeleteTarget(null);
    }
  };

  const handleMove = async (idx: number, dir: -1 | 1) => {
    const target = idx + dir;
    if (target < 0 || target >= projects.length) return;
    const next = [...projects];
    const [picked] = next.splice(idx, 1);
    if (!picked) return;
    next.splice(target, 0, picked);
    setBusy(true);
    try {
      await updateCollectionOrder(
        'projects',
        next.map((p) => p.id || p.slug),
      );
      await onRefresh();
      onToast('success', 'Project order updated.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Reorder failed.');
    } finally {
      setBusy(false);
    }
  };

  const kindOptions = editing?.category === 'electronics' ? ELEC_KIND_OPTS : WEB_KIND_OPTS;

  return (
    <div className="admin-stack">
      <AdminSectionHeader
        title="Work & Projects"
        appearsOn="/, /work & /work/:slug"
        description="Manage electronics and web builds, bench notes, links, code files, and Cloudinary images/videos."
        action={
          editing ? (
            <button type="button" className="btn" onClick={() => setEditing(null)}>
              Back to list
            </button>
          ) : (
            <button type="button" className="btn btn--orange" onClick={startNew}>
              <Icon name="plus" size={18} />
              Add project
            </button>
          )
        }
      />

      {editing ? (
        <form className="admin-stack" onSubmit={handleSave}>
          <section className="block admin-form">
            <h3 className="block__title">{originalDocId ? `Edit: ${editing.title}` : 'New project'}</h3>

            <div className="admin-grid-2">
              <label className="field">
                <span className="field__label">Project title *</span>
                <input
                  type="text"
                  className="input"
                  value={editing.title}
                  onChange={(e) => {
                    const title = e.target.value;
                    setEditing({
                      ...editing,
                      title,
                      slug: originalDocId ? editing.slug : slugify(title),
                    });
                  }}
                  required
                />
              </label>
              <label className="field">
                <span className="field__label">URL slug (/work/slug) *</span>
                <input
                  type="text"
                  className="input"
                  value={editing.slug}
                  onChange={(e) => setEditing({ ...editing, slug: slugify(e.target.value) })}
                  required
                />
              </label>
              <label className="field">
                <span className="field__label">Category</span>
                <select
                  className="input"
                  value={editing.category}
                  onChange={(e) => handleCategoryChange(e.target.value as Category)}
                >
                  <option value="web">Web</option>
                  <option value="electronics">Electronics</option>
                </select>
              </label>
              <label className="field">
                <span className="field__label">Kind</span>
                <select
                  className="input"
                  value={editing.kind}
                  onChange={(e) => setEditing({ ...editing, kind: e.target.value as ProjectKind })}
                >
                  {kindOptions.map((k) => (
                    <option key={k.value} value={k.value}>
                      {k.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="field__label">Status</span>
                <select
                  className="input"
                  value={editing.status}
                  onChange={(e) => setEditing({ ...editing, status: e.target.value as ProjectStatus })}
                >
                  {STATUS_OPTS.map((s) => (
                    <option key={s.value} value={s.value}>
                      {s.label}
                    </option>
                  ))}
                </select>
              </label>
              <label className="field">
                <span className="field__label">Year</span>
                <input
                  type="number"
                  className="input"
                  value={editing.year}
                  onChange={(e) =>
                    setEditing({ ...editing, year: Number(e.target.value) || new Date().getFullYear() })
                  }
                />
              </label>
              <label className="field">
                <span className="field__label">Role</span>
                <input
                  type="text"
                  className="input"
                  value={editing.role}
                  placeholder="Hardware, firmware and dashboard"
                  onChange={(e) => setEditing({ ...editing, role: e.target.value })}
                />
              </label>
              <label className="field">
                <span className="field__label">Client / Date (optional)</span>
                <div className="admin-grid-2">
                  <input
                    type="text"
                    className="input"
                    value={editing.client || ''}
                    placeholder="Client name"
                    onChange={(e) => setEditing({ ...editing, client: e.target.value })}
                  />
                  <input
                    type="text"
                    className="input"
                    value={editing.date || ''}
                    placeholder="2026-03"
                    onChange={(e) => setEditing({ ...editing, date: e.target.value })}
                  />
                </div>
              </label>
            </div>

            <label className="field">
              <span className="field__label">Short summary *</span>
              <textarea
                className="input input--textarea"
                rows={2}
                value={editing.summary}
                onChange={(e) => setEditing({ ...editing, summary: e.target.value })}
                required
              />
            </label>

            <div className="admin-row-actions">
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={editing.featured}
                  onChange={(e) => setEditing({ ...editing, featured: e.target.checked })}
                />
                <span>Featured build on Home</span>
              </label>
              {editing.category === 'web' ? (
                <label className="checkbox-row">
                  <input
                    type="checkbox"
                    checked={Boolean(editing.aiAssisted)}
                    onChange={(e) => setEditing({ ...editing, aiAssisted: e.target.checked })}
                  />
                  <span>AI-assisted tool badge</span>
                </label>
              ) : null}
              <label className="checkbox-row">
                <input
                  type="checkbox"
                  checked={editing.sample}
                  onChange={(e) => setEditing({ ...editing, sample: e.target.checked })}
                />
                <span>Sample placeholder</span>
              </label>
            </div>
          </section>

          <section className="block admin-form">
            <h3 className="block__title">Media (Cloudinary Images &amp; Videos)</h3>
            <p className="muted">
              Leave Thumbnail blank to keep the crisp custom SVG illustration for this project kind.
            </p>
            <div className="admin-grid-2">
              <MediaUploader
                label="Project thumbnail image"
                url={editing.thumbnailUrl}
                publicId={editing.thumbnailPublicId}
                resourceType="image"
                folder={`portfolio/projects/${editing.slug || 'thumbs'}`}
                accept="image/*"
                onUploaded={(res) =>
                  setEditing({
                    ...editing,
                    thumbnailUrl: res.url,
                    thumbnailPublicId: res.publicId,
                  })
                }
                onCleared={() =>
                  setEditing({ ...editing, thumbnailUrl: '', thumbnailPublicId: '' })
                }
                onUrlChange={(url) => setEditing({ ...editing, thumbnailUrl: url })}
                onError={(msg) => onToast('error', msg)}
              />
              <MediaUploader
                label="Primary demo video"
                url={editing.videoUrl}
                publicId={editing.videoPublicId}
                resourceType="video"
                folder={`portfolio/projects/${editing.slug || 'videos'}`}
                accept="video/*"
                onUploaded={(res) =>
                  setEditing({ ...editing, videoUrl: res.url, videoPublicId: res.publicId })
                }
                onCleared={() => setEditing({ ...editing, videoUrl: '', videoPublicId: '' })}
                onUrlChange={(url) => setEditing({ ...editing, videoUrl: url })}
                onError={(msg) => onToast('error', msg)}
              />
            </div>

            <div className="field">
              <div className="admin-section-head__top" style={{ justifyContent: 'space-between' }}>
                <span className="field__label">Project Gallery (multiple images &amp; videos)</span>
                <>
                  <input
                    ref={galleryInputRef}
                    type="file"
                    multiple
                    accept="image/*,video/*"
                    onChange={handleGalleryUpload}
                    style={{ display: 'none' }}
                  />
                  <button
                    type="button"
                    className="btn btn--small btn--orange"
                    onClick={() => galleryInputRef.current?.click()}
                    disabled={galleryBusy}
                  >
                    <Icon name="upload" size={16} />
                    {galleryBusy ? 'Uploading...' : 'Upload gallery media'}
                  </button>
                </>
              </div>
              {(editing.gallery || []).length > 0 ? (
                <div className="cards cards--grid" style={{ marginTop: 10 }}>
                  {(editing.gallery || []).map((g) => (
                    <div key={g.id} className="admin-subcard">
                      {g.resourceType === 'video' ? (
                        <video src={optimizeMediaUrl(g.url)} controls preload="metadata" className="media-video" />
                      ) : (
                        <img src={optimizeMediaUrl(g.url)} alt={g.caption || 'Gallery item'} className="media-uploader__img" />
                      )}
                      <input
                        type="text"
                        className="input"
                        value={g.caption || ''}
                        placeholder="Caption (optional)"
                        onChange={(e) =>
                          setEditing({
                            ...editing,
                            gallery: (editing.gallery || []).map((item) =>
                              item.id === g.id ? { ...item, caption: e.target.value } : item,
                            ),
                          })
                        }
                      />
                      <button
                        type="button"
                        className="btn btn--small btn--danger"
                        onClick={() => void removeGalleryItem(g)}
                      >
                        <Icon name="trash" size={14} />
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              ) : (
                <p className="muted">No gallery images or videos added yet.</p>
              )}
            </div>
          </section>

          <section className="block admin-form">
            <h3 className="block__title">Build Write-up &amp; Stack</h3>
            <StringListEditor
              label="Technologies / Parts stack"
              items={editing.stack}
              onChange={(stack) => setEditing({ ...editing, stack })}
              placeholder="e.g. ESP32, BME280, React..."
            />

            <label className="field">
              <span className="field__label">Intent (Why it exists)</span>
              <textarea
                className="input input--textarea"
                rows={3}
                value={editing.intent}
                onChange={(e) => setEditing({ ...editing, intent: e.target.value })}
              />
            </label>

            <label className="field">
              <span className="field__label">What I built</span>
              <textarea
                className="input input--textarea"
                rows={3}
                value={editing.build}
                onChange={(e) => setEditing({ ...editing, build: e.target.value })}
              />
            </label>

            <StringListEditor
              label={editing.category === 'electronics' ? 'Bench notes (ruled notebook)' : 'Build notes (ruled notebook)'}
              items={editing.notes}
              onChange={(notes) => setEditing({ ...editing, notes })}
              placeholder="Add a measurement, observation, or bug note..."
              multiline
            />

            <label className="field">
              <span className="field__label">Outcome</span>
              <textarea
                className="input input--textarea"
                rows={2}
                value={editing.outcome}
                onChange={(e) => setEditing({ ...editing, outcome: e.target.value })}
              />
            </label>
          </section>

          <section className="block admin-form">
            <h3 className="block__title">Links &amp; Code Files</h3>
            <LinksEditor
              label="Project links (GitHub, Live, Vercel, Netlify, Drive, Instagram)"
              links={editing.links}
              onChange={(links) => setEditing({ ...editing, links })}
            />
            <CodeFilesEditor
              label="Highlighted code files"
              files={editing.codeFiles}
              onChange={(codeFiles) => setEditing({ ...editing, codeFiles })}
            />
          </section>

          {editing.category === 'electronics' ? (
            <section className="block admin-form">
              <h3 className="block__title">Electronics Triptych (Circuit / Firmware / Webpage)</h3>
              <p className="muted">Leave any block blank to hide its column on the project page.</p>
              {(['circuit', 'firmware', 'webpage'] as const).map((key) => {
                const sec = editing[key] || EMPTY_SECTION();
                return (
                  <div key={key} className="admin-subcard admin-form">
                    <strong style={{ textTransform: 'capitalize' }}>{key}</strong>
                    <textarea
                      className="input input--textarea"
                      rows={2}
                      value={sec.text}
                      placeholder={`Describe the ${key}...`}
                      onChange={(e) =>
                        setEditing({
                          ...editing,
                          [key]: { ...sec, text: e.target.value },
                        })
                      }
                    />
                    <LinksEditor
                      label={`${key} links`}
                      links={sec.links}
                      onChange={(links) =>
                        setEditing({ ...editing, [key]: { ...sec, links } })
                      }
                    />
                    <CodeFilesEditor
                      label={`${key} files`}
                      files={sec.files}
                      onChange={(files) =>
                        setEditing({ ...editing, [key]: { ...sec, files } })
                      }
                    />
                  </div>
                );
              })}
            </section>
          ) : null}

          <div className="admin-row-actions">
            <button type="submit" className="btn btn--orange btn--large" disabled={busy}>
              <Icon name="check" size={18} />
              {busy ? 'Saving...' : 'Save Project'}
            </button>
            <button type="button" className="btn btn--large" onClick={() => setEditing(null)}>
              Cancel
            </button>
          </div>
        </form>
      ) : projects.length === 0 ? (
        <div className="empty">
          <p className="empty__title">No projects yet</p>
          <button type="button" className="btn btn--orange" onClick={startNew}>
            <Icon name="plus" size={18} />
            Add first project
          </button>
        </div>
      ) : (
        <ul className="admin-items">
          {projects.map((p, idx) => (
            <li key={p.id || p.slug} className="admin-item">
              <div className="admin-item__main">
                <div className="admin-item__meta">
                  <Chip tone={p.category === 'electronics' ? 'orange' : 'mint'}>
                    {CATEGORY_LABEL[p.category]}
                  </Chip>
                  <Chip>{KIND_LABEL[p.kind]}</Chip>
                  <Chip mono>{p.year}</Chip>
                  <StatusMeter status={p.status} />
                  {p.featured ? <Chip tone="yellow">Featured</Chip> : null}
                  {p.sample ? <SamplePill /> : null}
                </div>
                <strong>{p.title}</strong>
                <p className="muted">{p.summary}</p>
              </div>
              <div className="admin-item__actions">
                <button
                  type="button"
                  className={`btn btn--small ${p.featured ? 'btn--orange' : ''}`}
                  onClick={() => void toggleFeatured(p)}
                  disabled={busy}
                >
                  {p.featured ? 'Featured' : 'Set Featured'}
                </button>
                <ReorderButtons
                  index={idx}
                  total={projects.length}
                  onMove={(d) => void handleMove(idx, d)}
                  disabled={busy}
                />
                <button type="button" className="btn btn--small" onClick={() => startEdit(p)}>
                  <Icon name="edit" size={16} />
                  Edit
                </button>
                <button
                  type="button"
                  className="btn btn--small btn--danger"
                  onClick={() => setDeleteTarget(p)}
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
        title="Delete project?"
        message={`Permanently delete "${deleteTarget?.title}"?`}
        busy={busy}
        onConfirm={() => void handleDelete()}
        onCancel={() => setDeleteTarget(null)}
      />
    </div>
  );
}
