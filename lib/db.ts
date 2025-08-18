import { neon } from '@neondatabase/serverless';

export const sql = neon(process.env.DATABASE_URL!);

// Safe, generic "first row or null" without 'any' leaks
export function one<T>(rows: ReadonlyArray<T> | null | undefined): T | null {
  return rows && rows.length ? rows[0] : null;
}
