import type { GithubProject } from "@/lib/types";
import { Container, SectionHeading } from "@/components/ui/primitives";
import { ProjectsShowcase } from "./projects-showcase";
import { GithubProjects } from "./github-projects";

/** Projects added in the dashboard get the showcase; GitHub repositories follow as cards. */
export function ProjectsSection({ githubProjects }: { githubProjects: GithubProject[] }) {
  return (
    <section id="projects" aria-labelledby="projects-title" className="py-20 md:py-28">
      <Container>
        <SectionHeading
          id="projects-title"
          index="03"
          eyebrow="Interactive Showcase"
          title="Selected Projects"
          subtitle="Production-oriented applications and business systems. Pick a project to see its interface."
        />
        <ProjectsShowcase projects={githubProjects.filter((p) => p.source === "manual")} />
        <GithubProjects projects={githubProjects.filter((p) => p.source === "github")} />
      </Container>
    </section>
  );
}
