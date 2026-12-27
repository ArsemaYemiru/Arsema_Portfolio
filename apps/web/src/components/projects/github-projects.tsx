import type { GithubProject } from "@/lib/types";
import { contact } from "@/data/site";
import { TiltCard } from "@/components/ui/motion-wrappers";
import { ArrowUpRightIcon, GithubIcon } from "@/components/ui/icons";
import { cn } from "@/lib/utils";
import { ProjectGallery } from "./project-gallery";

const languageColors: Record<string, string> = {
  TypeScript: "#3178c6",
  JavaScript: "#f1e05a",
  Python: "#3572A5",
  HTML: "#e34c26",
  CSS: "#563d7c",
  Dart: "#00B4AB",
  Java: "#b07219",
  Go: "#00ADD8",
  Rust: "#dea584",
  "Jupyter Notebook": "#DA5B0B",
  Shell: "#89e051",
  Dockerfile: "#384d54",
};

function updated(iso: string | null) {
  if (!iso) return null;
  return new Date(iso).toLocaleDateString("en-US", { month: "short", year: "numeric", timeZone: "UTC" });
}

/** Projects published from the admin dashboard: GitHub repositories and ones added by hand. Renders nothing until one is published. */
export function GithubProjects({ projects }: { projects: GithubProject[] }) {
  if (projects.length === 0) return null;
  const onlyGithub = projects.every((p) => p.source === "github");
  return (
    <div className="mt-16">
      <div className="mb-6 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="label-mono flex items-center gap-3 text-text-3">
            {onlyGithub && <GithubIcon className="size-4 text-text-2" />}
            {onlyGithub ? "Open source" : "More work"}
          </p>
          <h3 className="mt-3 font-display text-3xl font-bold tracking-tight md:text-4xl">{onlyGithub ? "More on GitHub" : "More Projects"}</h3>
        </div>
        <a
          href={contact.github}
          target="_blank"
          rel="noopener noreferrer"
          className="inline-flex items-center gap-1.5 text-sm font-semibold text-amber hover:underline"
        >
          View all repositories <ArrowUpRightIcon className="size-3.5" />
          <span className="sr-only">(opens in a new tab)</span>
        </a>
      </div>

      <ul className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {projects.map((p, i) => (
          <li key={p.id} className={cn("flex animate-fade-up", p.featured && i === 0 && "lg:col-span-2")} style={{ animationDelay: `${i * 50}ms` }}>
            <TiltCard className="flex w-full flex-col overflow-hidden rounded-[16px] border border-line bg-card">
              {/* repository header strip */}
              <div className="flex items-center gap-2 border-b border-line bg-recess px-4 py-2.5 font-mono text-[0.7rem] text-text-3">
                <span className="flex gap-1" aria-hidden="true">
                  <span className="size-2 rounded-full bg-white/10" />
                  <span className="size-2 rounded-full bg-white/10" />
                  <span className="size-2 rounded-full bg-white/10" />
                </span>
                <span className="truncate">
                  {p.source === "github" ? "ArsemaYemiru/" : "project/"}
                  <span className="text-text-2">{p.source === "github" ? p.name : p.title}</span>
                </span>
                {p.featured && <span className="ml-auto rounded-full bg-amber/10 px-2 py-0.5 text-[0.6rem] text-amber">Featured</span>}
              </div>
              {/* Optional: data cached before pictures existed, or an older API, has no `images`. */}
              {p.images?.length > 0 && <ProjectGallery title={p.title} images={p.images} />}
              <div className="flex flex-1 flex-col p-5">
                <h4 className="font-display text-lg font-bold">{p.title}</h4>
                {p.summary && <p className="mt-2 line-clamp-3 text-sm leading-relaxed text-text-2">{p.summary}</p>}
                {p.tags.length > 0 && (
                  <ul className="mt-4 flex flex-wrap gap-1.5" aria-label="Topics">
                    {p.tags.slice(0, 6).map((t) => (
                      <li key={t} className="rounded-full border border-sky/20 bg-sky/[0.06] px-2.5 py-0.5 text-[0.7rem] text-sky">
                        {t}
                      </li>
                    ))}
                  </ul>
                )}
                <div className="mt-auto flex flex-wrap items-center gap-x-4 gap-y-2 pt-5 text-xs text-text-3">
                  {p.language && (
                    <span className="inline-flex items-center gap-1.5">
                      <span className="size-2.5 rounded-full" style={{ background: languageColors[p.language] ?? "#8b8b93" }} aria-hidden="true" />
                      {p.language}
                    </span>
                  )}
                  {p.stars > 0 && <span aria-label={`${p.stars} stars`}>★ {p.stars}</span>}
                  {updated(p.pushedAt) && <span>Updated {updated(p.pushedAt)}</span>}
                </div>
                {(p.htmlUrl || p.homepage) && (
                  <div className="mt-4 flex gap-4 border-t border-line pt-4 text-sm font-semibold">
                    {p.htmlUrl && (
                      <a href={p.htmlUrl} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-text hover:text-amber">
                        <GithubIcon className="size-4" /> Code
                        <span className="sr-only">for {p.title} (opens in a new tab)</span>
                      </a>
                    )}
                    {p.homepage && (
                      <a href={p.homepage} target="_blank" rel="noopener noreferrer" className="inline-flex items-center gap-1.5 text-amber hover:underline">
                        Live <ArrowUpRightIcon className="size-3.5" />
                        <span className="sr-only">site for {p.title} (opens in a new tab)</span>
                      </a>
                    )}
                  </div>
                )}
              </div>
            </TiltCard>
          </li>
        ))}
      </ul>
    </div>
  );
}
