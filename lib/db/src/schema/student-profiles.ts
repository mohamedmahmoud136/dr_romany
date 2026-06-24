import { pgTable, serial, integer, varchar, decimal, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const studentStatusEnum = pgEnum("student_status", [
  "active",
  "at_risk",
  "suspended",
  "graduated",
]);

export const studentProfilesTable = pgTable("student_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => usersTable.id, { onDelete: "cascade" })
    .unique()
    .notNull(),
  studentCode: varchar("student_code", { length: 50 }).unique().notNull(),
  program: varchar("program", { length: 255 }),
  level: integer("level"),
  gpa: decimal("gpa", { precision: 3, scale: 2 }),
  attendancePercentage: decimal("attendance_percentage", { precision: 5, scale: 2 }),
  status: studentStatusEnum("status").default("active"),
});

export const insertStudentProfileSchema = createInsertSchema(studentProfilesTable).omit({ id: true });
export type InsertStudentProfile = z.infer<typeof insertStudentProfileSchema>;
export type StudentProfile = typeof studentProfilesTable.$inferSelect;
