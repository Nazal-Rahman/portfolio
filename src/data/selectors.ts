import { content } from './content';
import type {
  Category,
  Content,
  ElectronicsKind,
  Project,
  ProjectKind,
  ProjectStatus,
  WebKind,
} from './types';

/**
 * Single entry point for content. Version 2 replaces the body with a
 * Firestore read; nothing else in the app imports `content` directly.
 */
export function getContent(): Content {
  return content;
}

export const getProfile = () => getContent().profile;
export const getJourney = () => [...getContent().journey].sort((a, b) => b.date.localeCompare(a.date));
export const getQualifications = () => getContent().qualifications;
export const getCertificates = () => [...getContent().certificates].sort((a, b) => b.date.localeCompare(a.date));

const byYearDesc = (a: Project, b: Project) => b.year - a.year || a.title.localeCompare(b.title);

export const getProjects = () => [...getContent().projects].sort(byYearDesc);
export const getProject = (slug: string) => getContent().projects.find((p) => p.slug === slug);
export const getFeatured = () => getProjects().find((p) => p.featured) ?? getProjects()[0];
export const getRecent = (n: number) => getProjects().slice(0, n);
/** Projects that are not shipped yet, newest first. Feeds the "Now building" panel. */
export const getNowQueue = () => getProjects().filter((p) => p.status !== 'shipped');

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

export const STATUS_ORDER: ProjectStatus[] = ['sketch', 'on-bench', 'tested', 'shipped'];

export const STATUS_LABEL: Record<ProjectStatus, string> = {
  sketch: 'Sketch',
  'on-bench': 'On the bench',
  tested: 'Tested',
  shipped: 'Shipped',
};

export const CATEGORY_LABEL: Record<Category, string> = { web: 'Web', electronics: 'Electronics' };

/** Parse and validate the query params used by /work. Unknown values fall back to "all". */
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

export function filterProjects(track: Track, kind: 'all' | ProjectKind): Project[] {
  return getProjects().filter((p) => (track === 'all' || p.category === track) && (kind === 'all' || p.kind === kind));
}

/** Same category first, then shared stack items. Never includes the project itself. */
export function getRelated(project: Project, limit = 3): Project[] {
  const score = (p: Project) =>
    (p.category === project.category ? 2 : 0) + p.stack.filter((s) => project.stack.includes(s)).length;
  return getProjects()
    .filter((p) => p.slug !== project.slug)
    .map((p) => ({ p, s: score(p) }))
    .sort((a, b) => b.s - a.s || byYearDesc(a.p, b.p))
    .slice(0, limit)
    .map(({ p }) => p);
}

export function formatMonth(date: string): string {
  const [y, m] = date.split('-');
  const months = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const idx = m ? Number(m) - 1 : -1;
  return idx >= 0 && idx < 12 ? `${months[idx]} ${y}` : (y ?? date);
}

/** Strip protocol and trailing slash so URLs fit on a line. The full URL stays in the href. */
export function displayUrl(url: string): string {
  return url.replace(/^https?:\/\//, '').replace(/\/$/, '');
}
