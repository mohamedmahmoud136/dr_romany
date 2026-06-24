import { db } from '../lib/db/src/index.js';
import { usersTable, studentProfilesTable, facultyProfilesTable, employeeProfilesTable } from '../lib/db/src/schema/index.js';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';

const seedUsers = async () => {
  const users = [
    {
      name: 'System Administrator',
      email: 'admin@sciencesmart.com',
      passwordRaw: 'Admin@1234',
      role: 'admin'
    },
    {
      name: 'Dr. Ahmed Hassan',
      email: 'ahmed.hassan@sci.nvu.edu',
      passwordRaw: 'Faculty@1234',
      role: 'faculty',
      profile: {
        department: 'Computer Science',
        specialization: 'Artificial Intelligence',
        academicRank: 'Professor'
      }
    },
    {
      name: 'Dr. Sara Mohamed',
      email: 'sara.mohamed@sci.nvu.edu',
      passwordRaw: 'Faculty@1234',
      role: 'faculty',
      profile: {
        department: 'Mathematics',
        specialization: 'Applied Mathematics',
        academicRank: 'Associate Professor'
      }
    },
    {
      name: 'Dr. Khaled Mahmoud',
      email: 'khaled.mahmoud@sci.nvu.edu',
      passwordRaw: 'Faculty@1234',
      role: 'faculty',
      profile: {
        department: 'Physics',
        specialization: 'Quantum Physics',
        academicRank: 'Assistant Professor'
      }
    },
    {
      name: 'Mohamed Ali',
      email: '20210001@student.sci.nvu.edu',
      passwordRaw: 'Student@1234',
      role: 'student',
      profile: {
        studentCode: '20210001',
        program: 'Computer Science',
        level: 3,
        gpa: '3.75',
        attendancePercentage: '92.5',
        status: 'active'
      }
    },
    {
      name: 'Fatma Ibrahim',
      email: '20210002@student.sci.nvu.edu',
      passwordRaw: 'Student@1234',
      role: 'student',
      profile: {
        studentCode: '20210002',
        program: 'Mathematics',
        level: 2,
        gpa: '3.20',
        attendancePercentage: '88.0',
        status: 'active'
      }
    },
    {
      name: 'Omar Saeed',
      email: '20220001@student.sci.nvu.edu',
      passwordRaw: 'Student@1234',
      role: 'student',
      profile: {
        studentCode: '20220001',
        program: 'Physics',
        level: 1,
        gpa: '2.90',
        attendancePercentage: '75.0',
        status: 'at_risk'
      }
    },
    {
      name: 'Nour Hassan',
      email: '20210003@student.sci.nvu.edu',
      passwordRaw: 'Student@1234',
      role: 'student',
      profile: {
        studentCode: '20210003',
        program: 'Computer Science',
        level: 4,
        gpa: '3.90',
        attendancePercentage: '96.0',
        status: 'active'
      }
    },
    {
      name: 'Mona Abdel Aziz',
      email: 'mona.aziz@sci.nvu.edu',
      passwordRaw: 'Employee@1234',
      role: 'employee',
      profile: {
        department: 'Student Affairs',
        position: 'Student Affairs Officer',
        hireDate: '2019-09-01'
      }
    },
    {
      name: 'Tarek Fouad',
      email: 'tarek.fouad@sci.nvu.edu',
      passwordRaw: 'Employee@1234',
      role: 'employee',
      profile: {
        department: 'IT Department',
        position: 'Systems Administrator',
        hireDate: '2021-03-15'
      }
    }
  ];

  console.log('--- Seeding Users ---');

  for (const u of users) {
    const existing = await db.select().from(usersTable).where(eq(usersTable.email, u.email));
    if (existing.length > 0) {
      console.log(`⏭️ Already exists: ${u.email}`);
      continue;
    }

    const passwordHash = await bcrypt.hash(u.passwordRaw, 10);
    const [insertedUser] = await db.insert(usersTable).values({
      name: u.name,
      email: u.email,
      passwordHash: passwordHash,
      role: u.role as any,
      isActive: true
    }).returning({ id: usersTable.id });

    if (u.role === 'student') {
      await db.insert(studentProfilesTable).values({
        userId: insertedUser.id,
        ...u.profile
      });
    } else if (u.role === 'faculty') {
      await db.insert(facultyProfilesTable).values({
        userId: insertedUser.id,
        ...u.profile
      });
    } else if (u.role === 'employee') {
      await db.insert(employeeProfilesTable).values({
        userId: insertedUser.id,
        ...u.profile
      });
    }

    console.log(`✅ Created: ${u.name} (${u.role})`);
  }

  console.log('\n--- Summary of Test Credentials ---');
  console.table(users.map(u => ({
    Name: u.name,
    Role: u.role,
    Email: u.email,
    ID: u.profile?.studentCode || u.profile?.position || 'N/A',
    Password: u.passwordRaw
  })));
  process.exit(0);
};

seedUsers().catch(err => {
  console.error(err);
  process.exit(1);
});
