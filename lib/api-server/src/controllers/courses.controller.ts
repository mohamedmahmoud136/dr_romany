import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import { coursesTable, enrollmentsTable, usersTable, studentProfilesTable } from '@workspace/db/schema';
import { eq, count, and } from 'drizzle-orm';
import { z } from 'zod';

export const getCourses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const user = req.user!;
    let courses;

    if (user.role === 'admin') {
      courses = await db.select({
        id: coursesTable.id,
        code: coursesTable.code,
        name: coursesTable.name,
        creditHours: coursesTable.creditHours,
        department: coursesTable.department,
        semester: coursesTable.semester,
        facultyName: usersTable.name,
        enrollmentCount: count(enrollmentsTable.id)
      })
      .from(coursesTable)
      .leftJoin(usersTable, eq(usersTable.id, coursesTable.createdBy))
      .leftJoin(enrollmentsTable, eq(enrollmentsTable.courseId, coursesTable.id))
      .groupBy(coursesTable.id, usersTable.name);
    } else if (user.role === 'faculty') {
      courses = await db.select({
        id: coursesTable.id,
        code: coursesTable.code,
        name: coursesTable.name,
        creditHours: coursesTable.creditHours,
        department: coursesTable.department,
        semester: coursesTable.semester,
        enrollmentCount: count(enrollmentsTable.id)
      })
      .from(coursesTable)
      .leftJoin(enrollmentsTable, eq(enrollmentsTable.courseId, coursesTable.id))
      .where(eq(coursesTable.createdBy, user.id))
      .groupBy(coursesTable.id);
    } else {
      res.status(403).json({ error: 'Access denied' });
      return;
    }

    res.json(courses);
  } catch (error) {
    next(error);
  }
};

export const createCourse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { code, name, creditHours, department, semester } = z.object({
      code: z.string().min(1),
      name: z.string().min(1),
      creditHours: z.number().int().default(3),
      department: z.string().optional(),
      semester: z.string().optional()
    }).parse(req.body);

    const [newCourse] = await db.insert(coursesTable).values({
      code,
      name,
      creditHours,
      department,
      semester,
      createdBy: req.user!.id
    }).returning();

    res.status(201).json(newCourse);
  } catch (error) {
    next(error);
  }
};

export const getCourseStudents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const courseId = parseInt(req.params.id);
    
    // Verify ownership
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId));
    if (!course) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }
    if (course.createdBy !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    const students = await db.select({
      id: enrollmentsTable.id,
      studentId: usersTable.id,
      studentName: usersTable.name,
      studentCode: studentProfilesTable.studentCode,
      grade: enrollmentsTable.grade,
      gradePoints: enrollmentsTable.gradePoints,
      attendancePercentage: enrollmentsTable.attendancePercentage,
      status: enrollmentsTable.status
    })
    .from(enrollmentsTable)
    .innerJoin(usersTable, eq(usersTable.id, enrollmentsTable.studentId))
    .innerJoin(studentProfilesTable, eq(studentProfilesTable.userId, usersTable.id))
    .where(eq(enrollmentsTable.courseId, courseId));

    res.json(students);
  } catch (error) {
    next(error);
  }
};

export const updateGrades = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const courseId = parseInt(req.params.id);
    const { grades } = z.object({
      grades: z.array(z.object({
        studentId: z.number().int(),
        grade: z.string().nullable().optional(),
        gradePoints: z.number().nullable().optional(),
        attendancePercentage: z.number().nullable().optional()
      }))
    }).parse(req.body);

    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId));
    if (!course || (course.createdBy !== req.user!.id && req.user!.role !== 'admin')) {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    // Upsert grades
    for (const g of grades) {
      await db.update(enrollmentsTable).set({
        grade: g.grade,
        gradePoints: g.gradePoints ? String(g.gradePoints) : null,
        attendancePercentage: g.attendancePercentage ? String(g.attendancePercentage) : null
      }).where(and(eq(enrollmentsTable.courseId, courseId), eq(enrollmentsTable.studentId, g.studentId)));
    }

    res.json({ message: 'Grades updated successfully' });
  } catch (error) {
    next(error);
  }
};

export const deleteCourse = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const courseId = parseInt(req.params.id);
    const [course] = await db.select().from(coursesTable).where(eq(coursesTable.id, courseId));
    
    if (!course) {
      res.status(404).json({ error: 'Course not found' });
      return;
    }
    
    if (course.createdBy !== req.user!.id && req.user!.role !== 'admin') {
      res.status(403).json({ error: 'Forbidden' });
      return;
    }

    await db.delete(coursesTable).where(eq(coursesTable.id, courseId));
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    next(error);
  }
};
