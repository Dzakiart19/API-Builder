import { db } from "./db";
import {
  publicMessages,
  type InsertPublicMessage,
  type PublicMessage
} from "@shared/schema";

export interface IStorage {
  getPublicMessages(): Promise<PublicMessage[]>;
  createPublicMessage(message: InsertPublicMessage): Promise<PublicMessage>;
}

export class DatabaseStorage implements IStorage {
  async getPublicMessages(): Promise<PublicMessage[]> {
    return await db.select().from(publicMessages).orderBy(publicMessages.createdAt);
  }

  async createPublicMessage(insertMessage: InsertPublicMessage): Promise<PublicMessage> {
    const [message] = await db
      .insert(publicMessages)
      .values(insertMessage)
      .returning();
    return message;
  }
}

export const storage = new DatabaseStorage();
