import { db } from '../lib/db/src/index.js';
import { announcementsTable, postsTable, trainingCoursesTable, usersTable } from '../lib/db/src/schema/index.js';
import { eq, count } from 'drizzle-orm';

const seedCommunity = async () => {
  // Find admin user to use as createdBy
  const [admin] = await db.select().from(usersTable).where(eq(usersTable.role, 'admin')).limit(1);
  if (!admin) {
    console.error('❌ No admin user found. Please run seed-users.ts first.');
    process.exit(1);
  }
  const adminId = admin.id;
  console.log(`Using admin: ${admin.name} (ID: ${adminId})\n`);

  // ── Seed Announcements ──────────────────────────────────────────
  console.log('--- Seeding Announcements ---');
  const [{ value: announcementCount }] = await db.select({ value: count() }).from(announcementsTable);
  if (announcementCount > 0) {
    console.log(`⏭️ Announcements already seeded (${announcementCount} records)`);
  } else {
    const announcements = [
      {
        title: 'New Academic Semester Begins',
        content: 'The Faculty of Science is pleased to announce the beginning of the second semester for the academic year 2024/2025.',
        type: 'announcement' as const,
        isPinned: true,
        createdBy: adminId,
      },
      {
        title: 'First Semester Results Published',
        content: 'First semester results have been finalized and are now available for students.',
        type: 'news' as const,
        isPinned: false,
        createdBy: adminId,
      },
      {
        title: 'Annual Science Conference 2025',
        content: 'Faculty members and students are invited to participate in the annual science conference.',
        type: 'event' as const,
        isPinned: false,
        createdBy: adminId,
      },
      {
        title: 'Examination Regulations Updated',
        content: 'Examination and assessment regulations have been updated. Please review the latest version.',
        type: 'announcement' as const,
        isPinned: false,
        createdBy: adminId,
      },
      {
        title: 'New Computer Lab Opening',
        content: 'We are pleased to announce the opening of a new state-of-the-art computer laboratory.',
        type: 'news' as const,
        isPinned: true,
        createdBy: adminId,
      },
    ];

    for (const a of announcements) {
      await db.insert(announcementsTable).values(a);
      console.log(`✅ Created announcement: ${a.title}`);
    }
  }

  // ── Seed Forum Posts ────────────────────────────────────────────
  console.log('\n--- Seeding Forum Posts ---');
  const [{ value: postCount }] = await db.select({ value: count() }).from(postsTable);
  if (postCount > 0) {
    console.log(`⏭️ Posts already seeded (${postCount} records)`);
  } else {
    const posts = [
      {
        title: 'Computer Science Curriculum Discussion',
        content: 'Let us discuss the latest updates to the Computer Science curriculum and share ideas for improvement.',
        category: 'academic',
        isPinned: true,
        createdBy: adminId,
      },
      {
        title: 'New Student Guide',
        content: 'A comprehensive guide for new students joining the Faculty of Science. Tips, resources, and important information.',
        category: 'general',
        isPinned: true,
        createdBy: adminId,
      },
      {
        title: 'Research Opportunities',
        content: 'Explore available research opportunities across departments. Share your research interests and find collaborators.',
        category: 'research',
        isPinned: false,
        createdBy: adminId,
      },
      {
        title: 'Academic Excellence Tips',
        content: 'Share your study tips and strategies for academic success. Let us help each other achieve our goals.',
        category: 'academic',
        isPinned: false,
        createdBy: adminId,
      },
    ];

    for (const p of posts) {
      await db.insert(postsTable).values(p);
      console.log(`✅ Created post: ${p.title}`);
    }
  }

  // ── Seed Training Courses ───────────────────────────────────────
  console.log('\n--- Seeding Training Courses ---');
  const [{ value: courseCount }] = await db.select({ value: count() }).from(trainingCoursesTable);
  if (courseCount > 0) {
    console.log(`⏭️ Training courses already seeded (${courseCount} records)`);
  } else {
    const courses = [
      {
        title: 'Python for Beginners',
        description: 'An introductory course covering Python programming fundamentals, data structures, and basic algorithms.',
        instructorName: 'Dr. Ahmed Hassan',
        durationHours: 20,
        seatsAvailable: 30,
        startDate: '2025-02-01',
        endDate: '2025-02-28',
        location: 'Computer Lab 1',
        category: 'Programming',
        status: 'upcoming' as const,
        createdBy: adminId,
      },
      {
        title: 'Scientific Research Skills',
        description: 'Develop essential skills for conducting scientific research including methodology, data collection, and publication.',
        instructorName: 'Dr. Sara Mohamed',
        durationHours: 15,
        seatsAvailable: 25,
        startDate: '2025-01-15',
        endDate: '2025-01-30',
        location: 'Main Lecture Hall',
        category: 'Research',
        status: 'ongoing' as const,
        createdBy: adminId,
      },
      {
        title: 'Data Analysis Using R',
        description: 'Learn data analysis techniques using R programming language, including statistical modeling and visualization.',
        instructorName: 'Dr. Khaled Mahmoud',
        durationHours: 25,
        seatsAvailable: 20,
        startDate: '2025-03-01',
        endDate: '2025-03-31',
        location: 'Computer Lab 2',
        category: 'Data Science',
        status: 'upcoming' as const,
        createdBy: adminId,
      },
    ];

    for (const c of courses) {
      await db.insert(trainingCoursesTable).values(c);
      console.log(`✅ Created training course: ${c.title}`);
    }
  }

  console.log('\n--- Community Seed Complete ---');
  console.table([
    { Table: 'announcements', Records: 5 },
    { Table: 'posts', Records: 4 },
    { Table: 'training_courses', Records: 3 },
  ]);
  process.exit(0);
};

seedCommunity().catch(err => {
  console.error(err);
  process.exit(1);
});
