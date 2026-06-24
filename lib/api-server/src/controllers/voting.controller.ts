import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import { votingItemsTable, votesTable } from '@workspace/db/schema';
import { eq, sql } from 'drizzle-orm';
import { z } from 'zod';

export const getVotingItems = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const items = await db.select().from(votingItemsTable);
    res.json(items);
  } catch (error) {
    next(error);
  }
};

export const createVotingItem = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { title, description, deadline } = z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      deadline: z.string().optional() // expects ISO string
    }).parse(req.body);

    const [newItem] = await db.insert(votingItemsTable).values({
      title,
      description,
      deadline: deadline ? new Date(deadline) : null,
      status: 'open',
      createdBy: req.user!.id
    }).returning();

    res.status(201).json(newItem);
  } catch (error) {
    next(error);
  }
};

export const getVotingItemById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const [item] = await db.select().from(votingItemsTable).where(eq(votingItemsTable.id, id));

    if (!item) {
      res.status(404).json({ error: 'Voting item not found' });
      return;
    }

    const voteCounts = await db.select({
      vote: votesTable.vote,
      count: sql<number>`cast(count(${votesTable.id}) as int)`
    })
    .from(votesTable)
    .where(eq(votesTable.votingItemId, id))
    .groupBy(votesTable.vote);

    res.json({ ...item, results: voteCounts });
  } catch (error) {
    next(error);
  }
};

export const castVote = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const votingItemId = parseInt(req.params.id);
    const { vote } = z.object({
      vote: z.enum(['for', 'against', 'abstain'])
    }).parse(req.body);

    // Drizzle handles the unique constraint error, but we could also check manually
    const [existingVote] = await db.select()
      .from(votesTable)
      .where(sql`${votesTable.votingItemId} = ${votingItemId} AND ${votesTable.userId} = ${req.user!.id}`);

    if (existingVote) {
      res.status(400).json({ error: 'You have already voted on this item' });
      return;
    }

    const [newVote] = await db.insert(votesTable).values({
      votingItemId,
      userId: req.user!.id,
      vote
    }).returning();

    res.status(201).json(newVote);
  } catch (error) {
    next(error);
  }
};
