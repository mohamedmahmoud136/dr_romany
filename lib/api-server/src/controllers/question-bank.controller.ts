import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import { questionBankTable } from '@workspace/db/schema';
import { eq, and } from 'drizzle-orm';
import { z } from 'zod';

export const getQuestions = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const myQuestions = await db.select().from(questionBankTable).where(eq(questionBankTable.createdBy, req.user!.id));
    res.json(myQuestions);
  } catch (error) {
    next(error);
  }
};

export const createQuestion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { subject, questionText, questionType, difficulty, answer, options } = z.object({
      subject: z.string().min(1),
      questionText: z.string().min(1),
      questionType: z.enum(['mcq', 'essay', 'true_false']),
      difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
      answer: z.string().optional(),
      options: z.any().optional()
    }).parse(req.body);

    const [newQuestion] = await db.insert(questionBankTable).values({
      createdBy: req.user!.id,
      subject,
      questionText,
      questionType,
      difficulty,
      answer,
      options
    }).returning();

    res.status(201).json(newQuestion);
  } catch (error) {
    next(error);
  }
};

export const updateQuestion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const updates = z.object({
      subject: z.string().optional(),
      questionText: z.string().optional(),
      questionType: z.enum(['mcq', 'essay', 'true_false']).optional(),
      difficulty: z.enum(['easy', 'medium', 'hard']).optional(),
      answer: z.string().optional(),
      options: z.any().optional()
    }).parse(req.body);

    const [updated] = await db.update(questionBankTable)
      .set({ ...updates, updatedAt: new Date() })
      .where(and(eq(questionBankTable.id, id), eq(questionBankTable.createdBy, req.user!.id)))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Question not found or unauthorized' });
      return;
    }

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteQuestion = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const [deleted] = await db.delete(questionBankTable)
      .where(and(eq(questionBankTable.id, id), eq(questionBankTable.createdBy, req.user!.id)))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: 'Question not found or unauthorized' });
      return;
    }

    res.json({ message: 'Question deleted successfully' });
  } catch (error) {
    next(error);
  }
};

export const createQuestionsBulk = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const questions = z.array(z.object({
      subject: z.string().min(1),
      questionText: z.string().min(1),
      questionType: z.enum(['mcq', 'essay', 'true_false']),
      difficulty: z.enum(['easy', 'medium', 'hard']).optional().default('medium'),
      answer: z.string().optional(),
      options: z.any().optional()
    })).parse(req.body);

    if (questions.length === 0) {
      res.status(400).json({ error: 'No questions provided' });
      return;
    }

    const valuesToInsert = questions.map(q => ({
      ...q,
      createdBy: req.user!.id
    }));

    const inserted = await db.insert(questionBankTable).values(valuesToInsert).returning();

    res.status(201).json({ message: `Successfully inserted ${inserted.length} questions`, inserted });
  } catch (error) {
    next(error);
  }
};
