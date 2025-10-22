import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp, jsonb, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

// Notes table - stores transcribed notes with AI summaries
export const notes = pgTable("notes", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  sourceType: text("source_type").notNull(), // 'audio', 'youtube', 'text'
  sourceUrl: text("source_url"), // YouTube URL or file path
  transcript: text("transcript").notNull(),
  summary: text("summary"),
  keyPoints: text("key_points").array(),
  actionItems: text("action_items").array(),
  timestamps: jsonb("timestamps"), // Array of {time: number, text: string}
  duration: integer("duration"), // in seconds
  createdAt: timestamp("created_at").defaultNow().notNull(),
  updatedAt: timestamp("updated_at").defaultNow().notNull(),
});

export const insertNoteSchema = createInsertSchema(notes).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
});

export type InsertNote = z.infer<typeof insertNoteSchema>;
export type Note = typeof notes.$inferSelect;

// Transcription request schema for API
export const transcriptionRequestSchema = z.object({
  sourceType: z.enum(['audio', 'youtube', 'text']),
  sourceUrl: z.string().optional(),
  text: z.string().optional(),
});

export type TranscriptionRequest = z.infer<typeof transcriptionRequestSchema>;

// Summary response schema
export const summaryResponseSchema = z.object({
  summary: z.string(),
  keyPoints: z.array(z.string()),
  actionItems: z.array(z.string()),
});

export type SummaryResponse = z.infer<typeof summaryResponseSchema>;
