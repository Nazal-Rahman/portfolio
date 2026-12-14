import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  setDoc,
  writeBatch,
} from 'firebase/firestore';
import { db } from '../lib/firebase';
import { defaultContent, emptyContent } from './content';
import type {
  Certificate,
  Content,
  ExperienceItem,
  JourneyEntry,
  MediaRecord,
  Profile,
  Project,
  Qualification,
  SocialLink,
  WebsiteSettings,
} from './types';

function stripUndefined<T>(value: T): T {
  if (Array.isArray(value)) {
    return value.map((item) => stripUndefined(item)) as unknown as T;
  }
  if (value !== null && typeof value === 'object') {
    const out: Record<string, unknown> = {};
    for (const [k, v] of Object.entries(value as Record<string, unknown>)) {
      if (v !== undefined) {
        out[k] = stripUndefined(v);
      }
    }
    return out as T;
  }
  return value;
}

function mergeSettings(raw: Partial<WebsiteSettings> | undefined): WebsiteSettings {
  const base = defaultContent.settings;
  if (!raw) return base;
  return {
    ...base,
    ...raw,
    navLabels: { ...base.navLabels, ...(raw.navLabels || {}) },
    hero: { ...base.hero, ...(raw.hero || {}) },
    pages: { ...base.pages, ...(raw.pages || {}) },
    footer: { ...base.footer, ...(raw.footer || {}) },
    stats: Array.isArray(raw.stats) ? raw.stats : base.stats,
  };
}

function mergeProfile(raw: Partial<Profile> | undefined, fallback: Profile): Profile {
  if (!raw) return fallback;
  return {
    ...fallback,
    ...raw,
    bio: Array.isArray(raw.bio) ? raw.bio : fallback.bio,
    electronicsSkills: Array.isArray(raw.electronicsSkills) ? raw.electronicsSkills : fallback.electronicsSkills,
    webSkills: Array.isArray(raw.webSkills) ? raw.webSkills : fallback.webSkills,
    interests: Array.isArray(raw.interests) ? raw.interests : fallback.interests ?? [],
    skillGroups: Array.isArray(raw.skillGroups) ? raw.skillGroups : fallback.skillGroups ?? [],
  };
}

function requireDb() {
  if (!db) throw new Error('Firebase is not configured. Check your .env / Vercel environment variables.');
  return db;
}

export type FetchResult = {
  content: Content;
  fromDatabase: boolean;
};

/**
 * Fetches portfolio content from Firestore.
 * Before the database is initialized by the admin, returns starter sample content
 * so the site renders immediately. Once `siteConfig/settings.initialized === true`
 * (or any collection has documents), Firestore is the single source of truth.
 */
export async function fetchPortfolioContent(): Promise<FetchResult> {
  if (!db) {
    return { content: defaultContent, fromDatabase: false };
  }

  const [
    profileSnap,
    settingsSnap,
    projectsSnap,
    journeySnap,
    qualsSnap,
    certsSnap,
    expSnap,
    socialSnap,
  ] = await Promise.all([
    getDoc(doc(db, 'siteConfig', 'profile')),
    getDoc(doc(db, 'siteConfig', 'settings')),
    getDocs(collection(db, 'projects')),
    getDocs(collection(db, 'journey')),
    getDocs(collection(db, 'qualifications')),
    getDocs(collection(db, 'certificates')),
    getDocs(collection(db, 'experience')),
    getDocs(collection(db, 'socialLinks')),
  ]);

  const settingsData = settingsSnap.exists() ? (settingsSnap.data() as Partial<WebsiteSettings>) : undefined;
  const hasAnyData =
    profileSnap.exists() ||
    Boolean(settingsData?.initialized) ||
    !projectsSnap.empty ||
    !journeySnap.empty ||
    !qualsSnap.empty ||
    !certsSnap.empty ||
    !expSnap.empty ||
    !socialSnap.empty;

  if (!hasAnyData) {
    return { content: defaultContent, fromDatabase: false };
  }

  const projects = projectsSnap.docs.map((d) => ({
    ...(d.data() as Project),
    id: d.id,
  }));

  const journey = journeySnap.docs.map((d) => ({
    ...(d.data() as JourneyEntry),
    id: d.id,
  }));

  const qualifications = qualsSnap.docs.map((d) => ({
    ...(d.data() as Qualification),
    id: d.id,
  }));

  const certificates = certsSnap.docs.map((d) => ({
    ...(d.data() as Certificate),
    id: d.id,
  }));

  const experience = expSnap.docs.map((d) => ({
    ...(d.data() as ExperienceItem),
    id: d.id,
  }));

  const socialLinks = socialSnap.docs.map((d) => ({
    ...(d.data() as SocialLink),
    id: d.id,
  }));

  const profile = mergeProfile(
    profileSnap.exists() ? (profileSnap.data() as Partial<Profile>) : undefined,
    emptyContent.profile,
  );
  const settings = mergeSettings({ ...settingsData, initialized: true });

  return {
    fromDatabase: true,
    content: {
      profile,
      settings,
      projects,
      journey,
      qualifications,
      certificates,
      experience,
      socialLinks,
    },
  };
}

async function ensureInitializedFlag() {
  const firestore = requireDb();
  await setDoc(doc(firestore, 'siteConfig', 'settings'), { initialized: true }, { merge: true });
}

export async function saveProfile(profile: Profile): Promise<void> {
  const firestore = requireDb();
  await setDoc(doc(firestore, 'siteConfig', 'profile'), stripUndefined(profile));
  await ensureInitializedFlag();
}

export async function saveWebsiteSettings(settings: WebsiteSettings): Promise<void> {
  const firestore = requireDb();
  await setDoc(
    doc(firestore, 'siteConfig', 'settings'),
    stripUndefined({ ...settings, initialized: true }),
  );
}

export async function saveProject(project: Project, previousDocId?: string): Promise<string> {
  const firestore = requireDb();
  const docId = (project.id || project.slug).trim();
  if (!docId) throw new Error('Project slug is required.');
  const payload = stripUndefined({ ...project, id: docId });
  await setDoc(doc(firestore, 'projects', docId), payload);
  if (previousDocId && previousDocId !== docId) {
    await deleteDoc(doc(firestore, 'projects', previousDocId));
  }
  await ensureInitializedFlag();
  return docId;
}

export async function deleteProject(idOrSlug: string): Promise<void> {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, 'projects', idOrSlug));
  await ensureInitializedFlag();
}

export async function saveCollectionItem<T extends { id: string }>(
  colName: 'journey' | 'qualifications' | 'certificates' | 'experience' | 'socialLinks',
  item: T,
): Promise<string> {
  const firestore = requireDb();
  const id = item.id.trim() || `${colName.slice(0, 3)}-${Date.now()}`;
  await setDoc(doc(firestore, colName, id), stripUndefined({ ...item, id }));
  await ensureInitializedFlag();
  return id;
}

export async function deleteCollectionItem(
  colName: 'journey' | 'qualifications' | 'certificates' | 'experience' | 'socialLinks' | 'media',
  id: string,
): Promise<void> {
  const firestore = requireDb();
  await deleteDoc(doc(firestore, colName, id));
  if (colName !== 'media') {
    await ensureInitializedFlag();
  }
}

export async function updateCollectionOrder(
  colName: 'projects' | 'journey' | 'qualifications' | 'certificates' | 'experience' | 'socialLinks',
  orderedIds: string[],
): Promise<void> {
  const firestore = requireDb();
  const batch = writeBatch(firestore);
  orderedIds.forEach((id, index) => {
    batch.set(doc(firestore, colName, id), { order: index }, { merge: true });
  });
  await batch.commit();
  await ensureInitializedFlag();
}

/**
 * Seeds the starter sample content into Firestore so the admin can edit
 * or delete any existing starter item right from the dashboard.
 */
export async function seedStarterContent(): Promise<void> {
  const firestore = requireDb();
  const batch = writeBatch(firestore);

  batch.set(doc(firestore, 'siteConfig', 'profile'), stripUndefined(defaultContent.profile));
  batch.set(
    doc(firestore, 'siteConfig', 'settings'),
    stripUndefined({ ...defaultContent.settings, initialized: true }),
  );

  defaultContent.projects.forEach((p, idx) => {
    const id = p.slug;
    batch.set(doc(firestore, 'projects', id), stripUndefined({ ...p, id, order: idx }));
  });
  defaultContent.journey.forEach((j, idx) => {
    batch.set(doc(firestore, 'journey', j.id), stripUndefined({ ...j, order: idx }));
  });
  defaultContent.qualifications.forEach((q, idx) => {
    batch.set(doc(firestore, 'qualifications', q.id), stripUndefined({ ...q, order: idx }));
  });
  defaultContent.certificates.forEach((c, idx) => {
    batch.set(doc(firestore, 'certificates', c.id), stripUndefined({ ...c, order: idx }));
  });
  defaultContent.experience.forEach((e, idx) => {
    batch.set(doc(firestore, 'experience', e.id), stripUndefined({ ...e, order: idx }));
  });
  defaultContent.socialLinks.forEach((s, idx) => {
    batch.set(doc(firestore, 'socialLinks', s.id), stripUndefined({ ...s, order: idx }));
  });

  await batch.commit();
}

/**
 * Deletes every record flagged `sample: true` across all collections,
 * and marks `profile.sample = false` so the site is clean for real content.
 */
export async function removeAllSampleContent(current: Content): Promise<void> {
  const firestore = requireDb();
  const batch = writeBatch(firestore);

  current.projects
    .filter((p) => p.sample)
    .forEach((p) => batch.delete(doc(firestore, 'projects', p.id || p.slug)));

  current.journey
    .filter((j) => j.sample)
    .forEach((j) => batch.delete(doc(firestore, 'journey', j.id)));

  current.qualifications
    .filter((q) => q.sample)
    .forEach((q) => batch.delete(doc(firestore, 'qualifications', q.id)));

  current.certificates
    .filter((c) => c.sample)
    .forEach((c) => batch.delete(doc(firestore, 'certificates', c.id)));

  current.experience
    .filter((e) => e.sample)
    .forEach((e) => batch.delete(doc(firestore, 'experience', e.id)));

  if (current.profile.sample) {
    batch.set(
      doc(firestore, 'siteConfig', 'profile'),
      stripUndefined({ ...current.profile, sample: false }),
    );
  }
  batch.set(
    doc(firestore, 'siteConfig', 'settings'),
    stripUndefined({ ...current.settings, initialized: true }),
  );

  await batch.commit();
}

export async function fetchMediaRecords(): Promise<MediaRecord[]> {
  const firestore = requireDb();
  const snap = await getDocs(collection(firestore, 'media'));
  return snap.docs
    .map((d) => ({ ...(d.data() as Omit<MediaRecord, 'id'>), id: d.id }))
    .sort((a, b) => (b.createdAt || '').localeCompare(a.createdAt || ''));
}
