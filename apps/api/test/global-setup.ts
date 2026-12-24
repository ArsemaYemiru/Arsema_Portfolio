import { execSync } from 'node:child_process';
import pg from 'pg';

/** Recreates the `e2e` schema and applies every migration to it. */
export default async function setup() {
  const url = process.env.DATABASE_URL!;
  const schema = new URL(url).searchParams.get('schema');
  if (schema !== 'e2e') throw new Error(`Refusing to reset schema "${schema}"`);
  const client = new pg.Client({ connectionString: url });
  await client.connect();
  await client.query('DROP SCHEMA IF EXISTS e2e CASCADE');
  await client.end();
  execSync('npx prisma migrate deploy --config prisma7.config.ts', { env: process.env, stdio: 'pipe' });
}
