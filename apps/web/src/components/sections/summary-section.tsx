import type { SummaryContent } from "@/lib/types";
import { Container, SectionHeading } from "@/components/ui/primitives";
import { cn } from "@/lib/utils";
import { ArchitectureDiagram } from "./architecture-diagram";

export function SummarySection({ summary }: { summary: SummaryContent }) {
  const [lead, ...rest] = summary.focusAreas;
  const [first, ...more] = summary.paragraphs;
  return (
    <section id="about" aria-labelledby="about-title" className="py-20 md:py-28">
      <Container>
        <SectionHeading id="about-title" index="01" eyebrow="Professional Summary" title={summary.heading} />

        <div className="grid gap-3 md:grid-cols-6 lg:grid-cols-12">
          <article className="rounded-[16px] border border-line bg-card p-6 md:col-span-6 md:p-8 lg:col-span-7">
            <p className="font-display text-xl leading-snug font-semibold text-text md:text-[1.6rem]">{first}</p>
            {more.map((p) => (
              <p key={p} className="mt-5 max-w-2xl leading-relaxed text-text-2">
                {p}
              </p>
            ))}
          </article>

          <figure className="relative flex flex-col rounded-[16px] border border-line bg-recess p-5 md:col-span-6 lg:col-span-5 lg:row-span-2">
            <figcaption className="label-mono mb-3 flex items-center justify-between text-text-3">
              <span>System map</span>
              <span className="text-sky">End-to-end</span>
            </figcaption>
            <div className="flex flex-1 items-center">
              <ArchitectureDiagram />
            </div>
          </figure>

          <article className="lift relative overflow-hidden rounded-[16px] border border-amber/20 bg-[#1d1a15] p-6 md:col-span-6 md:p-7 lg:col-span-7">
            <span className="font-mono text-xs text-amber">01</span>
            <h3 className="mt-3 font-display text-2xl font-bold">{lead.title}</h3>
            <p className="mt-2 max-w-md text-text-2">{lead.body}</p>
            <span className="pointer-events-none absolute -right-6 -bottom-10 font-display text-[9rem] leading-none font-extrabold text-amber/[0.05]" aria-hidden="true">
              FS
            </span>
          </article>

          {rest.map((area, i) => (
            <article
              key={area.title}
              className={cn(
                "lift rounded-[16px] border border-line bg-card p-6 md:col-span-3 lg:col-span-4",
                i === 3 && "bg-raised",
              )}
            >
              <span className="font-mono text-xs text-text-3">0{i + 2}</span>
              <h3 className="mt-3 font-display text-lg font-bold">{area.title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-text-2">{area.body}</p>
            </article>
          ))}
        </div>
      </Container>
    </section>
  );
}
