import pg from 'pg';
import dotenv from 'dotenv';
import { fileURLToPath } from 'url';
import path from 'path';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

const pool = new pg.Pool({ connectionString: process.env.DATABASE_URL });

const TABLES_IN_ORDER = [
  'activity_log',
  'notifications',
  'votes',
  'meeting_attendees',
  'complaint_timeline',
  'question_bank',
  'requests',
  'complaints',
  'reservations',
  'meetings',
  'voting_items',
  'decisions',
  'student_profiles',
  'faculty_profiles',
  'employee_profiles',
];

async function main() {
  const client = await pool.connect();
  try {
    console.log('=== CLEARING ALL DATA (KEEPING ADMIN) ===\n');

    for (const table of TABLES_IN_ORDER) {
      const before = await client.query(`SELECT COUNT(*) as cnt FROM "${table}"`);
      await client.query(`DELETE FROM "${table}"`);
      console.log(`${table}: ${before.rows[0].cnt} rows deleted`);
    }

    // Delete non-admin users
    const usersBefore = await client.query(`SELECT COUNT(*) as cnt FROM "users" WHERE "role" != 'admin'`);
    await client.query(`DELETE FROM "users" WHERE "role" != 'admin'`);
    console.log(`users (non-admin): ${usersBefore.rows[0].cnt} rows deleted`);

    console.log('\n=== VERIFICATION ===\n');

    const adminCount = await client.query(`SELECT COUNT(*) as cnt FROM "users"`);
    console.log(`users table: ${adminCount.rows[0].cnt} row(s) (should be 1 admin)`);

    for (const table of TABLES_IN_ORDER) {
      const after = await client.query(`SELECT COUNT(*) as cnt FROM "${table}"`);
      const ok = after.rows[0].cnt === '0' ? '✅' : '❌';
      console.log(`${ok} ${table}: ${after.rows[0].cnt} rows`);
    }

    // Show remaining admin
    const admin = await client.query(`SELECT id, name, email, role FROM "users"`);
    console.log('\nRemaining users:');
    admin.rows.forEach(r => console.log(`  ID=${r.id} ${r.name} (${r.email}) role=${r.role}`));

  } finally {
    client.release();
    await pool.end();
  }
}

main().catch(console.error);
