import './env.js';
import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/error-handler.js';

import authRoutes from './routes/auth.routes.js';
import requestsRoutes from './routes/requests.routes.js';
import complaintsRoutes from './routes/complaints.routes.js';
import reservationsRoutes from './routes/reservations.routes.js';
import meetingsRoutes from './routes/meetings.routes.js';
import votingRoutes from './routes/voting.routes.js';
import questionBankRoutes from './routes/question-bank.routes.js';
import decisionsRoutes from './routes/decisions.routes.js';
import notificationsRoutes from './routes/notifications.routes.js';
import adminRoutes from './routes/admin.routes.js';
import studentRoutes from './routes/student.routes.js';
import facultyRoutes from './routes/faculty.routes.js';
import employeeRoutes from './routes/employee.routes.js';
import coursesRoutes from './routes/courses.routes.js';
import communityRoutes from './routes/community.routes.js';

const app = express();
const PORT = process.env.API_PORT || 4000;
const allowedOrigins = (process.env.CORS_ORIGIN || '')
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin: allowedOrigins.length > 0 ? allowedOrigins : true,
}));
app.use(express.json({ limit: '1mb' }));

app.get('/api/healthz', (req, res) => {
  res.json({ status: 'ok' });
});

import { db } from '@workspace/db';
import { coursesTable, usersTable, decisionsTable } from '@workspace/db/schema';
import { count, eq, desc } from 'drizzle-orm';

app.get('/api/public/stats', async (req, res) => {
  try {
    const [{ value: coursesCount }] = await db.select({ value: count() }).from(coursesTable);
    const [{ value: facultyCount }] = await db.select({ value: count() }).from(usersTable).where(eq(usersTable.role, 'faculty'));
    res.json({ coursesCount, facultyCount });
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch public stats' });
  }
});

app.get('/api/public/decisions', async (req, res) => {
  try {
    const decisions = await db
      .select({
        id: decisionsTable.id,
        title: decisionsTable.title,
        status: decisionsTable.status,
        createdAt: decisionsTable.createdAt,
      })
      .from(decisionsTable)
      .where(eq(decisionsTable.status, 'published'))
      .orderBy(desc(decisionsTable.createdAt))
      .limit(5);
    res.json(decisions);
  } catch (error) {
    console.error("Public decisions fetch error:", error);
    res.status(500).json({ error: 'Failed to fetch public decisions' });
  }
});

app.use('/api/auth', authRoutes);
app.use('/api/requests', requestsRoutes);
app.use('/api/complaints', complaintsRoutes);
app.use('/api/reservations', reservationsRoutes);
app.use('/api/meetings', meetingsRoutes);
app.use('/api/voting', votingRoutes);
app.use('/api/questions', questionBankRoutes);
app.use('/api/question-bank', questionBankRoutes);
app.use('/api/decisions', decisionsRoutes);
app.use('/api/notifications', notificationsRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/student', studentRoutes);
app.use('/api/faculty', facultyRoutes);
app.use('/api/employee', employeeRoutes);
app.use('/api/courses', coursesRoutes);
app.use('/api/community', communityRoutes);

app.use(errorHandler);

app.listen(PORT, () => {
  console.log(`API Server running on port ${PORT}`);
});