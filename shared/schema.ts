import { pgTable, text, serial, timestamp } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const publicMessages = pgTable("public_messages", {
  id: serial("id").primaryKey(),
  content: text("content").notNull(),
  sender: text("sender").notNull(), // Nama pengirim (opsional/bebas)
  createdAt: timestamp("created_at").defaultNow(),
});

export const insertPublicMessageSchema = createInsertSchema(publicMessages).omit({ 
  id: true, 
  createdAt: true 
});

export type PublicMessage = typeof publicMessages.$inferSelect;
export type InsertPublicMessage = z.infer<typeof insertPublicMessageSchema>;
