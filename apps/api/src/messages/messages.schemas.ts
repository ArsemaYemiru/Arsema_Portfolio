import { z } from 'zod';

const phoneRegex = /^\+?[\d\s()-]{7,20}$/;

export const createMessageSchema = z.object({
  name: z.string().trim().min(2, 'Please enter your name').max(100),
  email: z.email('Please enter a valid email address').trim().max(200),
  phone: z
    .string()
    .trim()
    .max(25)
    .transform((v) => (v === '' ? undefined : v))
    .pipe(z.string().regex(phoneRegex, 'Please enter a valid phone number').optional())
    .optional(),
  message: z.string().trim().min(10, 'Message must be at least 10 characters').max(4000),
  /** Honeypot: humans never see or fill this field. */
  website: z.string().max(200).optional(),
});
export type CreateMessage = z.infer<typeof createMessageSchema>;

export const listMessagesSchema = z.object({
  filter: z.enum(['inbox', 'unread', 'archived', 'all']).default('inbox'),
});

export const updateMessageSchema = z
  .object({ read: z.boolean(), archived: z.boolean() })
  .partial()
  .refine((v) => Object.keys(v).length > 0, 'Nothing to update');
export type UpdateMessage = z.infer<typeof updateMessageSchema>;
