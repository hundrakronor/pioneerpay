// app/api/pi/callback/route.ts
import { NextRequest, NextResponse } from "next/server";
import { getPaymentDetail } from "@/lib/pi";
import { sql, one } from "@/lib/db";

// This can be used by your client after Pi returns a payment id
// OR as a generic verification endpoint you call from the frontend.
export async function POST(req: NextRequest) {
  try {
    const { paymentId, pi_payment_id } = await req.json();

    // Accept either field name; prefer explicit pi_payment_id if provided.
    const id = pi_payment_id || paymentId;
    if (!id) return NextResponse.json({ ok: false, error: "Missing pi_payment_id" }, { status: 400 });

    // 1) Ask Pi servers for the ground truth
    const detail = await getPaymentDetail(id);
    const isCompleted = detail?.status === "completed";
    const txid = detail?.transaction?.txid ?? null;

    // 2) If you have a row in `payments`, update it (optional link by memo)
    // Try to find a local payment using metadata if present
    const memo: string | undefined = detail?.memo;
    let local = null;
    if (memo) {
      local = await one(await sql`SELECT * FROM payments WHERE memo=${memo} ORDER BY id DESC LIMIT 1`);
    }

    if (local) {
      await sql`
        UPDATE payments
           SET status = ${isCompleted ? "CONFIRMED" : "ERROR"},
               txid = ${txid},
               pi_payment_id = ${id},
               confirmed_at = CASE WHEN ${isCompleted} THEN now() ELSE confirmed_at END
         WHERE id = ${local.id};
      `;
    }

    return NextResponse.json({ ok: true, pi: detail, updatedLocalId: local?.id ?? null });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "verify-failed";
    return NextResponse.json({ ok:false, error: msg }, { status: 500 });
  }
}
