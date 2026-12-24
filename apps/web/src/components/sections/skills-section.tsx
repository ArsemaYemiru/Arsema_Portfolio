import { Container, SectionHeading } from "@/components/ui/primitives";
import { SkillsExplorer } from "./skills-explorer";

export function SkillsSection() {
  return (
    <section id="skills" aria-labelledby="skills-title" className="border-y border-line bg-recess py-20 md:py-28">
      <Container>
        <SectionHeading
          id="skills-title"
          index="02"
          eyebrow="Technical Skills"
          title="Seven domains, one coherent stack."
          subtitle="Filter by domain to inspect the technologies used across web, API, mobile, and infrastructure work. Arrow keys move between tabs."
        />
        <SkillsExplorer />
      </Container>
    </section>
  );
}
