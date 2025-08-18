import { neon } from '@neondatabase/serverless';

export const sql = neon(process.env.DATABASE_URL!);

// Return first row without using "any"
export function one<T>(rows: T[] | null | undefined): T | null {
  return rows && rows.length ? rows[0] : null;
}
