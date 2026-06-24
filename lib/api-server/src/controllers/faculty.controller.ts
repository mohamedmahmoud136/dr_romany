import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import { 
  meetingsTable,
  meetingAttendeesTable,
  votingItemsTable,
  votesTable,
  questionBankTable,
  usersTable,
  studentProfilesTable,
  coursesTable,
  enrollmentsTable
} from '@workspace/db/schema';
import { eq, count, and, desc, notExists, sql } from 'drizzle-orm';

export const getFacultyStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    if (!req.user || req.user.role !== 'faculty') {
      res.status(403).json({ error: 'Access denied' });
      return;
    }
    
    const userId = req.user.id;

    const [{ value: meetingsCount }] = await db.select({ value: count() }).from(meetingAttendeesTable).where(eq(meetingAttendeesTable.userId, userId));
    
    const upcomingMeetingsResult = await db.select({ value: count() })
      .from(meetingsTable)
      .leftJoin(meetingAttendeesTable, eq(meetingAttendeesTable.meetingId, meetingsTable.id))
      .where(and(eq(meetingAttendeesTable.userId, userId), eq(meetingsTable.status, 'scheduled')));
    const upcomingMeetings = upcomingMeetingsResult[0]?.value || 0;

    const [{ value: votingItemsCount }] = await db.select({ value: count() }).from(votingItemsTable).where(eq(votingItemsTable.status, 'open'));
    
    const pendingVotesQuery = await db.select({ value: count() })
      .from(votingItemsTable)
      .where(
        and(
          eq(votingItemsTable.status, 'open'),
          notExists(
            db.select().from(votesTable).where(and(eq(votesTable.votingItemId, votingItemsTable.id), eq(votesTable.userId, userId)))
          )
        )
      );
    const pendingVotes = pendingVotesQuery[0]?.value || 0;

    const [{ value: questionsCount }] = await db.select({ value: count() }).from(questionBankTable).where(eq(questionBankTable.createdBy, userId));

    const recentMeetings = await db.select({
      id: meetingsTable.id,
      title: meetingsTable.title,
      date: meetingsTable.date,
      time: meetingsTable.time,
      location: meetingsTable.location,
      status: meetingsTable.status
    }).from(meetingsTable)
      .leftJoin(meetingAttendeesTable, eq(meetingAttendeesTable.meetingId, meetingsTable.id))
      .where(and(eq(meetingAttendeesTable.userId, userId), eq(meetingsTable.status, 'scheduled')))
      .orderBy(meetingsTable.date)
      .limit(3);

    const activeVotingItems = await db.select({
      id: votingItemsTable.id,
      title: votingItemsTable.title,
      deadline: votingItemsTable.deadline

    }).from(votingItemsTable).where(eq(votingItemsTable.status, 'open')).orderBy(desc(votingItemsTable.createdAt)).limit(3);

    const facultyCourses = await db.select({
      id: coursesTable.id
    }).from(coursesTable).where(eq(coursesTable.createdBy, userId));

    const courseIds = facultyCourses.map(c => c.id);
    let gradesDist: any[] = [];
    let attendanceDist: any[] = [];

    if (courseIds.length > 0) {
      const enrollments = await db.select({
        grade: enrollmentsTable.grade,
        attendance: enrollmentsTable.attendancePercentage
      }).from(enrollmentsTable)
      .where(and(sql`${enrollmentsTable.courseId} IN ${courseIds}`, eq(enrollmentsTable.status, 'completed')));
      
      const gradeCounts: Record<string, number> = {};
      let gt90 = 0;
      let lt90 = 0;

      enrollments.forEach(e => {
        if (e.grade) {
          gradeCounts[e.grade] = (gradeCounts[e.grade] || 0) + 1;
        }
        if (e.attendance) {
          const num = Number(e.attendance);
          if (num >= 90) gt90++;
          else lt90++;
        }
      });

      gradesDist = Object.entries(gradeCounts).map(([grade, count]) => ({ grade, count }));
      attendanceDist = [
        { name: ">90%", value: gt90, fill: "hsl(var(--chart-3))" },
        { name: "<90%", value: lt90, fill: "hsl(var(--chart-5))" }
      ];
    } else {
      attendanceDist = [
        { name: ">90%", value: 0, fill: "hsl(var(--chart-3))" },
        { name: "<90%", value: 0, fill: "hsl(var(--chart-5))" }
      ];
    }

    res.json({
      meetingsCount,
      upcomingMeetings,
      votingItemsCount,
      pendingVotes,
      questionsCount,
      recentMeetings,
      activeVotingItems,
      gradesDist,
      attendanceDist
    });
  } catch (error) {
    next(error);
  }
};

export const getFacultyStudents = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const students = await db
      .select({
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
        studentCode: studentProfilesTable.studentCode,
        program: studentProfilesTable.program,
        level: studentProfilesTable.level,
        gpa: studentProfilesTable.gpa,
        attendancePercentage: studentProfilesTable.attendancePercentage,
        status: studentProfilesTable.status
      })
      .from(usersTable)
      .innerJoin(studentProfilesTable, eq(studentProfilesTable.userId, usersTable.id))
      .where(and(eq(usersTable.role, 'student'), eq(usersTable.isActive, true)));

    res.json(students);
  } catch (error) {
    next(error);
  }
};
