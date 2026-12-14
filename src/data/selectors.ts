import { defaultContent } from './content';
import type {
  Category,
  Content,
  ElectronicsKind,
  ExperienceItem,
  ExperienceKind,
  Project,
  ProjectKind,
  ProjectStatus,
  SocialLink,
  WebKind,
} from './types';

function sortByOrderThen<T extends { order?: number }>(items: T[], fallback: (a: T, b: T) => number): T[] {
  return [...items].sort((a, b) => {
    const ao = typeof a.order === 'number' ? a.order : Number.MAX_SAFE_INTEGER;
    const bo = typeof b.order === 'number' ? b.order : Number.MAX_SAFE_INTEGER;
    if (ao !== bo) return ao - bo;
    return fallback(a, b);
  });
}

const byYearDesc = (a: Project, b: Project) => b.year - a.year || a.title.localeCompare(b.title);

export const getProfile = (c: Content = defaultContent) => c.profile;
export const getSettings = (c: Content = defaultContent) => c.settings;

export const getJourney = (c: Content = defaultContent) =>
  sortByOrderThen(c.journey, (a, b) => b.date.localeCompare(a.date));

export const getQualifications = (c: Content = defaultContent) =>
  sortByOrderThen(c.qualifications, (a, b) => a.id.localeCompare(b.id));

export const getCertificates = (c: Content = defaultContent) =>
  sortByOrderThen(c.certificates, (a, b) => b.date.localeCompare(a.date));

export const getExperience = (c: Content = defaultContent): ExperienceItem[] =>
  sortByOrderThen(c.experience, (a, b) => b.date.localeCompare(a.date));

export const getHomeExperience = (c: Content = defaultContent): ExperienceItem[] =>
  getExperience(c).filter((e) => e.featuredOnHome);

export const getAllSocialLinks = (c: Content = defaultContent): SocialLink[] => {
  if (c.socialLinks && c.socialLinks.length > 0) {
    return sortByOrderThen(c.socialLinks, (a, b) => a.label.localeCompare(b.label));
  }
  if (c.settings.initialized) return [];
  const fallback: SocialLink[] = [];
  if (c.profile.github) {
    fallback.push({ id: 'gh', platform: 'GitHub', label: 'GitHub', url: c.profile.github, icon: 'repo', visible: true, order: 0 });
  }
  if (c.profile.instagram) {
    fallback.push({ id: 'ig', platform: 'Instagram', label: 'Instagram', url: c.profile.instagram, icon: 'camera', visible: true, order: 1 });
  }
  if (c.profile.drive) {
    fallback.push({ id: 'drv', platform: 'Google Drive', label: 'Google Drive', url: c.profile.drive, icon: 'folder', visible: true, order: 2 });
  }
  return fallback;
};

export const getSocialLinks = (c: Content = defaultContent): SocialLink[] =>
  getAllSocialLinks(c).filter((s) => s.visible !== false && s.url.trim() !== '');

export const getProjects = (c: Content = defaultContent) => sortByOrderThen(c.projects, byYearDesc);
export const getProject = (slug: string, c: Content = defaultContent) =>
  c.projects.find((p) => p.slug === slug);
export const getFeatured = (c: Content = defaultContent) => {
  const projects = getProjects(c);
  return projects.find((p) => p.featured) ?? projects[0];
};
export const getRecent = (n: number, c: Content = defaultContent) => getProjects(c).slice(0, n);
export const getNowQueue = (c: Content = defaultContent) =>
  getProjects(c).filter((p) => p.status !== 'shipped');

export type Track = 'all' | Category;

export const WEB_KINDS: { value: 'all' | WebKind; label: string }[] = [
  { value: 'all', label: 'All web' },
  { value: 'personal', label: 'Personal' },
  { value: 'client', label: 'Client' },
  { value: 'tool', label: 'Tools' },
];

export const ELECTRONICS_KINDS: { value: 'all' | ElectronicsKind; label: string }[] = [
  { value: 'all', label: 'All electronics' },
  { value: 'breadboard', label: 'Breadboard' },
  { value: 'iot', label: 'IoT' },
  { value: 'circuit', label: 'Circuit' },
];

export const KIND_LABEL: Record<ProjectKind, string> = {
  personal: 'Personal',
  client: 'Client',
  tool: 'Tool',
  breadboard: 'Breadboard',
  iot: 'IoT',
  circuit: 'Circuit',
};

export const EXPERIENCE_KIND_LABEL: Record<ExperienceKind, string> = {
  work: 'Work',
  internship: 'Internship',
  freelance: 'Freelance',
  hackathon: 'Hackathon',
  workshop: 'Workshop',
  achievement: 'Achievement',
  extracurricular: 'Activity',
};

export const STATUS_ORDER: ProjectStatus[] = ['sketch', 'on-bench', 'tested', 'shipped'];

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  sketch: 'Sketch',
  'on-bench': 'On the bench',
  tested: 'Tested',
  shipped: 'Shipped',
};

export const CATEGORY_LABEL: Record<Category, string> = { web: 'Web', electronics: 'Electronics' };

export function parseFilters(search: URLSearchParams): { track: Track; kind: 'all' | ProjectKind } {
  const rawTrack = search.get('track');
  const track: Track = rawTrack === 'web' || rawTrack === 'electronics' ? rawTrack : 'all';
  const rawKind = search.get('kind') ?? 'all';
  const allowed: string[] =
    track === 'web'
      ? WEB_KINDS.map((k) => k.value)
      : track === 'electronics'
        ? ELECTRONICS_KINDS.map((k) => k.value)
        : ['all'];
  const kind = (allowed.includes(rawKind) ? rawKind : 'all') as 'all' | ProjectKind;
  return { track, kind };
}

export function filterProjects(track: Track, kind: 'all' | ProjectKind, c: Content = defaultContent): Project[] {
  return getProjects(c).filter(
    (p) => (track === 'all' || p.category === track) && (kind === 'all' || p.kind === kind),
  );
}

export function getRelated(project: Project, limit = 3, c: Content = defaultContent): Project[] {
  const score = (p: Project) =>
    (p.category === project.category ? 2 : 0) + p.stack.filter((s) => project.stack.includes(s)).length;
  return getProjects(c)
    .filter((p) => p.slug !== project.slug)
    .map((p) => ({ p, s: score(p) }))
    .sort((a, b) => b.s - a.s || byYearDesc(a.p, b.p))
    .slice(0, limit)
    .map(({ p }) => p);
}

export function formatMonth(date: string): string {
  if (!date) return '';
  const [y, m] = date.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const idx = m ? Number(m) - 1 : -1;
  return idx >= 0 && idx < 12 ? `${months[idx]} ${y}` : (y ?? date);
}

export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}
