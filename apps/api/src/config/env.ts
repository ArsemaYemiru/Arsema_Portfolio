import { z } from 'zod';

const optionalString = z
  .string()
  .trim()
  .transform((v) => (v === '' ? undefined : v))
  .optional();

export const envSchema = z.object({
  NODE_ENV: z.enum(['development', 'production', 'test']).default('development'),
  PORT: z.coerce.number().int().positive().default(3001),
  DATABASE_URL: z.string().min(1),

  // First-boot admin account (only used when no admin exists yet).
  ADMIN_EMAIL: z.email().optional(),
  ADMIN_PASSWORD: z.string().min(12, 'ADMIN_PASSWORD must be at least 12 characters').optional(),

  // Gmail SMTP. Without SMTP_APP_PASSWORD, development logs emails instead of sending.
  SMTP_HOST: z.string().default('smtp.gmail.com'),
  SMTP_PORT: z.coerce.number().int().positive().default(465),
  SMTP_USER: optionalString,
  SMTP_APP_PASSWORD: optionalString,
  CONTACT_INBOX: z.email().default('arsemayemiru610@gmail.com'),

  GITHUB_USERNAME: z.string().default('ArsemaYemiru'),
  GITHUB_TOKEN: optionalString,

  WEB_ORIGIN: z.url().default('http://localhost:3000'),
  REVALIDATE_URL: z.url().default('http://localhost:3000/revalidate'),
  REVALIDATE_SECRET: optionalString,
  COOKIE_SECURE: z.stringbool().default(true),
  IP_HASH_SALT: optionalString,
});

export type Env = z.infer<typeof envSchema>;
