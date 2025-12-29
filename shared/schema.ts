import { pgTable, text, serial, timestamp, integer, boolean, varchar } from "drizzle-orm/pg-core";
import { relations } from "drizzle-orm";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const publicMessages = pgTable("public_messages", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  sender: text("sender").notNull(),
  createdAt: timestamp("created_at").defaultNow(),
});

export const dramas = pgTable("dramas", {
  id: serial("id").primaryKey(),
  bookId: varchar("book_id", { length: 255 }).notNull().unique(),
  bookName: text("book_name").notNull(),
  coverWap: text("cover_wap"),
  chapterCount: integer("chapter_count"),
  introduction: text("introduction"),
  playCount: text("play_count"),
  categoryName: text("category_name"), // "Trending", "VIP", "Dub Indo", etc.
  isVip: boolean("is_vip").default(false),
  isDubIndo: boolean("is_dub_indo").default(false),
  createdAt: timestamp("created_at").defaultNow(),
});

export const episodes = pgTable("episodes", {
  id: serial("id").primaryKey(),
  dramaId: integer("drama_id").references(() => dramas.id),
  episodeNumber: integer("episode_number").notNull(),
  episodeTitle: text("episode_title"),
  streamUrl: text("stream_url"),
  isLocked: boolean("is_locked").default(false),
});

export const dramaRelations = relations(dramas, ({ many }) => ({
  episodes: many(episodes),
}));

export const episodeRelations = relations(episodes, ({ one }) => ({
  drama: one(dramas, {
    fields: [episodes.dramaId],
    references: [dramas.id],
  }),
}));

export const insertPublicMessageSchema = createInsertSchema(publicMessages).omit({ 
  id: true, 
  createdAt: true 
});

export const insertDramaSchema = createInsertSchema(dramas).omit({ id: true, createdAt: true });
export const insertEpisodeSchema = createInsertSchema(episodes).omit({ id: true });

export type PublicMessage = typeof publicMessages.$inferSelect;
export type InsertPublicMessage = z.infer<typeof insertPublicMessageSchema>;
export type Drama = typeof dramas.$inferSelect;
export type Episode = typeof episodes.$inferSelect;
