import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import { reservationsTable, activityLogTable } from '@workspace/db/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

export const getReservations = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = req.user!;
    if (user.role === 'admin') {
      const allRes = await db.select().from(reservationsTable);
      res.json(allRes);
    } else {
      const myRes = await db.select().from(reservationsTable).where(eq(reservationsTable.userId, user.id));
      res.json(myRes);
    }
  } catch (error) {
    next(error);
  }
};

export const createReservation = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { type, date, timeSlot, purpose, capacity } = z.object({
      type: z.string().min(1),
      date: z.string().min(1),
      timeSlot: z.string().min(1),
      purpose: z.string().optional(),
      capacity: z.number().int().optional()
    }).parse(req.body);

    const [newRes] = await db.insert(reservationsTable).values({
      userId: req.user!.id,
      type,
      date,
      timeSlot,
      purpose,
      capacity,
      status: 'pending'
    }).returning();

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'create_reservation',
      entityType: 'reservation',
      entityId: newRes.id
    });

    res.status(201).json(newRes);
  } catch (error) {
    next(error);
  }
};

export const updateReservationStatus = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const { status } = z.object({
      status: z.enum(['confirmed', 'cancelled'])
    }).parse(req.body);

    const [reservation] = await db.select().from(reservationsTable).where(eq(reservationsTable.id, id));

    if (!reservation) {
      res.status(404).json({ error: 'Reservation not found' });
      return;
    }

    const user = req.user!;
    const canAdminUpdate = user.role === 'admin';
    const canCancelOwn = status === 'cancelled' && reservation.userId === user.id;

    if (!canAdminUpdate && !canCancelOwn) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const [updated] = await db.update(reservationsTable).set({
      status,
      reviewedBy: user.id
    }).where(eq(reservationsTable.id, id)).returning();

    res.json(updated);
  } catch (error) {
    next(error);
  }
};
