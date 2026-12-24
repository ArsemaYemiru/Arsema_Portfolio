import type { ExperienceInput, Hero, HeroPanel, Summary } from './content.schemas.js';

/** What the hero's right-hand panel shows; see the dashboard's Site text page. */
export const defaultHeroPanel: HeroPanel = { showPhoto: false, showGithubActivity: true };

/** The site's original copy, seeded on first boot so nothing changes until edited. */
export const defaultHero: Hero = {
  role: 'Full-Stack Software Engineer',
  description:
    'Building reliable, maintainable web applications, business management systems, and cross-platform software that solve real-world business needs.',
  availability: '',
};

export const defaultSummary: Summary = {
  heading: 'Engineering solutions from idea to execution.',
  paragraphs: [
    'Full-Stack Software Engineer experienced in developing web applications, business management systems, and cross-platform software. Proficient in building end-to-end applications with Next.js, React, NestJS, PostgreSQL, and Prisma, with additional experience in React Native and Expo.',
    'Skilled in frontend development, API design, database architecture, and implementing complex business workflows. Focused on delivering reliable, maintainable software that addresses real-world business needs.',
  ],
  focusAreas: [
    { title: 'Full-stack web development', body: 'End-to-end applications with Next.js, React, NestJS, PostgreSQL, and Prisma.' },
    { title: 'Business management systems', body: 'Inventory, clinical, legal, and construction platforms built around real operations.' },
    { title: 'Cross-platform applications', body: 'React Native and Expo apps sharing code and schemas with web monorepos.' },
    { title: 'Frontend engineering', body: 'Responsive, component-based interfaces with TypeScript and Tailwind CSS.' },
    { title: 'API design', body: 'Modular REST APIs with JWT authentication and real-time Socket.IO channels.' },
    { title: 'Database architecture', body: 'Relational schema modelling in PostgreSQL with Prisma.' },
    { title: 'Complex business workflows', body: 'Quotations, triage, tenders, bookings: multi-step flows with roles and audit trails.' },
  ],
};

export const defaultExperience: ExperienceInput[] = [
  {
    organization: 'Wedding Planning Platform',
    role: 'Full-Stack Developer',
    engagement: 'Employment-Assigned Project',
    period: 'October 2026 – Present',
    current: true,
    visible: true,
    highlights: [
      'Developed a full-stack wedding-planning platform for Ethiopia using Next.js, NestJS, Prisma, and PostgreSQL.',
      'Built a cross-platform planner app using Expo and React Native, alongside web interfaces for couples and administrators.',
      'Implemented vendor management, wedding budgeting, booking workflows, payment tracking, real-time chat, and notifications.',
      'Developed administrative tools, authentication, reporting, audit logging, and supporting infrastructure using Turborepo, Docker, and shared validation schemas.',
    ],
    stack: ['Next.js', 'NestJS', 'Prisma', 'PostgreSQL', 'Expo', 'React Native', 'Socket.IO', 'Turborepo', 'Docker'],
  },
  {
    organization: 'MKS',
    role: 'Frontend Developer Intern',
    engagement: null,
    period: 'May 2025 – December 2025',
    current: false,
    visible: true,
    highlights: [
      'Developed frontend components for a banking knowledge center using React, Mantine UI, and Tailwind CSS.',
      'Built user interfaces designed to organize and present banking-related educational content.',
      'Focused on responsive layouts, reusable components, and consistent user interface design.',
    ],
    stack: ['React', 'Mantine UI', 'Tailwind CSS'],
  },
];
