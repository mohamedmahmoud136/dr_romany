import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import { meetingsTable, meetingAttendeesTable } from '@workspace/db/schema';
import { eq } from 'drizzle-orm';
import { z } from 'zod';

export const getMeetings = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const allMeetings = await db.select().from(meetingsTable);
    res.json(allMeetings);
  } catch (error) {
    next(error);
  }
};

export const createMeeting = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, date, time, location, agenda, attendeeIds } = z.object({
      title: z.string().min(1),
      date: z.string().min(1),
      time: z.string().optional(),
      location: z.string().optional(),
      agenda: z.string().optional(),
      attendeeIds: z.array(z.number())
    }).parse(req.body);

    const [newMeeting] = await db.insert(meetingsTable).values({
      title,
      date,
      time,
      location,
      agenda,
      status: 'scheduled',
      createdBy: req.user!.id
    }).returning();

    if (attendeeIds.length > 0) {
      await db.insert(meetingAttendeesTable).values(
        attendeeIds.map(userId => ({
          meetingId: newMeeting.id,
          userId,
          attended: false
        }))
      );
    }

    res.status(201).json(newMeeting);
  } catch (error) {
    next(error);
  }
};

export const getMeetingById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const [meeting] = await db.select().from(meetingsTable).where(eq(meetingsTable.id, id));

    if (!meeting) {
      res.status(404).json({ error: 'Meeting not found' });
      return;
    }

    const attendees = await db.select().from(meetingAttendeesTable).where(eq(meetingAttendeesTable.meetingId, id));

    res.json({ ...meeting, attendees });
  } catch (error) {
    next(error);
  }
};

export const updateMeeting = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const { status, minutesText } = z.object({
      status: z.enum(['scheduled', 'completed', 'cancelled']).optional(),
      minutesText: z.string().optional()
    }).parse(req.body);

    const updateData: any = {};
    if (status) updateData.status = status;
    if (minutesText !== undefined) {
      updateData.minutesText = minutesText;
      updateData.hasMinutes = !!minutesText;
    }

    const [updated] = await db.update(meetingsTable).set(updateData).where(eq(meetingsTable.id, id)).returning();

    if (!updated) {
      res.status(404).json({ error: 'Meeting not found' });
      return;
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
};
