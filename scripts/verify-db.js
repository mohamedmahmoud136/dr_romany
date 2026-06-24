import { drizzle } from 'drizzle-orm/neon-http';
import { neon } from '@neondatabase/serverless';
import * as dotenv from 'dotenv';

dotenv.config();

const sql = neon(process.env.DATABASE_URL);

async function verify() {
  try {
    const result = await sql`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      ORDER BY table_name;
    `;
    
    console.log(`Found ${result.length} tables:`);
    result.forEach((row, i) => {
      console.log(`${i + 1}. ${row.table_name}`);
    });
  } catch (error) {
    console.error('Error verifying database:', error);
  }
}

verify();
