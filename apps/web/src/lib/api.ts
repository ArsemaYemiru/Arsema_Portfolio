import "server-only";
import { cacheLife, cacheTag } from "next/cache";
import { experience as staticExperience } from "@/data/experience";
import { summary as staticSummary } from "@/data/site";
import type { ExperienceItem, GithubActivity, GithubProject, HeroContent, HeroPanel, PortraitMeta, PublishedCv, SummaryContent } from "./types";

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
  /** Null when there is no snapshot yet or the API is down: the hero then shows only the stats. */
  activity: GithubActivity | null;
  /** False when the API could not be reached and static content is shown. */
  live: boolean;
};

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
  cacheLife("minutes");

  const [content, projects, cv, activity] = await Promise.allSettled([
    get<{ hero: HeroContent; summary: SummaryContent; heroPanel: HeroPanel; portrait: PortraitMeta; experience: ExperienceItem[] }>("/content"),
    get<GithubProject[]>("/projects/github"),
    get<{ cv: PublishedCv }>("/cv"),
    get<GithubActivity | null>("/projects/github/activity"),
  ]);

  return {
    hero: content.status === "fulfilled" ? content.value.hero : fallbackHero,
    summary: content.status === "fulfilled" ? content.value.summary : fallbackSummary,
    experience: content.status === "fulfilled" ? content.value.experience : fallbackExperience,
    githubProjects: projects.status === "fulfilled" ? projects.value : [],
    cv: cv.status === "fulfilled" ? cv.value.cv : null,
    heroPanel: content.status === "fulfilled" ? content.value.heroPanel : fallbackHeroPanel,
    portrait: content.status === "fulfilled" ? content.value.portrait : null,
    activity: activity.status === "fulfilled" && activity.value?.days.length ? activity.value : null,
    live: content.status === "fulfilled",
  };
}
