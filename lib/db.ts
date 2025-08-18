import { neon } from '@neondatabase/serverless';

export const sql = neon(process.env.DATABASE_URL!);

export async function one<T = any>(rows: T[]): Promise<T | null> {
  return (rows as any)?.[0] ?? null;
}
