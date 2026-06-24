import { pgTable, serial, integer, varchar, text, date, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const trainingCourseStatusEnum = pgEnum("training_course_status", [
  "upcoming",
  "ongoing",
  "completed",
]);

export const trainingCoursesTable = pgTable("training_courses", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  instructorName: varchar("instructor_name", { length: 255 }),
  durationHours: integer("duration_hours"),
  seatsAvailable: integer("seats_available"),
  startDate: date("start_date"),
  endDate: date("end_date"),
  location: varchar("location", { length: 255 }),
  category: varchar("category", { length: 100 }),
  status: trainingCourseStatusEnum("status").default("upcoming"),
  createdBy: integer("created_by")
    .references(() => usersTable.id)
    .notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertTrainingCourseSchema = createInsertSchema(trainingCoursesTable).omit({ id: true, createdAt: true });
export type InsertTrainingCourse = z.infer<typeof insertTrainingCourseSchema>;
export type TrainingCourse = typeof trainingCoursesTable.$inferSelect;
