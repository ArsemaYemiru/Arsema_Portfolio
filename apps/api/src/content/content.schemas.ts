import { z } from 'zod';

const text = (min: number, max: number) => z.string().trim().min(min).max(max);

export const heroSchema = z.object({
  role: text(2, 80),
  description: text(10, 400),
  availability: text(0, 120).default(''),
});
export type Hero = z.infer<typeof heroSchema>;

export const summarySchema = z.object({
  heading: text(2, 120),
  paragraphs: z.array(text(10, 1200)).min(1).max(4),
  focusAreas: z.array(z.object({ title: text(2, 60), body: text(2, 240) })).min(1).max(9),
});
export type Summary = z.infer<typeof summarySchema>;

export const heroPanelSchema = z.object({
  showPhoto: z.boolean(),
  showGithubActivity: z.boolean(),
});
export type HeroPanel = z.infer<typeof heroPanelSchema>;

export const contentSchemas = { hero: heroSchema, summary: summarySchema, heroPanel: heroPanelSchema } as const;
export type ContentValue<K extends ContentKey> = z.infer<(typeof contentSchemas)[K]>;
export type ContentKey = keyof typeof contentSchemas;
export const contentKeySchema = z.enum(['hero', 'summary', 'heroPanel']);

const nullableText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .transform((v) => (v === '' ? null : v))
    .nullable();

export const experienceSchema = z.object({
  organization: text(2, 120),
  role: text(2, 120),
  engagement: nullableText(120).optional(),
  period: text(4, 60),
  current: z.boolean().default(false),
  highlights: z.array(text(3, 500)).max(12).default([]),
  stack: z.array(text(1, 40)).max(20).default([]),
  visible: z.boolean().default(true),
});
export type ExperienceInput = z.infer<typeof experienceSchema>;
export const updateExperienceSchema = experienceSchema.partial();
export type ExperienceUpdate = z.infer<typeof updateExperienceSchema>;

export const reorderSchema = z.object({ ids: z.array(z.string().min(1).max(64)).min(1).max(100) });
