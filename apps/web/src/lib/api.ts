import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { experience as staticExperience } from "@/data/experience";
import { summary as staticSummary } from "@/data/site";
import type { ExperienceItem, GithubActivity, GithubProject, HeroContent, HeroPanel, LogoMeta, PortraitMeta, PublishedCv, SummaryContent } from "./types";

export const PORTFOLIO_TAG = "portfolio";

const API_URL = process.env.API_URL ?? "http://localhost:3001";

const fallbackHero: HeroContent = {
  role: "Full-Stack Software Engineer",
  description:
    "Building reliable, maintainable web applications, business management systems, and cross-platform software that solve real-world business needs.",
  availability: "",
};

const fallbackSummary: SummaryContent = {
  heading: "Engineering solutions from idea to execution.",
  paragraphs: [...staticSummary.paragraphs],
  focusAreas: staticSummary.focusAreas.map((f) => ({ ...f })),
};

const fallbackHeroPanel: HeroPanel = { showPhoto: false, showGithubActivity: true };

const fallbackExperience: ExperienceItem[] = staticExperience.map((e) => ({ ...e, engagement: e.engagement ?? null }));

export type PortfolioData = {
  hero: HeroContent;
  summary: SummaryContent;
  experience: ExperienceItem[];
  githubProjects: GithubProject[];
  cv: PublishedCv;
  heroPanel: HeroPanel;
  portrait: PortraitMeta;
  logo: LogoMeta;
  /** Null when there is no snapshot yet or the API is down: the hero then shows only the stats. */
  activity: GithubActivity | null;
  /** False when the API could not be reached and static content is shown. */
  live: boolean;
};

/** What the API sends, before the relative dates are added. */
type RawActivity = Omit<GithubActivity, "recent"> & { recent: Omit<GithubActivity["recent"][number], "pushedAgo">[] };

function daysAgo(iso: string | null) {
  if (!iso) return "";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "a month ago" : `${months} months ago`;
}

async function get<T>(path: string): Promise<T> {
  const res = await fetch(`${API_URL}${path}`, { signal: AbortSignal.timeout(4000) });
  if (!res.ok) throw new Error(`${path}: HTTP ${res.status}`);
  return (await res.json()) as T;
}

/**
 * Everything the public page renders from the API. Cached and tagged so the API
 * can expire it after an admin change; each part falls back to the static data
 * files independently, so the site renders even when the API is down.
 */
export async function getPortfolioData(): Promise<PortfolioData> {
  "use cache";
  cacheTag(PORTFOLIO_TAG);

  const [content, projects, cv, activity] = await Promise.allSettled([
    get<{ hero: HeroContent; summary: SummaryContent; heroPanel: HeroPanel; portrait: PortraitMeta; logo?: LogoMeta; experience: ExperienceItem[] }>("/content"),
    get<GithubProject[]>("/projects/github"),
    get<{ cv: PublishedCv }>("/cv"),
    get<RawActivity | null>("/projects/github/activity"),
  ]);

  // Don't hold on to fallbacks: if the API was down (it starts after the site in dev), retry within
  // seconds. `expire` stays at 5 minutes because anything shorter would drop the page from the prerender.
  const complete = [content, projects, cv, activity].every((r) => r.status === "fulfilled");
  if (complete) cacheLife("minutes");
  else cacheLife({ stale: 30, revalidate: 2, expire: 300 });

  return {
    hero: content.status === "fulfilled" ? content.value.hero : fallbackHero,
    summary: content.status === "fulfilled" ? content.value.summary : fallbackSummary,
    experience: content.status === "fulfilled" ? content.value.experience : fallbackExperience,
    githubProjects: projects.status === "fulfilled" ? projects.value : [],
    cv: cv.status === "fulfilled" ? cv.value.cv : null,
    heroPanel: content.status === "fulfilled" ? content.value.heroPanel : fallbackHeroPanel,
    portrait: content.status === "fulfilled" ? content.value.portrait : null,
    logo: content.status === "fulfilled" ? (content.value.logo ?? null) : null,
    activity:
      activity.status === "fulfilled" && activity.value?.days.length
        ? { ...activity.value, recent: activity.value.recent.map((r) => ({ ...r, pushedAgo: daysAgo(r.pushedAt) })) }
        : null,
    live: content.status === "fulfilled",
  };
}
