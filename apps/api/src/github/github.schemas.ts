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

export const updateRepoSchema = z
  .object({
    status: z.enum(['DRAFT', 'PUBLISHED', 'HIDDEN']),
    title: nullableText(120),
    summary: nullableText(600),
    tags: z.array(z.string().trim().min(1).max(40)).max(12),
    featured: z.boolean(),
    sortOrder: z.number().int().min(-1000).max(1000),
    isNew: z.literal(false),
  })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');
export type UpdateRepo = z.infer<typeof updateRepoSchema>;
