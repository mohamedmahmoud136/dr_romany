import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import { usersTable } from '../lib/db/src/schema/users.js';
import bcrypt from 'bcryptjs';
import * as dotenv from 'dotenv';
dotenv.config();

const sql = neon(process.env.DATABASE_URL);
const db = drizzle(sql);

async function seed() {
  try {
    const passwordHash = await bcrypt.hash('Admin@1234', 10);

    await db.insert(usersTable).values({
      name: 'System Administrator',
      email: 'admin@sciencesmart.com',
      passwordHash,
      role: 'admin',
      isActive: true
    });

    console.log('Admin user created successfully');
    console.log('Email: admin@sciencesmart.com');
    console.log('Password: Admin@1234');
  } catch (error) {
    console.error('Error seeding admin user:', error);
  }
}

seed();
