// Load env (so DATABASE_URL is available)
import { config } from 'dotenv';
config({ path: '.env.local' });

import { readFileSync } from 'fs';
import { neon } from '@neondatabase/serverless';

const file = process.argv[2];
if (!file) {
  console.error('Usage: node scripts/run-sql.js path/to/file.sql');
  process.exit(1);
}

const sqlText = readFileSync(file, 'utf8');
const db = neon(process.env.DATABASE_URL);

// Some clients dislike multiple statements at once, so run them one by one.
const statements = sqlText
  .split(/;\s*[\r\n]+/g)   // split on semicolon + newline(s)
  .map(s => s.trim())
  .filter(Boolean);

try {
  for (const stmt of statements) {
    await db.query(stmt);  // <-- use .query() (not function-call form)
  }
  console.log(`Executed SQL OK (${statements.length} statements)`);
} catch (e) {
  console.error('SQL error:', e);
  process.exit(1);
}
