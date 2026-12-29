import { z } from 'zod';

export const listReposSchema = z.object({
  status: z.enum(['new', 'DRAFT', 'PUBLISHED', 'HIDDEN', 'all']).default('all'),
});

const nullableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === '' ? null : v))
    .nullable();

// http(s) only: these become links on the public site.
const optionalUrl = z.union([z.literal('').transform(() => null), z.url({ protocol: /^https?$/ }).max(500), z.null()]);

const display = {
  status: z.enum(['DRAFT', 'PUBLISHED', 'HIDDEN']),
  summary: nullableText(600),
  tags: z.array(z.string().trim().min(1).max(40)).max(12),
  featured: z.boolean(),
  sortOrder: z.number().int().min(-1000).max(1000),
};

/** Showcase details; only projects added by hand have them. */
const showcase = {
  period: nullableText(60),
  role: nullableText(80),
  category: nullableText(40),
  label: nullableText(60),
  tagline: nullableText(60),
  workflows: z.array(z.string().trim().min(1).max(300)).max(10),
};

/** A project added by hand: no GitHub repository behind it. */
export const createProjectSchema = z.object({
  title: z.string().trim().min(1).max(120),
  htmlUrl: optionalUrl.default(null),
  homepage: optionalUrl.default(null),
  status: display.status.default('DRAFT'),
  summary: display.summary.default(null),
  tags: display.tags.default([]),
  featured: display.featured.default(false),
  sortOrder: display.sortOrder.default(0),
  period: showcase.period.default(null),
  role: showcase.role.default(null),
  category: showcase.category.default(null),
  label: showcase.label.default(null),
  tagline: showcase.tagline.default(null),
  workflows: showcase.workflows.default([]),
});
export type CreateProject = z.infer<typeof createProjectSchema>;

export const updateRepoSchema = z
  .object({
    ...display,
    title: nullableText(120),
    // The rest is only for projects added by hand; the sync owns the links on GitHub repositories.
    ...showcase,
    htmlUrl: optionalUrl,
    homepage: optionalUrl,
    isNew: z.literal(false),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');
export type UpdateRepo = z.infer<typeof updateRepoSchema>;

export const manualOnlyFields = ['htmlUrl', 'homepage', ...(Object.keys(showcase) as (keyof typeof showcase)[])] as const;
