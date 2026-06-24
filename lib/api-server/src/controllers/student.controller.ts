import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import { 
  requestsTable,
  complaintsTable,
  reservationsTable,
  enrollmentsTable,
  coursesTable,
  usersTable
} from '@workspace/db/schema';
import { eq, count, and, desc, sql } from 'drizzle-orm';

export const getStudentStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'student') {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    
    const userId = req.user.id;

    const [{ value: requestsCount }] = await db.select({ value: count() }).from(requestsTable).where(eq(requestsTable.userId, userId));
    const [{ value: pendingRequests }] = await db.select({ value: count() }).from(requestsTable).where(and(eq(requestsTable.userId, userId), eq(requestsTable.status, 'pending')));
    
    const [{ value: complaintsCount }] = await db.select({ value: count() }).from(complaintsTable).where(eq(complaintsTable.userId, userId));
    const [{ value: pendingComplaints }] = await db.select({ value: count() }).from(complaintsTable).where(and(eq(complaintsTable.userId, userId), eq(complaintsTable.status, 'pending')));
    
    const [{ value: reservationsCount }] = await db.select({ value: count() }).from(reservationsTable).where(eq(reservationsTable.userId, userId));
    const [{ value: upcomingReservations }] = await db.select({ value: count() }).from(reservationsTable).where(and(eq(reservationsTable.userId, userId), eq(reservationsTable.status, 'confirmed')));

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

    const enrollments = await db.select({
      gradePoints: enrollmentsTable.gradePoints,
      status: enrollmentsTable.status,
      courseCode: coursesTable.code,
      courseName: coursesTable.name,
      grade: enrollmentsTable.grade,
      attendancePercentage: enrollmentsTable.attendancePercentage,
      semester: enrollmentsTable.semester
    }).from(enrollmentsTable)
    .innerJoin(coursesTable, eq(coursesTable.id, enrollmentsTable.courseId))
    .where(eq(enrollmentsTable.studentId, userId));

    const currentCourses = enrollments.filter(e => e.status === 'enrolled').length;
    const completedCourses = enrollments.filter(e => e.status === 'completed').length;
    
    const gradedCourses = enrollments.filter(e => e.gradePoints !== null);
    const gpaFromGrades = gradedCourses.length > 0 
      ? gradedCourses.reduce((sum, e) => sum + Number(e.gradePoints), 0) / gradedCourses.length 
      : 0;

    res.json({
      requestsCount,
      pendingRequests,
      complaintsCount,
      pendingComplaints,
      reservationsCount,
      upcomingReservations,
      recentRequests,
      recentComplaints,
      currentCourses,
      completedCourses,
      gpaFromGrades: Number(gpaFromGrades.toFixed(2)),
      courseList: enrollments
    });
  } catch (error) {
    next(error);
  }
};

export const getStudentCourses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const enrollments = await db.select({
      id: enrollmentsTable.id,
      courseId: coursesTable.id,
      code: coursesTable.code,
      name: coursesTable.name,
      creditHours: coursesTable.creditHours,
      facultyName: usersTable.name,
      grade: enrollmentsTable.grade,
      gradePoints: enrollmentsTable.gradePoints,
      attendancePercentage: enrollmentsTable.attendancePercentage,
      semester: enrollmentsTable.semester,
      status: enrollmentsTable.status
    }).from(enrollmentsTable)
    .innerJoin(coursesTable, eq(coursesTable.id, enrollmentsTable.courseId))
    .leftJoin(usersTable, eq(usersTable.id, coursesTable.createdBy))
    .where(eq(enrollmentsTable.studentId, req.user!.id));

    res.json(enrollments);
  } catch (error) {
    next(error);
  }
};
