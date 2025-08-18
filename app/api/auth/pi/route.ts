import { NextRequest, NextResponse } from 'next/server';
import { sql, one } from '@/lib/db';

type DBUser = {
  id: number;
  pi_uid: string;
  username: string | null;
  display_name: string | null;
};

export async function POST(req: NextRequest) {
  const { pi_uid, username, display_name } = await req.json();

  if (!pi_uid) {
    return NextResponse.json({ ok: false, error: 'missing pi_uid' }, { status: 400 });
  }

  const existing = await one<DBUser>(await sql`SELECT * FROM users WHERE pi_uid = ${pi_uid}`);
  let user: DBUser;

  if (!existing) {
    const inserted = await one<DBUser>(await sql`
      INSERT INTO users (pi_uid, username, display_name)
      VALUES (${pi_uid}, ${username}, ${display_name})
      RETURNING *;
    `);

    if (!inserted) {
      return NextResponse.json({ ok: false, error: 'insert failed' }, { status: 500 });
    }

    await sql`
      INSERT INTO merchants (user_id, business_name, kyc_flag)
      VALUES (${inserted.id}, ${display_name || username || 'Merchant'}, false);
    `;

    user = inserted;
  } else {
    await sql`
      UPDATE users
         SET username = ${username},
             display_name = ${display_name}
       WHERE id = ${existing.id};
    `;
    user = existing;
  }

  return NextResponse.json({ ok: true, user });
}
