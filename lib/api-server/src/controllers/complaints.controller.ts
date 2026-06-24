import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import { complaintsTable, complaintTimelineTable, activityLogTable, notificationsTable } from '@workspace/db/schema';
import { eq, desc } from 'drizzle-orm';
import { z } from 'zod';

export const getComplaints = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = req.user!;
    if (user.role === 'admin') {
      const allComplaints = await db.select().from(complaintsTable);
      res.json(allComplaints);
    } else {
      const myComplaints = await db.select().from(complaintsTable).where(eq(complaintsTable.userId, user.id));
      res.json(myComplaints);
    }
  } catch (error) {
    next(error);
  }
};

export const createComplaint = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, description, category } = z.object({
      title: z.string().min(1),
      description: z.string().min(1),
      category: z.string().optional()
    }).parse(req.body);

    const [newComplaint] = await db.insert(complaintsTable).values({
      userId: req.user!.id,
      title,
      description,
      category,
      status: 'pending'
    }).returning();

    await db.insert(complaintTimelineTable).values({
      complaintId: newComplaint.id,
      event: 'Created',
      description: 'Complaint submitted',
      createdBy: req.user!.id
    });

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'create_complaint',
      entityType: 'complaint',
      entityId: newComplaint.id
    });

    res.status(201).json(newComplaint);
  } catch (error) {
    next(error);
  }
};

export const getComplaintById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const [complaint] = await db.select().from(complaintsTable).where(eq(complaintsTable.id, id));

    if (!complaint) {
      res.status(404).json({ error: 'Complaint not found' });
      return;
    }

    if (req.user!.role !== 'admin' && complaint.userId !== req.user!.id) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const timeline = await db.select()
      .from(complaintTimelineTable)
      .where(eq(complaintTimelineTable.complaintId, id))
      .orderBy(desc(complaintTimelineTable.createdAt));

    res.json({ ...complaint, timeline });
  } catch (error) {
    next(error);
  }
};

export const updateComplaintStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const { status, description } = z.object({
      status: z.enum(['under_review', 'resolved', 'closed']),
      description: z.string().optional()
    }).parse(req.body);

    const [updated] = await db.update(complaintsTable).set({
      status,
      reviewedBy: req.user!.id,
      updatedAt: new Date()
    }).where(eq(complaintsTable.id, id)).returning();

    if (!updated) {
      res.status(404).json({ error: 'Complaint not found' });
      return;
    }

    await db.insert(complaintTimelineTable).values({
      complaintId: id,
      event: `Status updated to ${status}`,
      description: description || `Admin updated status to ${status}`,
      createdBy: req.user!.id
    });

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'update_complaint_status',
      entityType: 'complaint',
      entityId: id
    });

    await db.insert(notificationsTable).values({
      userId: updated.userId,
      title: 'Complaint Update',
      message: `Your complaint (ID: ${updated.id}) is now ${status}.`,
      type: status === 'resolved' ? 'success' : 'info'
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};
