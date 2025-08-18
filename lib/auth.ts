import { sql } from "@/lib/db";

export type Authed = { merchant_id: number };

export async function requireMerchantAuth(req: Request): Promise<Authed> {
  const hdr = req.headers.get("authorization") ?? "";
  const m = /^Bearer\s+(.+)$/.exec(hdr);
  if (!m) {
    throw new Response(JSON.stringify({ error: "Missing bearer token" }), { status: 401 });
  }

  const key = m[1];

  // Type the result rows so we don't use "any"
  const rows = (await sql`
    SELECT ak.merchant_id
      FROM api_keys ak
      JOIN merchants m ON m.id = ak.merchant_id
     WHERE ak.key = ${key}
       AND ak.revoked_at IS NULL
     LIMIT 1;
  `) as unknown as Array<{ merchant_id: number }>;


  if (rows.length === 0) {
    throw new Response(JSON.stringify({ error: "Invalid/Revoked key" }), { status: 401 });
  }

  return { merchant_id: rows[0].merchant_id };
}
