import * as dotenv from 'dotenv';
import * as path from 'path';
import { fileURLToPath } from 'url';
const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.resolve(__dirname, '../../../.env') });

import { db } from '@workspace/db';
import { 
  activityLogTable, notificationsTable, votesTable, meetingAttendeesTable, 
  complaintTimelineTable, questionBankTable, requestsTable, complaintsTable, 
  reservationsTable, meetingsTable, votingItemsTable, decisionsTable, 
  studentProfilesTable, facultyProfilesTable, employeeProfilesTable, usersTable 
} from '@workspace/db/schema';
import { ne, count } from 'drizzle-orm';

async function main() {
  try {
    console.log('=== CLEARING ALL DATA (KEEPING ADMIN) ===\n');

    const tables = [
      { name: 'activityLog', table: activityLogTable },
      { name: 'notifications', table: notificationsTable },
      { name: 'votes', table: votesTable },
      { name: 'meetingAttendees', table: meetingAttendeesTable },
      { name: 'complaintTimeline', table: complaintTimelineTable },
      { name: 'questionBank', table: questionBankTable },
      { name: 'requests', table: requestsTable },
      { name: 'complaints', table: complaintsTable },
      { name: 'reservations', table: reservationsTable },
      { name: 'meetings', table: meetingsTable },
      { name: 'votingItems', table: votingItemsTable },
      { name: 'decisions', table: decisionsTable },
      { name: 'studentProfiles', table: studentProfilesTable },
      { name: 'facultyProfiles', table: facultyProfilesTable },
      { name: 'employeeProfiles', table: employeeProfilesTable },
    ];

    for (const t of tables) {
      const before = await db.select({ value: count() }).from(t.table);
      await db.delete(t.table);
      console.log(`${t.name}: ${before[0].value} rows deleted`);
    }

    // Delete non-admin users
    const usersBefore = await db.select({ value: count() }).from(usersTable).where(ne(usersTable.role, 'admin'));
    await db.delete(usersTable).where(ne(usersTable.role, 'admin'));
    console.log(`users (non-admin): ${usersBefore[0].value} rows deleted`);

    console.log('\n=== VERIFICATION ===\n');

    const adminCount = await db.select({ value: count() }).from(usersTable);
    console.log(`users table: ${adminCount[0].value} row(s) (should be 1 admin)`);

    for (const t of tables) {
      const after = await db.select({ value: count() }).from(t.table);
      const ok = after[0].value === 0 ? '✅' : '❌';
      console.log(`${ok} ${t.name}: ${after[0].value} rows`);
    }

    // Show remaining admin
    const admin = await db.select({ id: usersTable.id, name: usersTable.name, email: usersTable.email, role: usersTable.role }).from(usersTable);
    console.log('\nRemaining users:');
    admin.forEach(r => console.log(`  ID=${r.id} ${r.name} (${r.email}) role=${r.role}`));

    process.exit(0);
  } catch (err) {
    console.error(err);
    process.exit(1);
  }
}

main();
