/** Shapes shared by the public site and the admin dashboard (mirrors apps/api). */

export type HeroContent = { role: string; description: string; availability: string };

export type SummaryContent = {
  heading: string;
  paragraphs: string[];
  focusAreas: { title: string; body: string }[];
};

export type ExperienceItem = {
  id: string;
  organization: string;
  role: string;
  engagement: string | null;
  period: string;
  current: boolean;
  highlights: string[];
  stack: string[];
  sortOrder?: number;
  visible?: boolean;
};

/** Extra details for projects added by hand, shown in the "Selected Projects" showcase. */
export type ShowcaseDetails = {
  period: string | null;
  role: string | null;
  /** Filter group. */
  category: string | null;
  label: string | null;
  tagline: string | null;
  workflows: string[];
  /** Key of an illustrated preview, used until pictures are added. */
  preview: string | null;
};

export type GithubProject = ShowcaseDetails & {
  id: string;
  /** "manual" projects were added by hand and may have no repository. */
  source: "github" | "manual";
  name: string;
  title: string;
  summary: string | null;
  tags: string[];
  language: string | null;
  stars: number;
  htmlUrl: string | null;
  homepage: string | null;
  featured: boolean;
  pushedAt: string | null;
  /** Picture ids in display order. */
  images: string[];
};

export type PublishedCv = { id: string; label: string; fileName: string; size: number; updatedAt: string } | null;

export type RepoStatus = "DRAFT" | "PUBLISHED" | "HIDDEN";

export type ProjectImage = { id: string; size: number };

export type AdminRepo = ShowcaseDetails & {
  id: string;
  /** Null for a project added by hand. */
  githubId: number | null;
  name: string;
  fullName: string | null;
  description: string | null;
  htmlUrl: string | null;
  homepage: string | null;
  language: string | null;
  topics: string[];
  stars: number;
  forks: number;
  fork: boolean;
  archived: boolean;
  pushedAt: string | null;
  createdAtGh: string | null;
  isNew: boolean;
  missing: boolean;
  status: RepoStatus;
  title: string | null;
  summary: string | null;
  tags: string[];
  featured: boolean;
  sortOrder: number;
  images: ProjectImage[];
};

export type AdminMessage = {
  id: string;
  name: string;
  email: string;
  phone: string | null;
  body: string;
  read: boolean;
  archived: boolean;
  emailSent: boolean;
  createdAt: string;
};

export type AdminCv = {
  id: string;
  label: string;
  fileName: string;
  mimeType: string;
  size: number;
  published: boolean;
  uploadedAt: string;
  updatedAt: string;
};

export type SyncResult = { total: number; added: number; updated: number; missing: number; syncedAt: string };

export type Overview = {
  repos: { new: number; published: number; total: number };
  messages: { unread: number; total: number };
  cv: { published: { id: string; label: string } | null; total: number };
  lastSync: SyncResult | null;
};

export type VisitStats = {
  /** Different visitors in each period, not page opens. */
  today: number;
  week: number;
  month: number;
  total: number;
  /** Every page open so far. */
  views: number;
  /** Latest visits first; one entry per browser per day. */
  recent: {
    id: string;
    views: number;
    country: string | null;
    device: string | null;
    source: string | null;
    ref: string | null;
    lastAt: string;
    returning: boolean;
  }[];
  /** The last 30 days, oldest first. */
  days: { day: string; visitors: number; views: number }[];
};

export type HeroPanel = { showPhoto: boolean; showGithubActivity: boolean };

/** Null means the original logo, public/ay.png. */
export type LogoMeta = { updatedAt: string } | null;

export type PortraitMeta = { alt: string; updatedAt: string } | null;

export type ContributionDay = { date: string; count: number };

export type GithubActivity = {
  source: "graphql" | "profile";
  days: ContributionDay[];
  total: number;
  activeDays: number;
  streak: number;
  longestStreak: number;
  languages: { name: string; share: number }[];
  recent: { title: string; htmlUrl: string; pushedAt: string | null; /** "3 days ago", worked out when the data is cached. */ pushedAgo: string }[];
  updatedAt: string;
};
