import { pgTable, serial, integer, timestamp, pgEnum, unique } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { votingItemsTable } from "./voting-items";
import { usersTable } from "./users";

export const voteChoiceEnum = pgEnum("vote_choice", [
  "for",
  "against",
  "abstain",
]);

export const votesTable = pgTable(
  "votes",
  {
    id: serial("id").primaryKey(),
    votingItemId: integer("voting_item_id")
      .references(() => votingItemsTable.id, { onDelete: "cascade" })
      .notNull(),
    userId: integer("user_id")
      .references(() => usersTable.id)
      .notNull(),
    vote: voteChoiceEnum("vote").notNull(),
    createdAt: timestamp("created_at").defaultNow(),
  },
  (table) => [
    unique("unique_vote_per_user").on(table.votingItemId, table.userId),
  ],
);

export const insertVoteSchema = createInsertSchema(votesTable).omit({ id: true, createdAt: true });
export type InsertVote = z.infer<typeof insertVoteSchema>;
export type Vote = typeof votesTable.$inferSelect;
