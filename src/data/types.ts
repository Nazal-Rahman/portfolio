import type { IconName } from '../components/Icon';

/**
 * Content model for Bench Log CMS.
 *
 * Every field exists on every record, even when empty, so the Admin Studio
 * (Firebase Auth + Firestore + Cloudinary) reads and writes consistent shapes.
 */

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
  label: string;
  url: string;
};

export type CodeFile = {
  name: string;
  path: string;
  repoUrl: string;
  url: string;
};

export type MediaItem = {
  id: string;
  url: string;
  publicId?: string;
  resourceType: 'image' | 'video' | 'raw';
  caption?: string;
};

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

export type SkillItem = {
  name: string;
  level?: string;
};

export type SkillGroup = {
  id: string;
  name: string;
  tone: 'orange' | 'mint' | 'yellow' | 'cream';
  skills: SkillItem[];
  order: number;
};

export type SocialLink = {
  id: string;
  platform: string;
  label: string;
  url: string;
  icon: IconName;
  visible: boolean;
  order: number;
};

export type Profile = {
  name: string;
  /** Professional title shown in About/meta, e.g. "B.Tech ECE Student & Developer". */
  roleTitle?: string;
  /** Site label shown beside the name in the header. */
  siteLabel: string;
  /** One line: what is on the bench right now. */
  status: string;
  headline: string;
  lede: string;
  location: string;
  email: string;
  phone?: string;
  availability?: string;
  focus: string;
  handle: string;
  instagram: string;
  drive: string;
  github: string;
  photoUrl?: string;
  photoPublicId?: string;
  resumeUrl?: string;
  resumePublicId?: string;
  interests?: string[];
  /** One string per paragraph. */
  bio: string[];
  electronicsSkills: string[];
  webSkills: string[];
  skillGroups?: SkillGroup[];
  sample: boolean;
};

export type Project = {
  /** Firestore document ID (defaults to slug when created). */
  id?: string;
  /** URL slug, unique. */
  slug: string;
  title: string;
  year: number;
  date?: string;
  summary: string;
  role: string;
  client?: string;
  featured: boolean;
  sample: boolean;
  category: Category;
  kind: ProjectKind;
  status: ProjectStatus;
  aiAssisted?: boolean;
  stack: string[];
  links: Link[];
  codeFiles: CodeFile[];
  intent: string;
  build: string;
  notes: string[];
  outcome: string;
  thumbnailUrl?: string;
  thumbnailPublicId?: string;
  videoUrl?: string;
  videoPublicId?: string;
  gallery?: MediaItem[];
  order?: number;
  circuit?: Section;
  firmware?: Section;
  webpage?: Section;
};

export type JourneyKind = 'semester' | 'lab' | 'self-driven' | 'client' | 'shipped';

export type JourneyEntry = {
  id: string;
  date: string;
  title: string;
  kind: JourneyKind;
  summary: string;
  projectSlug?: string;
  imageUrl?: string;
  imagePublicId?: string;
  videoUrl?: string;
  videoPublicId?: string;
  order?: number;
  sample: boolean;
};

export type Qualification = {
  id: string;
  title: string;
  place: string;
  department?: string;
  startYear?: string;
  endYear?: string;
  span: string;
  status: string;
  points: string[];
  order?: number;
  sample: boolean;
};

export type Certificate = {
  id: string;
  title: string;
  issuer: string;
  date: string;
  credentialUrl?: string;
  imageUrl?: string;
  imagePublicId?: string;
  order?: number;
  sample: boolean;
};

export type ExperienceKind =
  | 'work'
  | 'internship'
  | 'freelance'
  | 'hackathon'
  | 'workshop'
  | 'achievement'
  | 'extracurricular';

export type ExperienceItem = {
  id: string;
  title: string;
  organization: string;
  kind: ExperienceKind;
  date: string;
  span: string;
  location: string;
  summary: string;
  points: string[];
  linkUrl?: string;
  linkLabel?: string;
  imageUrl?: string;
  imagePublicId?: string;
  videoUrl?: string;
  videoPublicId?: string;
  featuredOnHome: boolean;
  order?: number;
  sample: boolean;
};

export type StatItem = {
  id: string;
  label: string;
  value: string;
};

export type WebsiteSettings = {
  initialized: boolean;
  seoTitle: string;
  seoDescription: string;
  backdropWord: string;
  showSampleBadges: boolean;
  navLabels: {
    work: string;
    journey: string;
    credentials: string;
    about: string;
  };
  hero: {
    eyebrowPrefix: string;
    primaryCtaLabel: string;
    secondaryCtaLabel: string;
    focusLabel: string;
    nowBuildingHeading: string;
    nowBuildingCtaLabel?: string;
    featuredEyebrow: string;
    featuredCtaLabel: string;
    recentHeading: string;
    recentCount: number;
    recentMoreLabel: string;
    experienceHeading: string;
    experienceEyebrow: string;
    showExperienceOnHome: boolean;
  };
  pages: {
    workEyebrow: string;
    workTitle: string;
    journeyEyebrow: string;
    journeyTitle: string;
    credentialsEyebrow: string;
    credentialsTitle: string;
    qualificationsHeading: string;
    certificatesHeading: string;
    aboutEyebrow: string;
    aboutTitle: string;
    electronicsSkillsHeading?: string;
    webSkillsHeading?: string;
    findMeHeading: string;
    experienceSectionHeading: string;
  };
  footer: {
    note: string;
    showAdminLink: boolean;
  };
  stats: StatItem[];
};

export type MediaRecord = {
  id: string;
  url: string;
  publicId: string;
  resourceType: 'image' | 'video' | 'raw';
  folder: string;
  label: string;
  format?: string;
  bytes?: number;
  width?: number;
  height?: number;
  createdAt: string;
};

export type Content = {
  profile: Profile;
  settings: WebsiteSettings;
  projects: Project[];
  journey: JourneyEntry[];
  qualifications: Qualification[];
  certificates: Certificate[];
  experience: ExperienceItem[];
  socialLinks: SocialLink[];
};
