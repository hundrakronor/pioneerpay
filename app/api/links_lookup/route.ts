import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const slug = searchParams.get("slug");
  if (!slug) return NextResponse.json({ error: "missing slug" }, { status: 400 });

  const rows = await sql`
    SELECT id, title, slug, amount::text AS amount
      FROM links WHERE slug = ${slug} LIMIT 1;`;
  const link = rows[0] || null;
  if (!link) return NextResponse.json({ error: "not found" }, { status: 404 });

  return NextResponse.json({ link });
}
