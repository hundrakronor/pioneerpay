// Tiny per-key rate limit (DB-backed). Good-enough starter for Vercel.
import { sql } from "@/lib/db";

// allow N requests per key per minute
const WINDOW = 60; // seconds
const LIMIT = 120;

export async function rateLimit(key: string) {
  // Use Postgres temporary table style counters via a single UPSERT
  const now = Math.floor(Date.now() / 1000);
  const bucket = Math.floor(now / WINDOW) * WINDOW;

  await sql`
    CREATE TABLE IF NOT EXISTS ratelimit (
      k TEXT NOT NULL,
      bucket INT NOT NULL,
      count INT NOT NULL DEFAULT 0,
      PRIMARY KEY (k, bucket)
    );`;

  const rows = await sql`
    INSERT INTO ratelimit (k, bucket, count)
    VALUES (${key}, ${bucket}, 1)
    ON CONFLICT (k, bucket) DO UPDATE SET count = ratelimit.count + 1
    RETURNING count;
  `;
  const count = (rows[0] as any).count as number;
  if (count > LIMIT) {
    throw new Response(JSON.stringify({ error: "Rate limit exceeded" }), { status: 429 });
  }
}
