import { useEffect, useState } from 'react';
import type { FormEvent } from 'react';
import { Icon } from '../Icon';
import { AdminSectionHeader } from './AdminShared';
import { saveWebsiteSettings } from '../../data/firestoreService';
import type { Content, WebsiteSettings } from '../../data/types';

export function SiteSettingsEditor({
  content,
  onRefresh,
  onToast,
}: {
  content: Content;
  onRefresh: () => Promise<void>;
  onToast: (kind: 'success' | 'error' | 'info', message: string) => void;
}) {
  const [settings, setSettings] = useState<WebsiteSettings>(content.settings);
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    setSettings(content.settings);
  }, [content]);

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    if (!settings.seoTitle.trim()) {
      onToast('error', 'SEO title is required.');
      return;
    }
    setBusy(true);
    try {
      await saveWebsiteSettings(settings);
      await onRefresh();
      onToast('success', 'Website labels, navigation, footer, and SEO settings saved.');
    } catch (err) {
      onToast('error', err instanceof Error ? err.message : 'Failed to save website settings.');
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="admin-stack" onSubmit={handleSave}>
      <AdminSectionHeader
        title="Site & Labels"
        appearsOn="Header, Footer, Page Titles & Metadata"
        description="Customize every navigation label, section heading, footer text, and SEO metadata without touching code."
        action={
          <button type="submit" className="btn btn--orange" disabled={busy}>
            <Icon name="check" size={18} />
            {busy ? 'Saving...' : 'Save Settings'}
          </button>
        }
      />

      <section className="block admin-form">
        <h3 className="block__title">Navigation Labels</h3>
        <div className="admin-grid-2">
          <label className="field">
            <span className="field__label">Work link</span>
            <input
              type="text"
              className="input"
              value={settings.navLabels.work}
              onChange={(e) =>
                setSettings((s) => ({ ...s, navLabels: { ...s.navLabels, work: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Journey link</span>
            <input
              type="text"
              className="input"
              value={settings.navLabels.journey}
              onChange={(e) =>
                setSettings((s) => ({ ...s, navLabels: { ...s.navLabels, journey: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Credentials link</span>
            <input
              type="text"
              className="input"
              value={settings.navLabels.credentials}
              onChange={(e) =>
                setSettings((s) => ({ ...s, navLabels: { ...s.navLabels, credentials: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">About link</span>
            <input
              type="text"
              className="input"
              value={settings.navLabels.about}
              onChange={(e) =>
                setSettings((s) => ({ ...s, navLabels: { ...s.navLabels, about: e.target.value } }))
              }
            />
          </label>
        </div>
      </section>

      <section className="block admin-form">
        <h3 className="block__title">Page Headings &amp; Eyebrows</h3>
        <div className="admin-grid-2">
          <label className="field">
            <span className="field__label">Work title</span>
            <input
              type="text"
              className="input"
              value={settings.pages.workTitle}
              onChange={(e) =>
                setSettings((s) => ({ ...s, pages: { ...s.pages, workTitle: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Work eyebrow</span>
            <input
              type="text"
              className="input"
              value={settings.pages.workEyebrow}
              onChange={(e) =>
                setSettings((s) => ({ ...s, pages: { ...s.pages, workEyebrow: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Journey title</span>
            <input
              type="text"
              className="input"
              value={settings.pages.journeyTitle}
              onChange={(e) =>
                setSettings((s) => ({ ...s, pages: { ...s.pages, journeyTitle: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Journey eyebrow</span>
            <input
              type="text"
              className="input"
              value={settings.pages.journeyEyebrow}
              onChange={(e) =>
                setSettings((s) => ({ ...s, pages: { ...s.pages, journeyEyebrow: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Credentials title</span>
            <input
              type="text"
              className="input"
              value={settings.pages.credentialsTitle}
              onChange={(e) =>
                setSettings((s) => ({ ...s, pages: { ...s.pages, credentialsTitle: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Credentials eyebrow</span>
            <input
              type="text"
              className="input"
              value={settings.pages.credentialsEyebrow}
              onChange={(e) =>
                setSettings((s) => ({ ...s, pages: { ...s.pages, credentialsEyebrow: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Qualifications heading</span>
            <input
              type="text"
              className="input"
              value={settings.pages.qualificationsHeading}
              onChange={(e) =>
                setSettings((s) => ({ ...s, pages: { ...s.pages, qualificationsHeading: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Certificates heading</span>
            <input
              type="text"
              className="input"
              value={settings.pages.certificatesHeading}
              onChange={(e) =>
                setSettings((s) => ({ ...s, pages: { ...s.pages, certificatesHeading: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">About title</span>
            <input
              type="text"
              className="input"
              value={settings.pages.aboutTitle}
              onChange={(e) =>
                setSettings((s) => ({ ...s, pages: { ...s.pages, aboutTitle: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">About eyebrow</span>
            <input
              type="text"
              className="input"
              value={settings.pages.aboutEyebrow}
              onChange={(e) =>
                setSettings((s) => ({ ...s, pages: { ...s.pages, aboutEyebrow: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Electronics skills heading</span>
            <input
              type="text"
              className="input"
              value={settings.pages.electronicsSkillsHeading || 'Electronics skills'}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  pages: { ...s.pages, electronicsSkillsHeading: e.target.value },
                }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">Web skills heading</span>
            <input
              type="text"
              className="input"
              value={settings.pages.webSkillsHeading || 'Web skills'}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  pages: { ...s.pages, webSkillsHeading: e.target.value },
                }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">About &ldquo;Find me&rdquo; heading</span>
            <input
              type="text"
              className="input"
              value={settings.pages.findMeHeading}
              onChange={(e) =>
                setSettings((s) => ({ ...s, pages: { ...s.pages, findMeHeading: e.target.value } }))
              }
            />
          </label>
          <label className="field">
            <span className="field__label">About Experience heading</span>
            <input
              type="text"
              className="input"
              value={settings.pages.experienceSectionHeading}
              onChange={(e) =>
                setSettings((s) => ({
                  ...s,
                  pages: { ...s.pages, experienceSectionHeading: e.target.value },
                }))
              }
            />
          </label>
        </div>
      </section>

      <section className="block admin-form">
        <h3 className="block__title">Footer, Backdrop &amp; SEO</h3>
        <div className="admin-grid-2">
          <label className="field">
            <span className="field__label">SEO page title *</span>
            <input
              type="text"
              className="input"
              value={settings.seoTitle}
              onChange={(e) => setSettings((s) => ({ ...s, seoTitle: e.target.value }))}
              required
            />
          </label>
          <label className="field">
            <span className="field__label">Background watermark word</span>
            <input
              type="text"
              className="input"
              value={settings.backdropWord}
              onChange={(e) => setSettings((s) => ({ ...s, backdropWord: e.target.value }))}
            />
          </label>
        </div>

        <label className="field">
          <span className="field__label">SEO meta description</span>
          <textarea
            className="input input--textarea"
            rows={2}
            value={settings.seoDescription}
            onChange={(e) => setSettings((s) => ({ ...s, seoDescription: e.target.value }))}
          />
        </label>

        <label className="field">
          <span className="field__label">Footer note</span>
          <textarea
            className="input input--textarea"
            rows={2}
            value={settings.footer.note}
            onChange={(e) =>
              setSettings((s) => ({ ...s, footer: { ...s.footer, note: e.target.value } }))
            }
          />
        </label>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={settings.showSampleBadges}
            onChange={(e) => setSettings((s) => ({ ...s, showSampleBadges: e.target.checked }))}
          />
          <span>Display &ldquo;Sample&rdquo; pills on items marked as sample</span>
        </label>

        <label className="checkbox-row">
          <input
            type="checkbox"
            checked={settings.footer.showAdminLink}
            onChange={(e) =>
              setSettings((s) => ({ ...s, footer: { ...s.footer, showAdminLink: e.target.checked } }))
            }
          />
          <span>Show &ldquo;Admin Studio&rdquo; link in the site footer</span>
        </label>
      </section>

      <div>
        <button type="submit" className="btn btn--orange btn--large" disabled={busy}>
          <Icon name="check" size={18} />
          {busy ? 'Saving...' : 'Save Settings'}
        </button>
      </div>
    </form>
  );
}
