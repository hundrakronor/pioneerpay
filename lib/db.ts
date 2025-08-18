import { neon } from '@neondatabase/serverless';

export const sql = neon(process.env.DATABASE_URL!);

export function one<T>(rows: T[] | null | undefined): T | null {
  return rows && rows.length ? rows[0] : null;
}
