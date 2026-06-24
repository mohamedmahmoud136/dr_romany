import { Request, Response, NextFunction } from 'express';
import { db } from '@workspace/db';
import { usersTable, studentProfilesTable, facultyProfilesTable, employeeProfilesTable, activityLogTable } from '@workspace/db/schema';
import { eq } from 'drizzle-orm';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { z } from 'zod';

export const login = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const { identifier, password } = z.object({
      identifier: z.string(),
      password: z.string()
    }).parse(req.body);

    let [user] = await db.select().from(usersTable).where(eq(usersTable.email, identifier));
    
    if (!user) {
      const [studentProfile] = await db.select().from(studentProfilesTable).where(eq(studentProfilesTable.studentCode, identifier));
      if (studentProfile) {
        [user] = await db.select().from(usersTable).where(eq(usersTable.id, studentProfile.userId));
      }
    }

    if (!user) {
      const [employeeProfile] = await db.select().from(employeeProfilesTable).where(eq(employeeProfilesTable.position, identifier));
      if (employeeProfile) {
        [user] = await db.select().from(usersTable).where(eq(usersTable.id, employeeProfile.userId));
      }
    }

    if (!user || !user.isActive) {
      res.status(401).json({ error: 'Invalid credentials or inactive user' });
      return;
    }

    const isValid = await bcrypt.compare(password, user.passwordHash);
    if (!isValid) {
      res.status(401).json({ error: 'Invalid credentials' });
      return;
    }

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET as string,
      { expiresIn: '7d' }
    );

    await db.insert(activityLogTable).values({
      userId: user.id,
      action: 'login',
      entityType: 'user',
      entityId: user.id
    });

    const { passwordHash, ...userWithoutPassword } = user;
    res.json({ token, user: userWithoutPassword });
  } catch (error) {
    next(error);
  }
};

export const logout = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user?.id;
    if (userId) {
      await db.insert(activityLogTable).values({
        userId,
        action: 'logout',
        entityType: 'user',
        entityId: userId
      });
    }
    res.status(200).json({ message: 'Logged out successfully' });
  } catch (error) {
    next(error);
  }
};

export const getMe = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;

    const [user] = await db.select().from(usersTable).where(eq(usersTable.id, userId));
    if (!user) {
      res.status(404).json({ error: 'User not found' });
      return;
    }

    const { passwordHash, ...userData } = user;
    let profile = null;

    if (user.role === 'student') {
      const [studentProfile] = await db.select().from(studentProfilesTable).where(eq(studentProfilesTable.userId, userId));
      profile = studentProfile || null;
    } else if (user.role === 'faculty') {
      const [facultyProfile] = await db.select().from(facultyProfilesTable).where(eq(facultyProfilesTable.userId, userId));
      profile = facultyProfile || null;
    } else if (user.role === 'employee') {
      const [employeeProfile] = await db.select().from(employeeProfilesTable).where(eq(employeeProfilesTable.userId, userId));
      profile = employeeProfile || null;
    }

    res.json({ ...userData, profile });
  } catch (error) {
    next(error);
  }
};

export const updateProfile = async (req: Request, res: Response, next: NextFunction): Promise<void> => {
  try {
    const userId = req.user!.id;
    const { name, phone, department, specialization, academicRank, facultyCode } = z.object({
      name: z.string().optional(),
      phone: z.string().optional(),
      department: z.string().optional(),
      specialization: z.string().optional(),
      academicRank: z.string().optional(),
      facultyCode: z.string().optional(),
    }).parse(req.body);

    await db.transaction(async (tx) => {
      // Update users table
      if (name !== undefined || phone !== undefined) {
        const userUpdates: any = { updatedAt: new Date() };
        if (name !== undefined) userUpdates.name = name;
        if (phone !== undefined) userUpdates.phone = phone;
        
        await tx.update(usersTable)
          .set(userUpdates)
          .where(eq(usersTable.id, userId));
      }

      // Update specific profile tables based on user role
      if (req.user!.role === 'faculty' && (department !== undefined || specialization !== undefined || academicRank !== undefined || facultyCode !== undefined)) {
        const profileUpdates: any = {};
        if (department !== undefined) profileUpdates.department = department;
        if (specialization !== undefined) profileUpdates.specialization = specialization;
        if (academicRank !== undefined) profileUpdates.academicRank = academicRank;
        if (facultyCode !== undefined) profileUpdates.facultyCode = facultyCode;

        if (Object.keys(profileUpdates).length > 0) {
          await tx.insert(facultyProfilesTable)
            .values({ userId, ...profileUpdates })
            .onConflictDoUpdate({
              target: facultyProfilesTable.userId,
              set: profileUpdates
            });
        }
      }
    });

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    next(error);
  }
};
