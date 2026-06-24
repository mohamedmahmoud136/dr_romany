import { pgTable, serial, integer, varchar, text, timestamp, pgEnum } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const votingStatusEnum = pgEnum("voting_status", [
  "open",
  "closed",
]);

export const votingItemsTable = pgTable("voting_items", {
  id: serial("id").primaryKey(),
  title: varchar("title", { length: 255 }).notNull(),
  description: text("description"),
  status: votingStatusEnum("status").default("open"),
  deadline: timestamp("deadline"),
  createdBy: integer("created_by")
    .references(() => usersTable.id)
    .notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertVotingItemSchema = createInsertSchema(votingItemsTable).omit({ id: true, createdAt: true });
export type InsertVotingItem = z.infer<typeof insertVotingItemSchema>;
export type VotingItem = typeof votingItemsTable.$inferSelect;
