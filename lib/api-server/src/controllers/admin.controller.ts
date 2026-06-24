import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import { 
  usersTable, 
  studentProfilesTable, 
  facultyProfilesTable, 
  employeeProfilesTable,
  requestsTable,
  complaintsTable,
  reservationsTable,
  votesTable,
  questionBankTable,
  notificationsTable,
  activityLogTable,
  coursesTable,
  enrollmentsTable,
  meetingsTable,
  votingItemsTable
} from '@workspace/db/schema';
import { eq, desc, asc, count, sum, sql, and, gte, lt } from 'drizzle-orm';
import { z } from 'zod';
import bcrypt from 'bcryptjs';

// ── User Management ────────────────────────────────────────────────

export const getUsers = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const users = await db
      .select({
        id: usersTable.id,
        name: usersTable.name,
        email: usersTable.email,
        role: usersTable.role,
        isActive: usersTable.isActive,
        createdAt: usersTable.createdAt,
        updatedAt: usersTable.updatedAt
      })
      .from(usersTable)
      .orderBy(desc(usersTable.createdAt));

    res.json(users);
  } catch (error) {
    next(error);
  }
};

export const createUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { name, email, password, role, studentCode, program, level, gpa, department, specialization, academicRank, position, hireDate } = z.object({
      name: z.string().min(1),
      email: z.string().email(),
      password: z.string().min(6),
      role: z.enum(['visitor', 'student', 'employee', 'faculty', 'admin']),
      studentCode: z.string().optional(),
      program: z.string().optional(),
      level: z.coerce.number().optional(),
      gpa: z.coerce.number().optional(),
      department: z.string().optional(),
      specialization: z.string().optional(),
      academicRank: z.string().optional(),
      position: z.string().optional(),
      hireDate: z.string().optional()
    }).parse(req.body);

    const passwordHash = await bcrypt.hash(password, 10);

    const [newUser] = await db.insert(usersTable).values({
      name,
      email,
      passwordHash,
      role,
      isActive: true
    }).returning();

    if (role === 'student') {
      await db.insert(studentProfilesTable).values({
        userId: newUser.id,
        studentCode: studentCode || `S-${newUser.id}`,
        program,
        level,
        gpa: gpa ? gpa.toString() : null
      });
    } else if (role === 'faculty') {
      await db.insert(facultyProfilesTable).values({
        userId: newUser.id,
        department,
        specialization,
        academicRank
      });
    } else if (role === 'employee') {
      await db.insert(employeeProfilesTable).values({
        userId: newUser.id,
        department,
        position,
        hireDate: hireDate ? new Date(hireDate).toISOString().split('T')[0] : null
      });
    }

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'create_user',
      entityType: 'user',
      entityId: newUser.id
    });

    const { passwordHash: _, ...userWithoutPassword } = newUser;
    res.status(201).json(userWithoutPassword);
  } catch (error) {
    next(error);
  }
};

export const updateUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const updates = z.object({
      name: z.string().optional(),
      email: z.string().email().optional(),
      role: z.enum(['visitor', 'student', 'employee', 'faculty', 'admin']).optional(),
      isActive: z.boolean().optional()
    }).parse(req.body);

    const [updated] = await db.update(usersTable)
      .set({ ...updates, updatedAt: new Date() })
      .where(eq(usersTable.id, id))
      .returning();

    if (!updated) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'update_user',
      entityType: 'user',
      entityId: id
    });

    const { passwordHash, ...userWithoutPassword } = updated;
    res.json(userWithoutPassword);
  } catch (error) {
    next(error);
  }
};

export const toggleUserActive = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);
    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, id));
    
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const [updated] = await db.update(usersTable)
      .set({ isActive: !user.isActive, updatedAt: new Date() })
      .where(eq(usersTable.id, id))
      .returning();

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: updated.isActive ? 'activate_user' : 'deactivate_user',
      entityType: 'user',
      entityId: id
    });

    const { passwordHash, ...userWithoutPassword } = updated;
    res.json(userWithoutPassword);
  } catch (error) {
    next(error);
  }
};

export const deleteUser = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const id = parseInt(req.params.id);

    // Prevent deleting yourself
    if (id === req.user!.id) {
      res.status(400).json({ error: 'Cannot delete your own account' });
      return;
    }

    // Nullify activity_log references (no CASCADE on this FK)
    await db.update(activityLogTable)
      .set({ userId: null })
      .where(eq(activityLogTable.userId, id));

    // Nullify notification references
    await db.delete(notificationsTable).where(eq(notificationsTable.userId, id));

    // Delete profile tables
    await db.delete(studentProfilesTable).where(eq(studentProfilesTable.userId, id));
    await db.delete(facultyProfilesTable).where(eq(facultyProfilesTable.userId, id));
    await db.delete(employeeProfilesTable).where(eq(employeeProfilesTable.userId, id));

    // Nullify request reviewedBy references
    await db.update(requestsTable)
      .set({ reviewedBy: null })
      .where(eq(requestsTable.reviewedBy, id));
    // Delete user's own requests
    await db.delete(requestsTable).where(eq(requestsTable.userId, id));

    // Nullify complaint reviewedBy references
    await db.update(complaintsTable)
      .set({ reviewedBy: null })
      .where(eq(complaintsTable.reviewedBy, id));
    // Delete user's own complaints
    await db.delete(complaintsTable).where(eq(complaintsTable.userId, id));

    // Nullify reservation reviewedBy references
    await db.update(reservationsTable)
      .set({ reviewedBy: null })
      .where(eq(reservationsTable.reviewedBy, id));
    // Delete user's own reservations
    await db.delete(reservationsTable).where(eq(reservationsTable.userId, id));

    const [deleted] = await db.delete(usersTable).where(eq(usersTable.id, id)).returning();
    
    if (!deleted) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'delete_user',
      entityType: 'user',
      entityId: id
    });

    res.json({ message: 'User deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// ── Dashboard Stats ────────────────────────────────────────────────

export const getStats = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const [{ value: totalUsers }] = await db.select({ value: count() }).from(usersTable);
    const [{ value: totalRequests }] = await db.select({ value: count() }).from(requestsTable);
    const [{ value: pendingRequests }] = await db.select({ value: count() }).from(requestsTable).where(eq(requestsTable.status, 'pending'));
    const [{ value: totalComplaints }] = await db.select({ value: count() }).from(complaintsTable);
    const [{ value: pendingComplaints }] = await db.select({ value: count() }).from(complaintsTable).where(eq(complaintsTable.status, 'pending'));
    const [{ value: totalReservations }] = await db.select({ value: count() }).from(reservationsTable);

    res.json({
      totalUsers,
      totalRequests,
      pendingRequests,
      totalComplaints,
      pendingComplaints,
      totalReservations
    });
  } catch (error) {
    next(error);
  }
};

export const getRecentActivity = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const activities = await db
      .select({
        id: activityLogTable.id,
        action: activityLogTable.action,
        entityType: activityLogTable.entityType,
        entityId: activityLogTable.entityId,
        createdAt: activityLogTable.createdAt,
        user: { name: usersTable.name, email: usersTable.email }
      })
      .from(activityLogTable)
      .leftJoin(usersTable, eq(activityLogTable.userId, usersTable.id))
      .orderBy(desc(activityLogTable.createdAt))
      .limit(20);
      
    res.json(activities);
  } catch (error) {
    next(error);
  }
};

// ── Approvals (combined pending items) ─────────────────────────────

export const getApprovals = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Fetch pending requests with user name
    const pendingRequests = await db
      .select({
        id: requestsTable.id,
        title: requestsTable.type,
        description: requestsTable.notes,
        status: requestsTable.status,
        createdAt: requestsTable.createdAt,
        userId: requestsTable.userId,
        userName: usersTable.name,
        userEmail: usersTable.email
      })
      .from(requestsTable)
      .leftJoin(usersTable, eq(requestsTable.userId, usersTable.id))
      .orderBy(desc(requestsTable.createdAt));

    // Fetch pending complaints with user name
    const pendingComplaints = await db
      .select({
        id: complaintsTable.id,
        title: complaintsTable.title,
        description: complaintsTable.description,
        status: complaintsTable.status,
        category: complaintsTable.category,
        createdAt: complaintsTable.createdAt,
        userId: complaintsTable.userId,
        userName: usersTable.name,
        userEmail: usersTable.email
      })
      .from(complaintsTable)
      .leftJoin(usersTable, eq(complaintsTable.userId, usersTable.id))
      .orderBy(desc(complaintsTable.createdAt));

    // Fetch pending reservations with user name
    const pendingReservations = await db
      .select({
        id: reservationsTable.id,
        title: reservationsTable.type,
        description: reservationsTable.purpose,
        status: reservationsTable.status,
        date: reservationsTable.date,
        timeSlot: reservationsTable.timeSlot,
        createdAt: reservationsTable.createdAt,
        userId: reservationsTable.userId,
        userName: usersTable.name,
        userEmail: usersTable.email
      })
      .from(reservationsTable)
      .leftJoin(usersTable, eq(reservationsTable.userId, usersTable.id))
      .orderBy(desc(reservationsTable.createdAt));

    // Combine with type field
    const combined = [
      ...pendingRequests.map(r => ({ ...r, itemType: 'request' as const })),
      ...pendingComplaints.map(c => ({ ...c, itemType: 'complaint' as const })),
      ...pendingReservations.map(r => ({ ...r, itemType: 'reservation' as const }))
    ].sort((a, b) => {
      const dateA = a.createdAt ? new Date(a.createdAt).getTime() : 0;
      const dateB = b.createdAt ? new Date(b.createdAt).getTime() : 0;
      return dateB - dateA;
    });

    res.json(combined);
  } catch (error) {
    next(error);
  }
};

// ── Reports ────────────────────────────────────────────────────────

export const getReportSummary = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    // Requests breakdown
    const [{ value: reqTotal }] = await db.select({ value: count() }).from(requestsTable);
    const [{ value: reqPending }] = await db.select({ value: count() }).from(requestsTable).where(eq(requestsTable.status, 'pending'));
    const [{ value: reqApproved }] = await db.select({ value: count() }).from(requestsTable).where(eq(requestsTable.status, 'approved'));
    const [{ value: reqRejected }] = await db.select({ value: count() }).from(requestsTable).where(eq(requestsTable.status, 'rejected'));

    // Complaints breakdown
    const [{ value: cmpTotal }] = await db.select({ value: count() }).from(complaintsTable);
    const [{ value: cmpPending }] = await db.select({ value: count() }).from(complaintsTable).where(eq(complaintsTable.status, 'pending'));
    const [{ value: cmpUnderReview }] = await db.select({ value: count() }).from(complaintsTable).where(eq(complaintsTable.status, 'under_review'));
    const [{ value: cmpResolved }] = await db.select({ value: count() }).from(complaintsTable).where(eq(complaintsTable.status, 'resolved'));
    const [{ value: cmpClosed }] = await db.select({ value: count() }).from(complaintsTable).where(eq(complaintsTable.status, 'closed'));

    // Reservations breakdown
    const [{ value: resTotal }] = await db.select({ value: count() }).from(reservationsTable);
    const [{ value: resPending }] = await db.select({ value: count() }).from(reservationsTable).where(eq(reservationsTable.status, 'pending'));
    const [{ value: resConfirmed }] = await db.select({ value: count() }).from(reservationsTable).where(eq(reservationsTable.status, 'confirmed'));
    const [{ value: resCancelled }] = await db.select({ value: count() }).from(reservationsTable).where(eq(reservationsTable.status, 'cancelled'));

    // Users breakdown
    const [{ value: usrTotal }] = await db.select({ value: count() }).from(usersTable);
    const [{ value: usrStudents }] = await db.select({ value: count() }).from(usersTable).where(eq(usersTable.role, 'student'));
    const [{ value: usrFaculty }] = await db.select({ value: count() }).from(usersTable).where(eq(usersTable.role, 'faculty'));
    const [{ value: usrEmployees }] = await db.select({ value: count() }).from(usersTable).where(eq(usersTable.role, 'employee'));
    const [{ value: usrAdmins }] = await db.select({ value: count() }).from(usersTable).where(eq(usersTable.role, 'admin'));
    const [{ value: usrActive }] = await db.select({ value: count() }).from(usersTable).where(eq(usersTable.isActive, true));
    const [{ value: usrInactive }] = await db.select({ value: count() }).from(usersTable).where(eq(usersTable.isActive, false));

    // Meetings breakdown
    const [{ value: mtgTotal }] = await db.select({ value: count() }).from(meetingsTable);
    const [{ value: mtgScheduled }] = await db.select({ value: count() }).from(meetingsTable).where(eq(meetingsTable.status, 'scheduled'));
    const [{ value: mtgCompleted }] = await db.select({ value: count() }).from(meetingsTable).where(eq(meetingsTable.status, 'completed'));
    const [{ value: mtgCancelled }] = await db.select({ value: count() }).from(meetingsTable).where(eq(meetingsTable.status, 'cancelled'));

    // Voting breakdown
    const [{ value: voteTotal }] = await db.select({ value: count() }).from(votingItemsTable);
    const [{ value: voteOpen }] = await db.select({ value: count() }).from(votingItemsTable).where(eq(votingItemsTable.status, 'open'));
    const [{ value: voteClosed }] = await db.select({ value: count() }).from(votingItemsTable).where(eq(votingItemsTable.status, 'closed'));

    res.json({
      requests: { total: reqTotal, pending: reqPending, approved: reqApproved, rejected: reqRejected },
      complaints: { total: cmpTotal, pending: cmpPending, under_review: cmpUnderReview, resolved: cmpResolved, closed: cmpClosed },
      reservations: { total: resTotal, pending: resPending, confirmed: resConfirmed, cancelled: resCancelled },
      users: { total: usrTotal, students: usrStudents, faculty: usrFaculty, employees: usrEmployees, admins: usrAdmins, active: usrActive, inactive: usrInactive },
      meetings: { total: mtgTotal, scheduled: mtgScheduled, completed: mtgCompleted, cancelled: mtgCancelled },
      voting: { total: voteTotal, open: voteOpen, closed: voteClosed }
    });
  } catch (error) {
    next(error);
  }
};

export const getReportActivity = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const activities = await db
      .select({
        id: activityLogTable.id,
        action: activityLogTable.action,
        entityType: activityLogTable.entityType,
        entityId: activityLogTable.entityId,
        createdAt: activityLogTable.createdAt,
        userName: usersTable.name,
        userEmail: usersTable.email
      })
      .from(activityLogTable)
      .leftJoin(usersTable, eq(activityLogTable.userId, usersTable.id))
      .orderBy(desc(activityLogTable.createdAt))
      .limit(50);

    res.json(activities);
  } catch (error) {
    next(error);
  }
};

export const getRequestsByType = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await db
      .select({
        type: requestsTable.type,
        count: count()
      })
      .from(requestsTable)
      .groupBy(requestsTable.type)
      .orderBy(desc(count()));

    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getComplaintsByCategory = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const result = await db
      .select({
        category: complaintsTable.category,
        count: count()
      })
      .from(complaintsTable)
      .groupBy(complaintsTable.category)
      .orderBy(desc(count()));

    res.json(result);
  } catch (error) {
    next(error);
  }
};

export const getAllCourses = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const courses = await db.select({
      id: coursesTable.id,
      code: coursesTable.code,
      name: coursesTable.name,
      creditHours: coursesTable.creditHours,
      department: coursesTable.department,
      semester: coursesTable.semester,
      facultyName: usersTable.name,
      enrollmentsCount: count(enrollmentsTable.id)
    })
    .from(coursesTable)
    .leftJoin(usersTable, eq(usersTable.id, coursesTable.createdBy))
    .leftJoin(enrollmentsTable, eq(enrollmentsTable.courseId, coursesTable.id))
    .groupBy(coursesTable.id, usersTable.name);

    res.json(courses);
  } catch (error) {
    next(error);
  }
};

export const enrollStudent = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { studentId, courseId, semester } = z.object({
      studentId: z.number().int(),
      courseId: z.number().int(),
      semester: z.string().min(1)
    }).parse(req.body);

    const [enrollment] = await db.insert(enrollmentsTable).values({
      studentId,
      courseId,
      semester,
      status: 'enrolled'
    }).returning();

    // Log the enrollment action
    await db.insert(activityLogTable).values({
      userId: req.user!.id,
      action: 'ENROLL_STUDENT',
      details: `Enrolled student ${studentId} into course ${courseId} for ${semester}`,
      ipAddress: req.ip || req.connection.remoteAddress || 'unknown'
    });

    res.status(201).json(enrollment);
  } catch (error) {
    next(error);
  }
};
