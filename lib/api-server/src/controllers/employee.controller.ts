import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import { 
  requestsTable,
  complaintsTable,
  reservationsTable
} from '@workspace/db/schema';
import { eq, count, and, desc } from 'drizzle-orm';

export const getEmployeeStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'employee') {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    
    const userId = req.user.id;

    const [{ value: requestsCount }] = await db.select({ value: count() }).from(requestsTable).where(eq(requestsTable.userId, userId));
    const [{ value: pendingRequests }] = await db.select({ value: count() }).from(requestsTable).where(and(eq(requestsTable.userId, userId), eq(requestsTable.status, 'pending')));
    
    const [{ value: complaintsCount }] = await db.select({ value: count() }).from(complaintsTable).where(eq(complaintsTable.userId, userId));
    const [{ value: pendingComplaints }] = await db.select({ value: count() }).from(complaintsTable).where(and(eq(complaintsTable.userId, userId), eq(complaintsTable.status, 'pending')));
    
    const [{ value: reservationsCount }] = await db.select({ value: count() }).from(reservationsTable).where(eq(reservationsTable.userId, userId));

    const recentRequests = await db.select({
      id: requestsTable.id,
      type: requestsTable.type,
      status: requestsTable.status,
      createdAt: requestsTable.createdAt
    }).from(requestsTable).where(eq(requestsTable.userId, userId)).orderBy(desc(requestsTable.createdAt)).limit(3);

    const recentComplaints = await db.select({
      id: complaintsTable.id,
      title: complaintsTable.title,
      status: complaintsTable.status,
      createdAt: complaintsTable.createdAt
    }).from(complaintsTable).where(eq(complaintsTable.userId, userId)).orderBy(desc(complaintsTable.createdAt)).limit(3);

    const [{ value: resolvedComplaintsCount }] = await db.select({ value: count() }).from(complaintsTable).where(and(eq(complaintsTable.userId, userId), eq(complaintsTable.status, 'resolved')));
    const [{ value: approvedRequestsCount }] = await db.select({ value: count() }).from(requestsTable).where(and(eq(requestsTable.userId, userId), eq(requestsTable.status, 'approved')));
    const resolvedItems = Number(resolvedComplaintsCount) + Number(approvedRequestsCount);

    res.json({
      requestsCount,
      pendingRequests,
      complaintsCount,
      pendingComplaints,
      reservationsCount,
      recentRequests,
      recentComplaints,
      resolvedItems
    });
  } catch (error) {
    next(error);
  }
};
