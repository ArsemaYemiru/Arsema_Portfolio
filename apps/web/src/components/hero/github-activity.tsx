import type { GithubActivity as Activity } from "@/lib/types";
import { contact } from "@/data/site";
import { CountUp } from "@/components/ui/count-up";
import { ArrowUpRightIcon, GithubIcon } from "@/components/ui/icons";
import { Container } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { ContributionGrid } from "./contribution-grid";

const languageColors: Record<string, string> = {
  TypeScript: "#FFC880",
  JavaScript: "#F5A623",
  Python: "#7BD0FF",
  HTML: "#38BDF8",
  CSS: "#A1A1AA",
  Other: "#52525B",
};
const fallbackColors = ["#FFC880", "#7BD0FF", "#F5A623", "#38BDF8", "#A1A1AA"];
const colorOf = (name: string, i: number) => languageColors[name] ?? fallbackColors[i % fallbackColors.length];

const username = contact.github.replace(/\/$/, "").split("/").pop() ?? "";

function ago(iso: string | null) {
  if (!iso) return "";
  const days = Math.floor((Date.now() - new Date(iso).getTime()) / 86_400_000);
  if (days <= 0) return "today";
  if (days === 1) return "yesterday";
  if (days < 30) return `${days} days ago`;
  const months = Math.floor(days / 30);
  return months === 1 ? "a month ago" : `${months} months ago`;
}

function Stat({ value, label }: { value: number; label: string }) {
  return (
    <div className="flex flex-col-reverse rounded-[12px] border border-line bg-card/60 px-3 py-3">
      <dt className="label-mono mt-1 text-[0.58rem] text-text-3">{label}</dt>
      <dd className="font-mono text-xl font-bold text-text">
        <CountUp value={String(value)} />
      </dd>
    </div>
  );
}

function LanguageBar({ languages }: { languages: Activity["languages"] }) {
  if (!languages.length) return null;
  return (
    <div>
      <div className="flex h-2 overflow-hidden rounded-full bg-white/[0.05]" role="img" aria-label={`Languages: ${languages.map((l) => `${l.name} ${Math.round(l.share * 100)}%`).join(", ")}`}>
        {languages.map((l, i) => (
          <span key={l.name} style={{ width: `${l.share * 100}%`, background: colorOf(l.name, i) }} />
        ))}
      </div>
      <ul className="mt-2.5 flex flex-wrap gap-x-4 gap-y-1 text-xs text-text-2" aria-hidden="true">
        {languages.map((l, i) => (
          <li key={l.name} className="inline-flex items-center gap-1.5">
            <span className="size-2 rounded-full" style={{ background: colorOf(l.name, i) }} />
            {l.name} <span className="font-mono text-text-3">{Math.round(l.share * 100)}%</span>
          </li>
        ))}
      </ul>
    </div>
  );
}

function Header({ activity }: { activity: Activity }) {
  return (
    <div className="flex items-start justify-between gap-4">
      <div>
        <p className="label-mono flex items-center gap-2 text-text-3">
          <GithubIcon className="size-3.5 text-text-2" />
          GitHub — @{username}
        </p>
        <p className="mt-3 font-display text-4xl leading-none font-bold sm:text-5xl">
          <CountUp value={String(activity.total)} />
        </p>
        <p className="mt-1.5 text-sm text-text-2">contributions in the last year</p>
      </div>
      <span className="inline-flex shrink-0 items-center gap-1.5 rounded-full border border-emerald-400/25 bg-emerald-400/[0.06] px-2.5 py-1 font-mono text-[0.6rem] tracking-wide text-emerald-300 uppercase">
        <span className="size-1.5 rounded-full bg-emerald-400" aria-hidden="true" />
        Live data
      </span>
    </div>
  );
}

/** The hero's right-hand card: half a year of contributions, streaks, languages and recent work. */
export function GithubActivityCard({ activity }: { activity: Activity }) {
  return (
    <div className="relative flex w-full flex-col gap-6 overflow-hidden rounded-[16px] border border-line bg-recess p-5 sm:p-6 lg:min-h-[520px] lg:flex-1">
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(60%_45%_at_80%_0%,rgb(255_200_128/0.07),transparent_70%)]" aria-hidden="true" />
      <span className="pointer-events-none absolute top-3 right-3 size-3 border-t border-r border-amber/50" aria-hidden="true" />
      <span className="pointer-events-none absolute bottom-3 left-3 size-3 border-b border-l border-amber/50" aria-hidden="true" />

      <div className="relative">
        <Header activity={activity} />
      </div>
      <ContributionGrid days={activity.days} weeks={26} className="relative" />

      <dl className="relative grid grid-cols-3 gap-2">
        <Stat value={activity.activeDays} label="Active days" />
        <Stat value={activity.streak} label="Day streak" />
        <Stat value={activity.longestStreak} label="Best streak" />
      </dl>

      <div className="relative">
        <LanguageBar languages={activity.languages} />
      </div>

      <div className="relative mt-auto flex items-end justify-between gap-4 border-t border-line pt-4">
        {activity.recent.length > 0 ? (
          <div className="min-w-0">
            <p className="label-mono text-[0.58rem] text-text-3">Recently pushed</p>
            <ul className="mt-2 grid gap-1">
              {activity.recent.map((r) => (
                <li key={r.htmlUrl} className="flex min-w-0 items-baseline gap-2 text-sm">
                  <a href={r.htmlUrl} target="_blank" rel="noopener noreferrer" className="truncate font-medium text-text hover:text-amber">
                    {r.title}
                    <span className="sr-only"> on GitHub (opens in a new tab)</span>
                  </a>
                  <span className="shrink-0 font-mono text-[0.65rem] text-text-3">{ago(r.pushedAt)}</span>
                </li>
              ))}
            </ul>
          </div>
        ) : (
          <a href={contact.github} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-sm font-semibold whitespace-nowrap text-amber hover:underline">
            View profile on GitHub <ArrowUpRightIcon className="size-3.5" />
            <span className="sr-only">(opens in a new tab)</span>
          </a>
        )}
        <span className="label-mono shrink-0 text-[0.58rem] text-text-3" aria-hidden="true">
          9.03°N 38.74°E
        </span>
      </div>
    </div>
  );
}

/** The same data as a wide band, shown above the projects when the hero shows the photo instead. */
export function GithubActivityBand({ activity }: { activity: Activity }) {
  return (
    <section aria-label="GitHub activity" className="pt-6 md:pt-10">
      <Container>
        <div className="relative overflow-hidden rounded-[16px] border border-line bg-recess p-5 sm:p-7">
          <div className={cn("grid gap-8 lg:grid-cols-[minmax(0,320px)_minmax(0,1fr)] lg:items-center")}>
            <div className="grid gap-5">
              <Header activity={activity} />
              <dl className="grid grid-cols-3 gap-2">
                <Stat value={activity.activeDays} label="Active days" />
                <Stat value={activity.streak} label="Day streak" />
                <Stat value={activity.longestStreak} label="Best streak" />
              </dl>
              <LanguageBar languages={activity.languages} />
            </div>
            <div className="min-w-0 overflow-x-auto [scrollbar-width:none]">
              {/* Full year on wide screens; the grid scrolls sideways rather than shrinking on phones. */}
              <ContributionGrid days={activity.days} weeks={53} className="min-w-[640px]" />
            </div>
          </div>
        </div>
      </Container>
    </section>
  );
}
