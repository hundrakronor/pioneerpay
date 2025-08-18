// lib/pi.ts
export const PI_API_BASE = "https://api.minepi.com/v2";

// Accept either PI_API_KEY or PI_APP_SECRET (Dev Portal calls it API Key)
const PI_KEY = process.env.PI_API_KEY || process.env.PI_APP_SECRET;

export async function getPaymentDetail(piPaymentId: string) {
  if (!PI_KEY) throw new Error("Missing PI_API_KEY / PI_APP_SECRET env");
  const r = await fetch(`${PI_API_BASE}/payments/${piPaymentId}`, {
    headers: { Authorization: `Key ${PI_KEY}` },
    cache: "no-store",
  });
  if (!r.ok) throw new Error(`Pi API error ${r.status}`);
  return r.json();
}
