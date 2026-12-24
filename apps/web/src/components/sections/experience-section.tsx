import type { ExperienceItem } from "@/lib/types";
import { Container, SectionHeading, TechPill } from "@/components/ui/primitives";
import { TiltCard } from "@/components/ui/motion-wrappers";
import { cn } from "@/lib/utils";

/** Column spans that keep the asymmetric rhythm for any number of roles. */
function span(index: number, total: number) {
  if (total === 1) return "lg:col-span-12";
  const pair = Math.floor(index / 2);
  const last = index === total - 1 && total % 2 === 1;
  if (last) return "lg:col-span-12";
  const wideFirst = pair % 2 === 0;
  return (index % 2 === 0) === wideFirst ? "lg:col-span-7" : "lg:col-span-5";
}

export function ExperienceSection({ experience }: { experience: ExperienceItem[] }) {
  return (
    <section id="experience" aria-labelledby="experience-title" className="py-20 md:py-28">
      <Container>
        <SectionHeading id="experience-title" index="04" eyebrow="Professional Experience" title="Where I've shipped." />
        <ol className="grid gap-3 lg:grid-cols-12">
          {experience.map((job, i) => (
            <li key={job.id} className={cn("flex", span(i, experience.length))}>
              <TiltCard className="flex w-full flex-col overflow-hidden rounded-[16px] border border-line bg-card p-6 md:p-8">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <p className="font-mono text-xs text-text-3">
                    <time>{job.period}</time>
                  </p>
                  {job.current && (
                    <span className="inline-flex items-center gap-2 rounded-full border border-amber/25 bg-amber/[0.07] px-3 py-1 font-mono text-[0.68rem] text-amber">
                      <span className="size-1.5 rounded-full bg-amber" aria-hidden="true" />
                      Current
                    </span>
                  )}
                </div>
                <h3 className="mt-5 font-display text-2xl font-bold md:text-3xl">{job.organization}</h3>
                <p className="mt-1.5 font-semibold text-text">
                  {job.role}
                  {job.engagement && <span className="font-normal text-text-2"> — {job.engagement}</span>}
                </p>

                {job.highlights.length > 0 && (
                  <ul className="mt-6 space-y-3.5">
                    {job.highlights.map((h) => (
                      <li key={h} className="flex gap-3 text-[0.93rem] leading-relaxed text-text-2">
                        <span className="mt-[0.6rem] h-px w-3 shrink-0 bg-amber" aria-hidden="true" />
                        {h}
                      </li>
                    ))}
                  </ul>
                )}

                {job.stack.length > 0 && (
                  <ul className="mt-auto flex flex-wrap gap-2 pt-7" aria-label="Technologies">
                    {job.stack.map((s) => (
                      <li key={s}>
                        <TechPill>{s}</TechPill>
                      </li>
                    ))}
                  </ul>
                )}
              </TiltCard>
            </li>
          ))}
        </ol>
      </Container>
    </section>
  );
}
