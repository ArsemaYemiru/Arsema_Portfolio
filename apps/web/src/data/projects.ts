export type ProjectCategory = "commerce" | "construction" | "clinical";

export type ProjectId = "kayon" | "inventory" | "construction" | "hospital" | "legal";

export type Project = {
  id: ProjectId;
  number: string;
  title: string;
  shortTitle: string;
  category: ProjectCategory;
  categoryLabel: string;
  tagline: string;
  period: string;
  role: string;
  description: string;
  technologies: string[];
  workflows: string[];
  link?: { href: string; label: string };
};

export const projectCategories: { id: "all" | ProjectCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "commerce", label: "Commerce & Ops" },
  { id: "construction", label: "Construction & AI" },
  { id: "clinical", label: "Clinical & Legal" },
];

export const projects: Project[] = [
  {
    id: "kayon",
    number: "01",
    title: "Kayon Trading Website",
    shortTitle: "Kayon Trading",
    category: "commerce",
    categoryLabel: "Corporate & Admin CMS",
    tagline: "Live production",
    period: "August 2026 – October 2026",
    role: "Full-Stack Developer",
    description:
      "Corporate website and product catalog with an administrative dashboard for managing product categories, details, company news, completed projects, and quotation request workflows.",
    technologies: ["Next.js", "NestJS", "Prisma", "PostgreSQL"],
    workflows: [
      "Develop a corporate website and product catalog using Next.js, NestJS, Prisma, and PostgreSQL.",
      "Build an administrative dashboard for managing product categories, product details, images, company news, and completed projects.",
      "Implement quotation requests, customer communication, contact forms, and notification workflows.",
      "Integrate frontend interfaces with backend APIs and develop responsive layouts for customers and administrators.",
    ],
    link: { href: "https://kayontrading.com", label: "kayontrading.com" },
  },
  {
    id: "inventory",
    number: "02",
    title: "Inventory Management System",
    shortTitle: "Inventory",
    category: "commerce",
    categoryLabel: "Stock & Ledger Sync",
    tagline: "Operations platform",
    period: "August 2026 – Present",
    role: "Full-Stack Developer",
    description:
      "Unified inventory, sales, and accounting operations platform with stock tracking, supplier management, and financial reporting.",
    technologies: ["Next.js", "NestJS", "Prisma", "PostgreSQL"],
    workflows: [
      "Develop a full-stack inventory management system integrating inventory, sales, and accounting operations.",
      "Implement sales workflows, customer and supplier management, and stock tracking for product movement.",
      "Build financial and inventory interfaces backed by REST APIs for transaction recording and business reporting.",
    ],
  },
  {
    id: "construction",
    number: "03",
    title: "Project Management System",
    shortTitle: "Construction PMS",
    category: "construction",
    categoryLabel: "AI Tender & Site Logs",
    tagline: "Construction operations",
    period: "June 2026 – July 2026",
    role: "Full-Stack Developer",
    description:
      "Construction operations platform for contracts, budgeting, site execution, photo-based inspections, and AI-assisted tender processing.",
    technologies: ["Next.js", "NestJS", "Prisma", "AI-assisted tender processing"],
    workflows: [
      "Manage projects, contracts, and client accounts with budgeting, procurement, and profitability reporting.",
      "Site execution workflows for task assignments, daily logs, quality inspections, and photo-based evidence.",
      "Role-based access, document management, notifications, audit logs, and AI-assisted tender document processing.",
    ],
  },
  {
    id: "hospital",
    number: "04",
    title: "Hospital Management System",
    shortTitle: "Hospital",
    category: "clinical",
    categoryLabel: "Triage → Consult → Lab",
    tagline: "Clinical platform",
    period: "March 2026 – May 2026",
    role: "Full-Stack Developer",
    description:
      "Multi-department clinical platform coordinating patient registration, triage, doctor consultations, and lab results with role-based access.",
    technologies: ["Next.js", "NestJS", "Prisma", "Role-Based Access Control"],
    workflows: [
      "Role-based access control for administrators, doctors, triage nurses, and laboratory staff.",
      "Workflows for patient registration, triage assessments, consultations, lab requests, and test results.",
      "Coordinated frontend and backend APIs across hospital departments.",
    ],
  },
  {
    id: "legal",
    number: "05",
    title: "Legal Case Management System",
    shortTitle: "Legal Case",
    category: "clinical",
    categoryLabel: "Case Docket & Records",
    tagline: "Legal office system",
    period: "February 2026 – March 2026",
    role: "Full-Stack Developer",
    description:
      "Responsive legal office system for managing legal cases, client information, case assignments, and organized case records.",
    technologies: ["Next.js", "NestJS", "PostgreSQL"],
    workflows: [
      "Developed interfaces for managing legal cases, client information, case assignments, and case-related records.",
      "Integrated frontend components with backend APIs to support case tracking and legal office workflows.",
      "Focused on consistent UI design, usability, and organized access to case information.",
    ],
  },
];

export function countByCategory(category: "all" | ProjectCategory): number {
  return category === "all" ? projects.length : projects.filter((p) => p.category === category).length;
}
