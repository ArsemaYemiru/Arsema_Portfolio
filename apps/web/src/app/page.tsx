import type { Metadata } from "next";
import { SiteHeader } from "@/components/layout/site-header";
import { SiteFooter } from "@/components/layout/site-footer";
import { Hero, type HeroAside } from "@/components/hero/hero";
import { GithubActivityBand } from "@/components/hero/github-activity";
import { SummarySection } from "@/components/sections/summary-section";
import { SkillsSection } from "@/components/sections/skills-section";
import { ProjectsSection } from "@/components/projects/projects-section";
// import { ExperienceSection } from "@/components/sections/experience-section";
import { EducationSection } from "@/components/sections/education-section";
import { ContactSection } from "@/components/sections/contact-section";
import { Marquee } from "@/components/ui/marquee";
import { CursorGlow } from "@/components/ui/cursor-glow";
import { VisitCounter } from "@/components/visit-counter";
import { StructuredData } from "@/components/seo/structured-data";
import { getPortfolioData } from "@/lib/api";

const marqueeItems = ["Next.js", "NestJS", "PostgreSQL", "Prisma", "React Native", "Expo", "TypeScript", "Turborepo", "Docker", "Tailwind CSS", "Socket.IO", "Playwright"];

// Set here rather than in the layout, which the admin pages share.
export const metadata: Metadata = { alternates: { canonical: "/" } };

export default async function Home() {
  const data = await getPortfolioData();

  // Photo wins the hero when it's on; GitHub activity then moves above the projects.
  const photo = data.heroPanel.showPhoto && data.portrait ? data.portrait : null;
  const activity = data.heroPanel.showGithubActivity ? data.activity : null;
  const aside: HeroAside = photo
    ? { kind: "photo", portrait: photo }
    : activity
      ? { kind: "activity", activity }
      : { kind: "none" };
  return (
    <>
      <StructuredData data={data} />
      <VisitCounter />
      <a
        href="#main"
        className="sr-only z-[80] rounded-full bg-amber px-4 py-2 font-semibold text-on-amber focus:not-sr-only focus:fixed focus:top-3 focus:left-3"
      >
        Skip to content
      </a>
      <CursorGlow />
      <SiteHeader logo={data.logo} />
      <main id="main">
        <Hero hero={data.hero} cv={data.cv} aside={aside} />
        <Marquee items={marqueeItems} />
        <SummarySection summary={data.summary} />
        <SkillsSection />
        {photo && activity && <GithubActivityBand activity={activity} />}
        <ProjectsSection githubProjects={data.githubProjects} />
        {/* Hidden for now. To bring it back: uncomment this, its import, and its link in data/site.ts,
            then renumber Education to 05 and Contact to 06. */}
        {/* <ExperienceSection experience={data.experience} /> */}
        <EducationSection />
        <ContactSection cv={data.cv} />
      </main>
      <SiteFooter />
    </>
  );
}
