import { sql } from "@/lib/db";

const WINDOW = 60;   // seconds
const LIMIT = 120;   // requests per key per window

export async function rateLimit(key: string): Promise<void> {
  const now = Math.floor(Date.now() / 1000);
  const bucket = Math.floor(now / WINDOW) * WINDOW;

  await sql`
    CREATE TABLE IF NOT EXISTS ratelimit (
      k TEXT NOT NULL,
      bucket INT NOT NULL,
      count INT NOT NULL DEFAULT 0,
      PRIMARY KEY (k, bucket)
    );
  `;

  // Type result to avoid "any"
  const rows = (await sql`
    INSERT INTO ratelimit (k, bucket, count)
    VALUES (${key}, ${bucket}, 1)
    ON CONFLICT (k, bucket)
      DO UPDATE SET count = ratelimit.count + 1
    RETURNING count;
  `) as unknown as Array<{ count: number }>;

  const count = rows[0]?.count ?? 0;
  if (count > LIMIT) {
    throw new Response(JSON.stringify({ error: "Rate limit exceeded" }), { status: 429 });
  }
}
