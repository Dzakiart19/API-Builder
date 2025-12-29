import type { Express } from "express";
import type { Server } from "http";
import { storage } from "./storage";
import { api } from "@shared/routes";
import { z } from "zod";
import fs from "fs/promises";
import path from "path";
import { db } from "./db";
import { dramas } from "@shared/schema";
import { sql } from "drizzle-orm";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Public Messages
  app.get(api.publicMessages.list.path, async (req, res) => {
    res.json(await storage.getPublicMessages());
  });

  app.post(api.publicMessages.create.path, async (req, res) => {
    try {
      const input = api.publicMessages.create.input.parse(req.body);
      res.status(201).json(await storage.createPublicMessage(input));
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
  });

  // DramaBox Endpoints
  app.get(api.dramabox.vip.path, async (req, res) => res.json(await storage.getVipDramas()));
  app.get(api.dramabox.dubIndo.path, async (req, res) => res.json(await storage.getDubIndoDramas()));
  app.get(api.dramabox.random.path, async (req, res) => res.json(await storage.getRandomDrama()));
  app.get(api.dramabox.forYou.path, async (req, res) => res.json(await storage.getDramasByCategory('For You')));
  app.get(api.dramabox.latest.path, async (req, res) => res.json(await storage.getLatestDramas()));
  app.get(api.dramabox.trending.path, async (req, res) => res.json(await storage.getTrendingDramas()));
  app.get(api.dramabox.popularSearch.path, async (req, res) => res.json(await storage.getTrendingDramas()));
  
  app.get(api.dramabox.search.path, async (req, res) => {
    const q = req.query.q as string;
    res.json(await storage.searchDramas(q || ''));
  });

  app.get(api.dramabox.detail.path, async (req, res) => {
    const id = req.query.id as string;
    const detail = await storage.getDramaDetail(id);
    if (!detail) return res.status(404).json({ message: "Drama not found" });
    res.json(detail);
  });

  app.get(api.dramabox.allEpisodes.path, async (req, res) => {
    const dramaId = req.query.dramaId as string;
    const detail = await storage.getDramaDetail(dramaId);
    if (!detail) return res.json([]);
    res.json(await storage.getEpisodes(detail.id));
  });

  app.get(api.dramabox.stats.path, async (req, res) => {
    res.json(await storage.getStats());
  });

  // Seed from JSON
  (async () => {
    try {
      const count = await db.select({ count: sql`count(*)` }).from(dramas);
      if (Number(count[0].count) === 0) {
        try {
          const dataPath = path.join(process.cwd(), "attached_assets", "extract-data-2025-12-29_1767010923148.json");
          const raw = await fs.readFile(dataPath, "utf-8");
          const data = JSON.parse(raw);
          
          for (const cat of data.categories) {
            for (const drama of cat.dramas) {
              const dbDrama = await storage.upsertDrama({
                bookId: drama.bookId,
                bookName: drama.bookName,
                coverWap: drama.coverWap,
                chapterCount: drama.chapterCount,
                introduction: drama.introduction,
                playCount: drama.playCount,
                categoryName: cat.category_name,
                isVip: cat.category_name === 'VIP',
                isDubIndo: cat.category_name.includes('Indo')
              });

              if (drama.episodes) {
                for (const ep of drama.episodes) {
                  await storage.upsertEpisode({
                    dramaId: dbDrama.id,
                    episodeNumber: ep.episode_number,
                    episodeTitle: ep.episode_title,
                    streamUrl: ep.stream_url,
                    isLocked: ep.is_locked
                  });
                }
              }
            }
          }
          console.log("Drama data seeded successfully!");
        } catch (e) {
          console.error("Seeding failed:", e);
        }
      }
    } catch (e) {
      console.error("Checking drama count failed:", e);
    }
  })();

  return httpServer;
}
