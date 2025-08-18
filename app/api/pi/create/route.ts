// app/api/pi/create/route.ts
import { NextRequest, NextResponse } from "next/server";

export async function POST(req: NextRequest) {
  const { amount, memo } = await req.json().catch(() => ({}));
  if (!amount || !memo) {
    return NextResponse.json({ ok: false, error: "Missing amount or memo" }, { status: 400 });
  }
  // In our flow the *client* (Pi Browser) calls Pi.createPayment.
  // This endpoint exists only if you want a server-generated intent.
  return NextResponse.json({ ok: true, amount, memo });
}
