import { pgTable, serial, integer, varchar, decimal, timestamp, pgEnum, unique } from "drizzle-orm/pg-core";
import { usersTable } from "./users";
import { coursesTable } from "./courses";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";

export const enrollmentStatusEnum = pgEnum("enrollment_status", [
  "enrolled",
  "completed",
  "dropped",
]);

export const enrollmentsTable = pgTable("enrollments", {
  id: serial("id").primaryKey(),
  studentId: integer("student_id").references(() => usersTable.id, { onDelete: "cascade" }),
  courseId: integer("course_id").references(() => coursesTable.id, { onDelete: "cascade" }),
  grade: varchar("grade", { length: 5 }),
  gradePoints: decimal("grade_points", { precision: 3, scale: 2 }),
  attendancePercentage: decimal("attendance_percentage", { precision: 5, scale: 2 }),
  semester: varchar("semester", { length: 50 }),
  status: enrollmentStatusEnum("status").default("enrolled"),
  createdAt: timestamp("created_at").defaultNow(),
}, (table) => {
  return {
    studentCourseSemesterUnique: unique("student_course_semester_unique").on(table.studentId, table.courseId, table.semester),
  };
});

export const insertEnrollmentSchema = createInsertSchema(enrollmentsTable).omit({ id: true, createdAt: true });
export type InsertEnrollment = z.infer<typeof insertEnrollmentSchema>;
export type Enrollment = typeof enrollmentsTable.$inferSelect;
