export type SkillTab = "all" | "frontend" | "backend" | "mobile" | "data";

export const skillTabs: { id: SkillTab; label: string }[] = [
  { id: "all", label: "All Domains" },
  { id: "frontend", label: "Frontend" },
  { id: "backend", label: "Backend" },
  { id: "mobile", label: "Mobile" },
  { id: "data", label: "Databases & Tools" },
];

export type SkillDomain = {
  id: string;
  index: string;
  title: string;
  description: string;
  skills: string[];
  /** Tabs (besides "All Domains") in which this domain appears. */
  tabs: Exclude<SkillTab, "all">[];
};

export const skillDomains: SkillDomain[] = [
  {
    id: "frontend",
    index: "D1",
    title: "Frontend",
    description:
      "Responsive, accessible component architectures with React, Next.js, and TypeScript, styled with Tailwind CSS, Mantine UI, and Radix UI.",
    skills: ["React.js", "Next.js", "TypeScript", "JavaScript", "HTML5", "CSS3", "Tailwind CSS", "Mantine UI", "Radix UI"],
    tabs: ["frontend"],
  },
  {
    id: "backend",
    index: "D2",
    title: "Backend",
    description:
      "Modular REST APIs, role-based JWT authentication, and real-time Socket.IO messaging with NestJS and Hono.",
    skills: ["NestJS", "Hono", "REST APIs", "JWT Authentication", "Socket.IO"],
    tabs: ["backend"],
  },
  {
    id: "mobile",
    index: "D3",
    title: "Mobile",
    description: "Cross-platform planner apps built alongside shared web monorepos with React Native and Expo.",
    skills: ["React Native", "Expo"],
    tabs: ["mobile"],
  },
  {
    id: "databases",
    index: "D4",
    title: "Databases",
    description: "Relational schema modelling and type-safe data access for business-critical records.",
    skills: ["PostgreSQL", "Prisma"],
    tabs: ["data"],
  },
  {
    id: "tools",
    index: "D5",
    title: "Tools & Infrastructure",
    description: "Monorepo orchestration, version control, and containerised environments.",
    skills: ["Git", "GitHub", "pnpm", "Turborepo", "Docker"],
    tabs: ["data"],
  },
  {
    id: "testing",
    index: "D6",
    title: "Testing & Documentation",
    description: "Automated end-to-end testing and self-documenting API contracts.",
    skills: ["Playwright", "Swagger/OpenAPI"],
    tabs: ["data", "backend"],
  },
  {
    id: "practices",
    index: "D7",
    title: "Development Practices",
    description: "Habits that keep interfaces consistent and integrations dependable.",
    skills: ["Responsive Design", "API Integration", "Form Validation", "Component-Based Architecture"],
    tabs: ["frontend", "backend"],
  },
];

export function domainsForTab(tab: SkillTab): SkillDomain[] {
  return tab === "all" ? skillDomains : skillDomains.filter((d) => d.tabs.includes(tab));
}
