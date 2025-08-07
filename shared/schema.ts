import { sql } from "drizzle-orm";
import { pgTable, text, varchar, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const meetings = pgTable("meetings", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  details: text("details").notNull(),
  author: text("author").notNull(),
  time: timestamp("time").notNull().defaultNow(),
});

export const helpRequests = pgTable("help_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  details: text("details").notNull(),
  author: text("author").notNull(),
  time: timestamp("time").notNull().defaultNow(),
});

export const news = pgTable("news", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  title: text("title").notNull(),
  details: text("details").notNull(),
  author: text("author").notNull(),
  time: timestamp("time").notNull().defaultNow(),
});

export const chatMessages = pgTable("chat_messages", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  chatId: text("chat_id").notNull(),
  chatType: text("chat_type").notNull(), // 'meeting' or 'help'
  user: text("user").notNull(),
  text: text("text").notNull(),
  time: timestamp("time").notNull().defaultNow(),
});

export const insertMeetingSchema = createInsertSchema(meetings).omit({
  id: true,
  time: true,
});

export const insertHelpRequestSchema = createInsertSchema(helpRequests).omit({
  id: true,
  time: true,
});

export const insertNewsSchema = createInsertSchema(news).omit({
  id: true,
  time: true,
});

export const insertChatMessageSchema = createInsertSchema(chatMessages).omit({
  id: true,
  time: true,
});

export type InsertMeeting = z.infer<typeof insertMeetingSchema>;
export type Meeting = typeof meetings.$inferSelect;

export type InsertHelpRequest = z.infer<typeof insertHelpRequestSchema>;
export type HelpRequest = typeof helpRequests.$inferSelect;

export type InsertNews = z.infer<typeof insertNewsSchema>;
export type News = typeof news.$inferSelect;

export type InsertChatMessage = z.infer<typeof insertChatMessageSchema>;
export type ChatMessage = typeof chatMessages.$inferSelect;

export interface CaptchaSession {
  answer: number;
  expires: number;
}

export interface AppData {
  meetings: Meeting[];
  helpRequests: HelpRequest[];
  news: News[];
  meetingChats: Record<string, ChatMessage[]>;
  helpChats: Record<string, ChatMessage[]>;
}
