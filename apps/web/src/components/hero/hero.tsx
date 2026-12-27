import { contact, heroStats } from "@/data/site";
import { CopyButton } from "@/components/ui/copy-button";
import { buttonStyles } from "@/components/ui/button-styles";
import { ArrowDownIcon, PinIcon } from "@/components/ui/icons";
import { CountUp } from "@/components/ui/count-up";
import { Magnetic } from "@/components/ui/motion-wrappers";
import { CvActions } from "@/components/sections/cv-actions";
import type { GithubActivity, HeroContent, PortraitMeta, PublishedCv } from "@/lib/types";
import { cn } from "@/lib/utils";
import { TechCycler } from "./tech-cycler";
import { GithubActivityCard } from "./github-activity";
import { PortraitCard } from "./portrait";

/** What the right-hand column shows, decided in page.tsx from the admin's hero-panel setting. */
export type HeroAside =
  | { kind: "photo"; portrait: NonNullable<PortraitMeta>; currentRole: { role: string; organization: string } | null }
  | { kind: "activity"; activity: GithubActivity }
  | { kind: "none" };

export function Hero({ hero, cv, aside }: { hero: HeroContent; cv: PublishedCv; aside: HeroAside }) {
  return (
    <section id="top" aria-labelledby="hero-title" className="relative overflow-hidden">
      <div className="bg-grid pointer-events-none absolute inset-0 [mask-image:radial-gradient(ellipse_70%_60%_at_70%_40%,black,transparent)]" aria-hidden="true" />
      <div className="relative mx-auto grid w-full max-w-[1240px] gap-10 px-5 pt-10 pb-20 sm:px-8 md:pt-16 lg:grid-cols-[minmax(0,1.12fr)_minmax(0,0.88fr)] lg:gap-6 lg:px-10 lg:pt-20 lg:pb-28">
        {/* LEFT */}
        <div className="flex flex-col justify-center">
          <div className="flex flex-wrap items-center gap-3">
            <span className="inline-flex h-9 items-center gap-2 rounded-full border border-line-strong bg-card px-3.5 text-[0.78rem] font-medium text-text-2">
              <PinIcon className="size-4 text-amber" />
              {contact.location}
            </span>
            <TechCycler />
            {hero.availability && (
              <span className="inline-flex h-9 items-center gap-2 rounded-full border border-amber/25 bg-amber/[0.06] px-3.5 text-[0.78rem] font-medium text-amber">
                <span className="relative flex size-2" aria-hidden="true">
                  <span className="absolute inline-flex size-full animate-ping rounded-full bg-amber/60 motion-reduce:hidden" />
                  <span className="relative inline-flex size-2 rounded-full bg-amber" />
                </span>
                {hero.availability}
              </span>
            )}
          </div>

          <h1 id="hero-title" className="mt-8 font-display text-[min(12vw,5.6rem)] leading-[0.86] font-extrabold tracking-[-0.035em] lg:text-[min(5.5vw,5.4rem)]">
            <span className="block">ARSEMA</span>{" "}
            <span className="block text-transparent [-webkit-text-stroke:1.5px_var(--color-amber)] sm:pl-[0.6em]">
              YEMIRU
            </span>
          </h1>

          <p className="mt-7 flex items-center gap-3 font-display text-xl font-semibold text-text sm:text-2xl">
            <span className="h-px w-10 bg-amber" aria-hidden="true" />
            {hero.role}
          </p>
          <p className="mt-4 max-w-[34rem] text-[1.02rem] leading-relaxed text-text-2">{hero.description}</p>

          <div className="mt-9 flex flex-wrap gap-3">
            <Magnetic>
              <a href="#projects" className={cn(buttonStyles.base, buttonStyles.primary)}>
                Explore Projects
                <ArrowDownIcon className="size-4 transition-transform group-hover:translate-y-0.5" />
              </a>
            </Magnetic>
            <CopyButton value={contact.email} subject="Email" label="Copy Email" icon="mail" />
            <CopyButton value={contact.phoneDisplay} subject="Phone number" label="Copy Phone Number" icon="phone" />
          </div>
          <CvActions cv={cv} className="mt-3" />
        </div>

        {/* RIGHT */}
        <div className="flex flex-col">
          {aside.kind === "photo" && <PortraitCard portrait={aside.portrait} currentRole={aside.currentRole} />}
          {aside.kind === "activity" && <GithubActivityCard activity={aside.activity} />}

          <dl className={cn("grid grid-cols-3 gap-3", aside.kind === "none" ? "lg:my-auto lg:grid-cols-1" : "mt-3")}>
            {heroStats.map((s) => (
              <div key={s.label} className={cn("flex flex-col-reverse rounded-[12px] border border-line bg-card px-4 py-4", aside.kind === "none" && "lg:px-6 lg:py-6")}>
                <dt className="label-mono mt-1 text-[0.62rem] text-text-3">{s.label}</dt>
                <dd className="font-mono text-2xl font-bold text-amber sm:text-3xl">
                  <CountUp value={s.value} />
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </div>
    </section>
  );
}
