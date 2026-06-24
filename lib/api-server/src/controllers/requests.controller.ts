import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import { requestsTable, activityLogTable, notificationsTable } from '@workspace/db/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

export const getRequests = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = req.user!;
    
    if (user.role === 'admin') {
      const allRequests = await db.select().from(requestsTable);
      res.json(allRequests);
    } else {
      const myRequests = await db.select().from(requestsTable).where(eq(requestsTable.userId, user.id));
      res.json(myRequests);
    }
  } catch (error) {
    next(error);
  }
};

export const createRequest = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { type, notes } = z.object({
      type: z.string().min(1),
      notes: z.string().optional()
    }).parse(req.body);

    const [newRequest] = await db.insert(requestsTable).values({
      userId: req.user!.id,
      type,
      notes,
      status: 'pending'
    }).returning();

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'create_request',
      entityType: 'request',
      entityId: newRequest.id
    });

    res.status(201).json(newRequest);
  } catch (error) {
    next(error);
  }
};

export const getRequestById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const [requestData] = await db.select().from(requestsTable).where(eq(requestsTable.id, id));

    if (!requestData) {
      res.status(404).json({ error: 'Request not found' });
      return;
    }

    if (req.user!.role !== 'admin' && requestData.userId !== req.user!.id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    res.json(requestData);
  } catch (error) {
    next(error);
  }
};

export const updateRequestStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const { status, adminNotes } = z.object({
      status: z.enum(['approved', 'rejected']),
      adminNotes: z.string().optional()
    }).parse(req.body);

    const [updated] = await db.update(requestsTable).set({
      status,
      adminNotes,
      reviewedBy: req.user!.id,
      updatedAt: new Date()
    }).where(eq(requestsTable.id, id)).returning();

    if (!updated) {
      res.status(404).json({ error: 'Request not found' });
      return;
    }

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'update_request_status',
      entityType: 'request',
      entityId: id
    });

    await db.insert(notificationsTable).values({
      userId: updated.userId,
      title: 'Request Update',
      message: `Your request (ID: ${updated.id}) has been ${status}.`,
      type: status === 'approved' ? 'success' : 'error'
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};
