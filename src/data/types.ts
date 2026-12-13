/**
 * Content model for Bench Log.
 *
 * Every field exists on every record, even when empty, so a future Studio
 * (Firebase Auth + Firestore) can generate one form per type and write back
 * the same shape. Optional fields are marked with `?`.
 */

/** Where a link points. Drives the icon and the label colour. */
export type LinkKind =
  | 'github'
  | 'live'
  | 'vercel'
  | 'netlify'
  | 'firmware'
  | 'circuit'
  | 'drive'
  | 'instagram';

export type Link = {
  kind: LinkKind;
  /** Short human label, e.g. "Firmware repo". */
  label: string;
  /** Full URL. Always shown on screen next to the label. */
  url: string;
};

/** A source file that lives in a GitHub repository. */
export type CodeFile = {
  /** File name, e.g. "main.cpp". */
  name: string;
  /** Path inside the repo, e.g. "firmware/src/main.cpp". */
  path: string;
  /** The repository the file belongs to. */
  repoUrl: string;
  /** Direct URL to the file on GitHub. */
  url: string;
};

/** Circuit / Firmware / Webpage block of an electronics project. */
export type Section = {
  text: string;
  links: Link[];
  files: CodeFile[];
};

export type Category = 'web' | 'electronics';
export type WebKind = 'personal' | 'client' | 'tool';
export type ElectronicsKind = 'breadboard' | 'iot' | 'circuit';
export type ProjectKind = WebKind | ElectronicsKind;
export type ProjectStatus = 'sketch' | 'on-bench' | 'tested' | 'shipped';

export type Profile = {
  name: string;
  /** Site label shown beside the name in the header. */
  siteLabel: string;
  /** One line: what is on the bench right now. */
  status: string;
  headline: string;
  lede: string;
  location: string;
  email: string;
  focus: string;
  /** Social handle without @, used for the profile card. */
  handle: string;
  instagram: string;
  drive: string;
  github: string;
  /** One string per paragraph. */
  bio: string[];
  electronicsSkills: string[];
  webSkills: string[];
  /** True while the profile is still placeholder text. */
  sample: boolean;
};

export type Project = {
  /** URL slug, unique. */
  slug: string;
  title: string;
  year: number;
  summary: string;
  role: string;
  client?: string;
  featured: boolean;
  sample: boolean;
  category: Category;
  kind: ProjectKind;
  status: ProjectStatus;
  /** True for tools that started from AI-assisted coding. */
  aiAssisted?: boolean;
  stack: string[];
  links: Link[];
  codeFiles: CodeFile[];
  /** Why the project exists. */
  intent: string;
  /** What was actually built. */
  build: string;
  /** Bench notes (electronics) or build notes (web). One string per paragraph. */
  notes: string[];
  outcome: string;
  circuit?: Section;
  firmware?: Section;
  webpage?: Section;
};

export type JourneyKind = 'semester' | 'lab' | 'self-driven' | 'client' | 'shipped';

export type JourneyEntry = {
  id: string;
  /** ISO date or year-month, e.g. "2026-03". */
  date: string;
  title: string;
  kind: JourneyKind;
  summary: string;
  projectSlug?: string;
  sample: boolean;
};

export type Qualification = {
  id: string;
  title: string;
  place: string;
  span: string;
  status: string;
  points: string[];
  sample: boolean;
};

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
  imageUrl?: string;
  sample: boolean;
};

export type Content = {
  profile: Profile;
  projects: Project[];
  journey: JourneyEntry[];
  qualifications: Qualification[];
  certificates: Certificate[];
};
