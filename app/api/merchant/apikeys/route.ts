import { NextRequest, NextResponse } from "next/server";
import { requireMerchantAuth } from "@/lib/auth";
import { sql } from "@/lib/db";
import { randomUUID } from "crypto";

type KeyRow = {
  id: number;
  key_prefix: string;
  created_at: string;
  revoked_at: string | null;
};

// GET: list keys (masked)
export async function GET(req: NextRequest) {
  const { merchant_id } = await requireMerchantAuth(req as unknown as Request);

  const rows = (await sql`
    SELECT id,
           left(key, 6) || '...' AS key_prefix,
           created_at,
           revoked_at
      FROM api_keys
     WHERE merchant_id = ${merchant_id}
     ORDER BY id DESC;
  `) as unknown as KeyRow[];

  return NextResponse.json({ ok: true, keys: rows });
}

// POST: create a new key
export async function POST(req: NextRequest) {
  const { merchant_id } = await requireMerchantAuth(req as unknown as Request);

  const newKey = "ppk_" + randomUUID().replace(/-/g, "");
  await sql`
    INSERT INTO api_keys (merchant_id, key)
    VALUES (${merchant_id}, ${newKey});
  `;

  return NextResponse.json({ ok: true, key: newKey });
}

// DELETE: revoke a key (?id=)
export async function DELETE(req: NextRequest) {
  const { merchant_id } = await requireMerchantAuth(req as unknown as Request);
  const { searchParams } = new URL(req.url);
  const id = Number(searchParams.get("id"));
  if (!id) return NextResponse.json({ ok: false, error: "missing id" }, { status: 400 });

  await sql`
    UPDATE api_keys
       SET revoked_at = now()
     WHERE id = ${id} AND merchant_id = ${merchant_id};
  `;

  return NextResponse.json({ ok: true });
}
