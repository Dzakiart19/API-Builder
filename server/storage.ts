import { db } from "./db";
import {
  publicMessages, dramas, episodes,
  type InsertPublicMessage, type PublicMessage,
  type Drama, type Episode
} from "@shared/schema";
import { eq, ilike, sql, or } from "drizzle-orm";

export interface IStorage {
  getPublicMessages(): Promise<PublicMessage[]>;
  createPublicMessage(message: InsertPublicMessage): Promise<PublicMessage>;
  
  // DramaBox methods
  getDramasByCategory(category: string): Promise<Drama[]>;
  getVipDramas(): Promise<Drama[]>;
  getDubIndoDramas(): Promise<Drama[]>;
  getRandomDrama(): Promise<Drama | undefined>;
  getLatestDramas(): Promise<Drama[]>;
  getTrendingDramas(): Promise<Drama[]>;
  searchDramas(query: string): Promise<Drama[]>;
  getDramaDetail(bookId: string): Promise<(Drama & { episodes: Episode[] }) | undefined>;
  getEpisodes(dramaId: number): Promise<Episode[]>;
  getStats(): Promise<{ totalDramas: number; totalEpisodes: number; dramasWithEpisodes: number }>;
  
  // Seeding
  upsertDrama(drama: any): Promise<Drama>;
  upsertEpisode(episode: any): Promise<void>;
}

export class DatabaseStorage implements IStorage {
  async getPublicMessages(): Promise<PublicMessage[]> {
    return await db.select().from(publicMessages).orderBy(publicMessages.createdAt);
  }

  async createPublicMessage(insertMessage: InsertPublicMessage): Promise<PublicMessage> {
    const [message] = await db.insert(publicMessages).values(insertMessage).returning();
    return message;
  }

  async getDramasByCategory(category: string): Promise<Drama[]> {
    return await db.select().from(dramas).where(eq(dramas.categoryName, category));
  }

  async getVipDramas(): Promise<Drama[]> {
    return await db.select().from(dramas).where(eq(dramas.isVip, true));
  }

  async getDubIndoDramas(): Promise<Drama[]> {
    return await db.select().from(dramas).where(eq(dramas.isDubIndo, true));
  }

  async getRandomDrama(): Promise<Drama | undefined> {
    const [drama] = await db.select().from(dramas).orderBy(sql`RANDOM()`).limit(1);
    return drama;
  }

  async getLatestDramas(): Promise<Drama[]> {
    return await db.select().from(dramas).orderBy(dramas.createdAt).limit(20);
  }

  async getTrendingDramas(): Promise<Drama[]> {
    return await db.select().from(dramas).where(eq(dramas.categoryName, 'Trending')).limit(20);
  }

  async searchDramas(query: string): Promise<Drama[]> {
    return await db.select().from(dramas).where(
      or(
        ilike(dramas.bookName, `%${query}%`),
        ilike(dramas.introduction, `%${query}%`)
      )
    );
  }

  async getDramaDetail(bookId: string): Promise<(Drama & { episodes: Episode[] }) | undefined> {
    const drama = await db.query.dramas.findFirst({
      where: eq(dramas.bookId, bookId),
      with: { episodes: true }
    });
    return drama;
  }

  async getEpisodes(dramaId: number): Promise<Episode[]> {
    return await db.select().from(episodes).where(eq(episodes.dramaId, dramaId)).orderBy(episodes.episodeNumber);
  }

  async upsertDrama(dramaData: any): Promise<Drama> {
    const [existing] = await db.select().from(dramas).where(eq(dramas.bookId, dramaData.bookId));
    if (existing) return existing;
    const [inserted] = await db.insert(dramas).values(dramaData).returning();
    return inserted;
  }

  async upsertEpisode(episodeData: any): Promise<void> {
    await db.insert(episodes).values(episodeData);
  }

  async getStats(): Promise<{ totalDramas: number; totalEpisodes: number; dramasWithEpisodes: number }> {
    const result = await db.execute(sql`
      SELECT 
        (SELECT COUNT(*) FROM dramas) as total_dramas,
        (SELECT COUNT(*) FROM episodes) as total_episodes,
        (SELECT COUNT(DISTINCT drama_id) FROM episodes) as dramas_with_episodes
    `);
    const row = (result.rows as any[])[0];
    return {
      totalDramas: parseInt(row.total_dramas || 0),
      totalEpisodes: parseInt(row.total_episodes || 0),
      dramasWithEpisodes: parseInt(row.dramas_with_episodes || 0),
    };
  }
}

export const storage = new DatabaseStorage();
