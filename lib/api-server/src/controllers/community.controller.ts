import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import {
  announcementsTable,
  postsTable,
  trainingCoursesTable,
  activityLogTable,
  usersTable,
} from '@workspace/db/schema';
import { eq, desc, asc, sql } from 'drizzle-orm';
import { z } from 'zod';

// ── Announcements ──────────────────────────────────────────────────

export const getAnnouncements = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const announcements = await db
      .select({
        id: announcementsTable.id,
        title: announcementsTable.title,
        content: announcementsTable.content,
        type: announcementsTable.type,
        isPinned: announcementsTable.isPinned,
        createdBy: announcementsTable.createdBy,
        createdAt: announcementsTable.createdAt,
        updatedAt: announcementsTable.updatedAt,
        authorName: usersTable.name,
      })
      .from(announcementsTable)
      .leftJoin(usersTable, eq(announcementsTable.createdBy, usersTable.id))
      .orderBy(desc(announcementsTable.isPinned), desc(announcementsTable.createdAt));

    res.json(announcements);
  } catch (error) {
    next(error);
  }
};

export const createAnnouncement = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = z.object({
      title: z.string().min(1),
      content: z.string().min(1),
      type: z.enum(['news', 'announcement', 'event']).optional(),
      isPinned: z.boolean().optional(),
    }).parse(req.body);

    const [created] = await db.insert(announcementsTable).values({
      title: data.title,
      content: data.content,
      type: data.type || 'announcement',
      isPinned: data.isPinned || false,
      createdBy: req.user!.id,
    }).returning();

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'create_announcement',
      entityType: 'announcement',
      entityId: created.id,
    });

    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
};

export const updateAnnouncement = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const data = z.object({
      title: z.string().min(1).optional(),
      content: z.string().min(1).optional(),
      type: z.enum(['news', 'announcement', 'event']).optional(),
      isPinned: z.boolean().optional(),
    }).parse(req.body);

    const updateValues: Record<string, any> = { updatedAt: new Date() };
    if (data.title !== undefined) updateValues.title = data.title;
    if (data.content !== undefined) updateValues.content = data.content;
    if (data.type !== undefined) updateValues.type = data.type;
    if (data.isPinned !== undefined) updateValues.isPinned = data.isPinned;

    const [updated] = await db.update(announcementsTable)
      .set(updateValues)
      .where(eq(announcementsTable.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Announcement not found' });
      return;
    }

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'update_announcement',
      entityType: 'announcement',
      entityId: id,
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteAnnouncement = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);

    const [deleted] = await db.delete(announcementsTable)
      .where(eq(announcementsTable.id, id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: 'Announcement not found' });
      return;
    }

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'delete_announcement',
      entityType: 'announcement',
      entityId: id,
    });

    res.json({ message: 'Announcement deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ── Forum Posts ─────────────────────────────────────────────────────

export const getPosts = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const posts = await db
      .select({
        id: postsTable.id,
        title: postsTable.title,
        content: postsTable.content,
        category: postsTable.category,
        isPinned: postsTable.isPinned,
        viewsCount: postsTable.viewsCount,
        createdBy: postsTable.createdBy,
        createdAt: postsTable.createdAt,
        updatedAt: postsTable.updatedAt,
        authorName: usersTable.name,
      })
      .from(postsTable)
      .leftJoin(usersTable, eq(postsTable.createdBy, usersTable.id))
      .orderBy(desc(postsTable.isPinned), desc(postsTable.createdAt));

    res.json(posts);
  } catch (error) {
    next(error);
  }
};

export const getPostById = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);

    // Increment views count
    await db.update(postsTable)
      .set({ viewsCount: sql`${postsTable.viewsCount} + 1` })
      .where(eq(postsTable.id, id));

    const [post] = await db
      .select({
        id: postsTable.id,
        title: postsTable.title,
        content: postsTable.content,
        category: postsTable.category,
        isPinned: postsTable.isPinned,
        viewsCount: postsTable.viewsCount,
        createdBy: postsTable.createdBy,
        createdAt: postsTable.createdAt,
        updatedAt: postsTable.updatedAt,
        authorName: usersTable.name,
      })
      .from(postsTable)
      .leftJoin(usersTable, eq(postsTable.createdBy, usersTable.id))
      .where(eq(postsTable.id, id));

    if (!post) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }

    res.json(post);
  } catch (error) {
    next(error);
  }
};

export const createPost = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = z.object({
      title: z.string().min(1),
      content: z.string().min(1),
      category: z.string().optional(),
      isPinned: z.boolean().optional(),
    }).parse(req.body);

    const [created] = await db.insert(postsTable).values({
      title: data.title,
      content: data.content,
      category: data.category || null,
      isPinned: data.isPinned || false,
      createdBy: req.user!.id,
    }).returning();

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'create_post',
      entityType: 'post',
      entityId: created.id,
    });

    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
};

export const updatePost = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const data = z.object({
      title: z.string().min(1).optional(),
      content: z.string().min(1).optional(),
      category: z.string().optional(),
      isPinned: z.boolean().optional(),
    }).parse(req.body);

    const updateValues: Record<string, any> = { updatedAt: new Date() };
    if (data.title !== undefined) updateValues.title = data.title;
    if (data.content !== undefined) updateValues.content = data.content;
    if (data.category !== undefined) updateValues.category = data.category;
    if (data.isPinned !== undefined) updateValues.isPinned = data.isPinned;

    const [updated] = await db.update(postsTable)
      .set(updateValues)
      .where(eq(postsTable.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'update_post',
      entityType: 'post',
      entityId: id,
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deletePost = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);

    const [deleted] = await db.delete(postsTable)
      .where(eq(postsTable.id, id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: 'Post not found' });
      return;
    }

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'delete_post',
      entityType: 'post',
      entityId: id,
    });

    res.json({ message: 'Post deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ── Training Courses ────────────────────────────────────────────────

export const getTrainingCourses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const courses = await db
      .select({
        id: trainingCoursesTable.id,
        title: trainingCoursesTable.title,
        description: trainingCoursesTable.description,
        instructorName: trainingCoursesTable.instructorName,
        durationHours: trainingCoursesTable.durationHours,
        seatsAvailable: trainingCoursesTable.seatsAvailable,
        startDate: trainingCoursesTable.startDate,
        endDate: trainingCoursesTable.endDate,
        location: trainingCoursesTable.location,
        category: trainingCoursesTable.category,
        status: trainingCoursesTable.status,
        createdBy: trainingCoursesTable.createdBy,
        createdAt: trainingCoursesTable.createdAt,
        authorName: usersTable.name,
      })
      .from(trainingCoursesTable)
      .leftJoin(usersTable, eq(trainingCoursesTable.createdBy, usersTable.id))
      .orderBy(asc(trainingCoursesTable.startDate));

    res.json(courses);
  } catch (error) {
    next(error);
  }
};

export const createTrainingCourse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const data = z.object({
      title: z.string().min(1),
      description: z.string().optional(),
      instructorName: z.string().optional(),
      durationHours: z.coerce.number().int().optional(),
      seatsAvailable: z.coerce.number().int().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      location: z.string().optional(),
      category: z.string().optional(),
      status: z.enum(['upcoming', 'ongoing', 'completed']).optional(),
    }).parse(req.body);

    const [created] = await db.insert(trainingCoursesTable).values({
      title: data.title,
      description: data.description || null,
      instructorName: data.instructorName || null,
      durationHours: data.durationHours || null,
      seatsAvailable: data.seatsAvailable || null,
      startDate: data.startDate || null,
      endDate: data.endDate || null,
      location: data.location || null,
      category: data.category || null,
      status: data.status || 'upcoming',
      createdBy: req.user!.id,
    }).returning();

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'create_training_course',
      entityType: 'training_course',
      entityId: created.id,
    });

    res.status(201).json(created);
  } catch (error) {
    next(error);
  }
};

export const updateTrainingCourse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const data = z.object({
      title: z.string().min(1).optional(),
      description: z.string().optional(),
      instructorName: z.string().optional(),
      durationHours: z.coerce.number().int().optional(),
      seatsAvailable: z.coerce.number().int().optional(),
      startDate: z.string().optional(),
      endDate: z.string().optional(),
      location: z.string().optional(),
      category: z.string().optional(),
      status: z.enum(['upcoming', 'ongoing', 'completed']).optional(),
    }).parse(req.body);

    const updateValues: Record<string, any> = {};
    if (data.title !== undefined) updateValues.title = data.title;
    if (data.description !== undefined) updateValues.description = data.description;
    if (data.instructorName !== undefined) updateValues.instructorName = data.instructorName;
    if (data.durationHours !== undefined) updateValues.durationHours = data.durationHours;
    if (data.seatsAvailable !== undefined) updateValues.seatsAvailable = data.seatsAvailable;
    if (data.startDate !== undefined) updateValues.startDate = data.startDate;
    if (data.endDate !== undefined) updateValues.endDate = data.endDate;
    if (data.location !== undefined) updateValues.location = data.location;
    if (data.category !== undefined) updateValues.category = data.category;
    if (data.status !== undefined) updateValues.status = data.status;

    const [updated] = await db.update(trainingCoursesTable)
      .set(updateValues)
      .where(eq(trainingCoursesTable.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'Training course not found' });
      return;
    }

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'update_training_course',
      entityType: 'training_course',
      entityId: id,
    });

    res.json(updated);
  } catch (error) {
    next(error);
  }
};

export const deleteTrainingCourse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);

    const [deleted] = await db.delete(trainingCoursesTable)
      .where(eq(trainingCoursesTable.id, id))
      .returning();

    if (!deleted) {
      res.status(404).json({ error: 'Training course not found' });
      return;
    }

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'delete_training_course',
      entityType: 'training_course',
      entityId: id,
    });

    res.json({ message: 'Training course deleted successfully' });
  } catch (error) {
    next(error);
  }
};
