import { pgTable, serial, integer, varchar } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const facultyProfilesTable = pgTable("faculty_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => usersTable.id, { onDelete: "cascade" })
    .unique()
    .notNull(),
  facultyCode: varchar("faculty_code", { length: 50 }),
  department: varchar("department", { length: 255 }),
  specialization: varchar("specialization", { length: 255 }),
  academicRank: varchar("academic_rank", { length: 100 }),
});

export const insertFacultyProfileSchema = createInsertSchema(facultyProfilesTable).omit({ id: true });
export type InsertFacultyProfile = z.infer<typeof insertFacultyProfileSchema>;
export type FacultyProfile = typeof facultyProfilesTable.$inferSelect;
