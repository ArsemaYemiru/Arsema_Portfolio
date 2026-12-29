export const contact = {
  name: "Arsema Yemiru",
  role: "Full-Stack Software Engineer",
  email: "arsemayemiru610@gmail.com",
  phoneDisplay: "(+251) 978327335",
  phoneRaw: "+251978327335",
  location: "Addis Ababa, Ethiopia",
  github: "https://github.com/ArsemaYemiru",
} as const;

export type NavItem = { id: string; label: string };

export const navItems: NavItem[] = [
  { id: "about", label: "About" },
  { id: "skills", label: "Skills" },
  { id: "projects", label: "Projects" },
  // { id: "experience", label: "Experience" },
  { id: "education", label: "Education" },
  { id: "contact", label: "Contact" },
];

export const heroStack: string[] = [
  "Next.js + NestJS + PostgreSQL",
  "React Native + Expo + Turborepo",
  "React + TypeScript + Tailwind CSS",
  "Prisma + PostgreSQL + Docker",
];

export const heroStats = [
  { value: "5+", label: "Systems Built" },
  { value: "7", label: "Tech Domains" },
  { value: "2", label: "Active Roles" },
] as const;

/** Source of truth: the professional summary from the original portfolio. */
export const summary = {
  paragraphs: [
    "Full-Stack Software Engineer experienced in developing web applications, business management systems, and cross-platform software. Proficient in building end-to-end applications with Next.js, React, NestJS, PostgreSQL, and Prisma, with additional experience in React Native and Expo.",
    "Skilled in frontend development, API design, database architecture, and implementing complex business workflows. Focused on delivering reliable, maintainable software that addresses real-world business needs.",
  ],
  focusAreas: [
    {
      title: "Full-stack web development",
      body: "End-to-end applications with Next.js, React, NestJS, PostgreSQL, and Prisma.",
    },
    {
      title: "Business management systems",
      body: "Inventory, clinical, legal, and construction platforms built around real operations.",
    },
    {
      title: "Cross-platform applications",
      body: "React Native and Expo apps sharing code and schemas with web monorepos.",
    },
    {
      title: "Frontend engineering",
      body: "Responsive, component-based interfaces with TypeScript and Tailwind CSS.",
    },
    {
      title: "API design",
      body: "Modular REST APIs with JWT authentication and real-time Socket.IO channels.",
    },
    {
      title: "Database architecture",
      body: "Relational schema modelling in PostgreSQL with Prisma.",
    },
    {
      title: "Complex business workflows",
      body: "Quotations, triage, tenders, bookings: multi-step flows with roles and audit trails.",
    },
  ],
} as const;
