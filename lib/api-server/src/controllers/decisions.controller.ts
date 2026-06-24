import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import { decisionsTable, activityLogTable } from '@workspace/db/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

export const getDecisions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = req.user!;
    if (user.role === 'admin') {
      const allDecisions = await db.select().from(decisionsTable);
      res.json(allDecisions);
    } else {
      const publishedDecisions = await db.select().from(decisionsTable).where(eq(decisionsTable.status, 'published'));
      res.json(publishedDecisions);
    }
  } catch (error) {
    next(error);
  }
};

export const createDecision = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, description, implementationDate } = z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      implementationDate: z.string().optional()
    }).parse(req.body);

    const [newDecision] = await db.insert(decisionsTable).values({
      title,
      description,
      implementationDate: implementationDate ? new Date(implementationDate) : null,
      status: 'draft',
      issuedBy: req.user!.id
    }).returning();

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'create_decision',
      entityType: 'decision',
      entityId: newDecision.id
    });

    res.status(201).json(newDecision);
  } catch (error) {
    next(error);
  }
};

export const updateDecisionStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const { status, title, description, implementationDate } = z.object({
      status: z.enum(['draft', 'published', 'archived']).optional(),
      title: z.string().optional(),
      description: z.string().optional(),
      implementationDate: z.string().nullable().optional()
    }).parse(req.body);

    const setData: any = { updatedAt: new Date() };
    if (status) setData.status = status;
    if (title) setData.title = title;
    if (description !== undefined) setData.description = description;
    if (implementationDate !== undefined) setData.implementationDate = implementationDate ? new Date(implementationDate) : null;

    const [updated] = await db.update(decisionsTable)
      .set(setData)
      .where(eq(decisionsTable.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Decision not found' });
      return;
    }

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: status ? `update_decision_status_${status}` : 'update_decision',
      entityType: 'decision',
      entityId: id
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteDecision = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);

    const [deleted] = await db.delete(decisionsTable)
      .where(eq(decisionsTable.id, id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: 'Decision not found' });
      return;
    }

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'delete_decision',
      entityType: 'decision',
      entityId: id
    });

    res.json({ message: 'Decision deleted successfully' });
  } catch (error) {
    next(error);
  }
};

