import { NextRequest, NextResponse } from 'next/server';
import { sql, one } from '@/lib/db';

export async function POST(req: NextRequest) {
  const { pi_uid, username, display_name } = await req.json();
  if (!pi_uid) return NextResponse.json({ ok:false, error:'missing pi_uid' }, { status:400 });

  const existing = await one(await sql`SELECT * FROM users WHERE pi_uid = ${pi_uid}`);
  let user = existing;
  if (!existing) {
    user = await one(await sql`
      INSERT INTO users (pi_uid, username, display_name)
      VALUES (${pi_uid}, ${username}, ${display_name})
      RETURNING *;
    `);
    await sql`INSERT INTO merchants (user_id, business_name, kyc_flag)
              VALUES (${user.id}, ${display_name || username || 'Merchant'}, false);`;
  } else {
    await sql`UPDATE users SET username=${username}, display_name=${display_name}
              WHERE id=${existing.id};`;
  }
  return NextResponse.json({ ok:true, user });
}
