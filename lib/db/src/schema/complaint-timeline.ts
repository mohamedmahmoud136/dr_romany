import { pgTable, serial, integer, varchar, text, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { complaintsTable } from "./complaints";
import { usersTable } from "./users";

export const complaintTimelineTable = pgTable("complaint_timeline", {
  id: serial("id").primaryKey(),
  complaintId: integer("complaint_id")
    .references(() => complaintsTable.id, { onDelete: "cascade" })
    .notNull(),
  event: varchar("event", { length: 255 }).notNull(),
  description: text("description"),
  createdBy: integer("created_by").references(() => usersTable.id),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertComplaintTimelineSchema = createInsertSchema(complaintTimelineTable).omit({ id: true, createdAt: true });
export type InsertComplaintTimeline = z.infer<typeof insertComplaintTimelineSchema>;
export type ComplaintTimeline = typeof complaintTimelineTable.$inferSelect;
