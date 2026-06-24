import { pgTable, serial, integer, varchar, text, timestamp, pgEnum, jsonb } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod/v4";
import { usersTable } from "./users";

export const questionTypeEnum = pgEnum("question_type", [
  "mcq",
  "essay",
  "true_false",
]);

export const difficultyEnum = pgEnum("difficulty", [
  "easy",
  "medium",
  "hard",
]);

export const questionBankTable = pgTable("question_bank", {
  id: serial("id").primaryKey(),
  createdBy: integer("created_by")
    .references(() => usersTable.id)
    .notNull(),
  subject: varchar("subject", { length: 255 }).notNull(),
  questionText: text("question_text").notNull(),
  questionType: questionTypeEnum("question_type").notNull(),
  difficulty: difficultyEnum("difficulty").default("medium"),
  answer: text("answer"),
  options: jsonb("options"), // Array of options for MCQ
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const insertQuestionSchema = createInsertSchema(questionBankTable).omit({ id: true, createdAt: true, updatedAt: true });
export type InsertQuestion = z.infer<typeof insertQuestionSchema>;
export type Question = typeof questionBankTable.$inferSelect;
