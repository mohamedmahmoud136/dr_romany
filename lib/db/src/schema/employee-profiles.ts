import { pgTable, serial, integer, varchar, date } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const employeeProfilesTable = pgTable("employee_profiles", {
  id: serial("id").primaryKey(),
  userId: integer("user_id")
    .references(() => usersTable.id, { onDelete: "cascade" })
    .unique()
    .notNull(),
  department: varchar("department", { length: 255 }),
  position: varchar("position", { length: 255 }),
  hireDate: date("hire_date"),
});

export const insertEmployeeProfileSchema = createInsertSchema(employeeProfilesTable).omit({ id: true });
export type InsertEmployeeProfile = z.infer<typeof insertEmployeeProfileSchema>;
export type EmployeeProfile = typeof employeeProfilesTable.$inferSelect;
