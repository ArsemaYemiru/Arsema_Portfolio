import { readFileSync } from 'node:fs';
import { defineConfig } from 'vitest/config';

// The e2e tests use the local Postgres from .env, in their own `e2e` schema,
// which test/global-setup.ts drops and re-migrates before every run.
const baseUrl = /^DATABASE_URL="?([^"\n]+)"?/m.exec(readFileSync('.env', 'utf8'))?.[1];
if (!baseUrl) throw new Error('DATABASE_URL missing from apps/api/.env');
const url = new URL(baseUrl);
url.searchParams.set('schema', 'e2e');

const env = {
  NODE_ENV: 'test',
  DATABASE_URL: url.toString(),
  ADMIN_EMAIL: 'admin@example.test',
  ADMIN_PASSWORD: 'correct-horse-battery',
  SMTP_USER: '',
  SMTP_APP_PASSWORD: '',
  GITHUB_TOKEN: '',
  COOKIE_SECURE: 'false',
  WEB_ORIGIN: 'http://localhost:3000',
  // Nothing listens here: revalidation is fire-and-forget and just logs.
  REVALIDATE_URL: 'http://127.0.0.1:9/revalidate',
  REVALIDATE_SECRET: 'test-secret-test-secret',
  IP_HASH_SALT: 'test-salt',
};
// globalSetup runs in this process, so it needs them too.
Object.assign(process.env, env);

export default defineConfig({
  resolve: { tsconfigPaths: true },
  test: {
    globals: true,
    root: './',
    include: ['**/*.e2e-spec.ts'],
    globalSetup: ['./test/global-setup.ts'],
    hookTimeout: 60_000,
    env,
  },
});
