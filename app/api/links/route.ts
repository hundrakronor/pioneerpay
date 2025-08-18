// app/api/links/route.ts
import { NextRequest, NextResponse } from "next/server";
import { sql } from "@/lib/db";
import { requireMerchantAuth } from "@/lib/auth";
import { rateLimit } from "@/lib/rate";
import { createLinkSchema } from "@/lib/validate";

// simple slugify + short random suffix to ensure uniqueness
function slugify(title: string) {
  const base = title
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 40);
  const suffix = Math.random().toString(36).slice(2, 6);
  return `${base}-${suffix}`;
}

// GET /api/links -> list merchant's links
export async function GET(req: NextRequest) {
  const { merchant_id } = await requireMerchantAuth(req as unknown as Request);
  await rateLimit(`links:list:${merchant_id}`);

  const rows = await sql`
    SELECT id, title, slug, amount::text AS amount, created_at
      FROM links
     WHERE merchant_id = ${merchant_id}
     ORDER BY id DESC
     LIMIT 100;`;

  return NextResponse.json({ ok: true, links: rows });
}

// POST /api/links -> create a new link { title, amount }
export async function POST(req: NextRequest) {
  const { merchant_id } = await requireMerchantAuth(req as unknown as Request);
  await rateLimit(`links:create:${merchant_id}`);

  const body = await req.json();
  const parsed = createLinkSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: parsed.error.flatten() }, { status: 400 });
  }

  const { title, amount } = parsed.data;
  let slug = slugify(title);

  // try up to a few times to avoid rare collisions
  for (let i = 0; i < 3; i++) {
    try {
      const rows = await sql`
        INSERT INTO links (merchant_id, title, slug, amount)
        VALUES (${merchant_id}, ${title}, ${slug}, ${amount})
        RETURNING id, title, slug, amount::text AS amount, created_at;`;
      const link = rows[0];
      const base = process.env.NEXT_PUBLIC_BASE_URL || "";
      const url = base ? `${base}/l/${link.slug}` : `/l/${link.slug}`;
      return NextResponse.json({ ok: true, link, url });
    } catch (e) {
      // if slug collision, re-generate and retry once
      slug = slugify(title);
      if (i === 2) throw e;
    }
  }

  return NextResponse.json({ ok: false, error: "failed to create link" }, { status: 500 });
}
