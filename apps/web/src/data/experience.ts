export type Experience = {
  id: string;
  organization: string;
  role: string;
  engagement?: string;
  period: string;
  current: boolean;
  highlights: string[];
  stack: string[];
};

export const experience: Experience[] = [
  {
    id: "wedding",
    organization: "Wedding Planning Platform",
    role: "Full-Stack Developer",
    engagement: "Employment-Assigned Project",
    period: "October 2026 – Present",
    current: true,
    highlights: [
      "Developed a full-stack wedding-planning platform for Ethiopia using Next.js, NestJS, Prisma, and PostgreSQL.",
      "Built a cross-platform planner app using Expo and React Native, alongside web interfaces for couples and administrators.",
      "Implemented vendor management, wedding budgeting, booking workflows, payment tracking, real-time chat, and notifications.",
      "Developed administrative tools, authentication, reporting, audit logging, and supporting infrastructure using Turborepo, Docker, and shared validation schemas.",
    ],
    stack: ["Next.js", "NestJS", "Prisma", "PostgreSQL", "Expo", "React Native", "Socket.IO", "Turborepo", "Docker"],
  },
  {
    id: "mks",
    organization: "MKS",
    role: "Frontend Developer Intern",
    period: "May 2025 – December 2025",
    current: false,
    highlights: [
      "Developed frontend components for a banking knowledge center using React, Mantine UI, and Tailwind CSS.",
      "Built user interfaces designed to organize and present banking-related educational content.",
      "Focused on responsive layouts, reusable components, and consistent user interface design.",
    ],
    stack: ["React", "Mantine UI", "Tailwind CSS"],
  },
];
