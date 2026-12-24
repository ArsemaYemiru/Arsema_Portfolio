import { education, languages } from "@/data/education";
import { Container, SectionHeading } from "@/components/ui/primitives";
import { PinIcon } from "@/components/ui/icons";

export function EducationSection() {
  return (
    <section id="education" aria-labelledby="education-title" className="border-t border-line bg-recess py-20 md:py-28">
      <Container>
        <SectionHeading id="education-title" index="05" eyebrow="Education & Languages" title="Foundations." />
        <div className="grid gap-3 md:grid-cols-5">
          <article className="lift relative overflow-hidden rounded-[16px] border border-line bg-card p-6 md:col-span-3 md:p-8">
            <p className="font-mono text-xs text-amber">
              <time>{education.period}</time>
            </p>
            <h3 className="mt-5 font-display text-3xl font-bold md:text-4xl">{education.institution}</h3>
            <p className="mt-2 text-lg text-text">{education.degree}</p>
            <p className="mt-6 inline-flex items-center gap-2 text-sm text-text-2">
              <PinIcon className="size-4 text-text-3" />
              {education.location}
            </p>
            <span className="pointer-events-none absolute -right-3 -bottom-8 font-display text-[8rem] leading-none font-extrabold text-white/[0.025]" aria-hidden="true">
              BSc
            </span>
          </article>

          <article className="lift rounded-[16px] border border-line bg-card p-6 md:col-span-2 md:p-8">
            <h3 className="label-mono text-text-3">Languages</h3>
            <ul className="mt-6 space-y-6">
              {languages.map((l) => (
                <li key={l.name}>
                  <div className="flex items-baseline justify-between">
                    <span className="font-display text-xl font-bold">{l.name}</span>
                    <span className="font-mono text-xs text-sky">{l.level}</span>
                  </div>
                  <div className="mt-3 h-1 overflow-hidden rounded-full bg-raised" aria-hidden="true">
                    <div className="h-full origin-left rounded-full bg-gradient-to-r from-sky-deep to-sky" style={{ width: `${l.proficiency * 100}%` }} />
                  </div>
                </li>
              ))}
            </ul>
          </article>
        </div>
      </Container>
    </section>
  );
}
