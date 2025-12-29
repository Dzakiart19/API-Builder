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
import ytdl from "ytdl-core";
import ffmpeg from "fluent-ffmpeg";
import os from "os";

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

  // YouTube Endpoints
  app.get(api.youtube.info.path, async (req, res) => {
    try {
      const url = req.query.url as string;
      if (!url) return res.status(400).json({ message: "URL is required" });
      
      const info = await ytdl.getInfo(url);
      res.json({
        title: info.videoDetails.title,
        duration: parseInt(info.videoDetails.lengthSeconds),
        thumbnail: info.videoDetails.thumbnail?.thumbnails?.[0]?.url || ""
      });
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to get info" });
    }
  });

  app.get(api.youtube.downloadVideo.path, async (req, res) => {
    try {
      const url = req.query.url as string;
      if (!url) return res.status(400).json({ message: "URL is required" });

      const info = await ytdl.getInfo(url);
      const filename = `${info.videoDetails.title.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50)}.mp4`;
      
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Type', 'video/mp4');

      const stream = ytdl(url, { quality: 'highest' });
      stream.pipe(res);
      
      stream.on('error', (err) => {
        res.status(400).json({ message: err.message || "Download failed" });
      });
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to download" });
    }
  });

  app.get(api.youtube.downloadAudio.path, async (req, res) => {
    try {
      const url = req.query.url as string;
      if (!url) return res.status(400).json({ message: "URL is required" });

      const info = await ytdl.getInfo(url);
      const filename = `${info.videoDetails.title.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50)}.mp3`;
      
      res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
      res.setHeader('Content-Type', 'audio/mpeg');

      const stream = ytdl(url, { quality: 'highestaudio' });
      
      ffmpeg(stream)
        .format('mp3')
        .on('error', (err) => {
          res.status(400).json({ message: err.message || "Conversion failed" });
        })
        .pipe(res, { end: true });
    } catch (err: any) {
      res.status(400).json({ message: err.message || "Failed to download" });
    }
  });

  // Seed from JSON
  (async () => {
    try {
      const count = await db.select({ count: sql`count(*)` }).from(dramas);
      if (Number(count[0].count) === 0) {
        try {
          const dataPath = path.join(process.cwd(), "attached_assets", "extract-data-2025-12-29_(1)_1767017546331.json");
          const raw = await fs.readFile(dataPath, "utf-8");
          const data = JSON.parse(raw);
          
          for (const drama of data.dramas) {
            const dbDrama = await storage.upsertDrama({
              bookId: `drama_${drama.title.replace(/\s+/g, '_').toLowerCase()}`,
              bookName: drama.title,
              coverWap: "",
              chapterCount: drama.episodes ? drama.episodes.length : 0,
              introduction: drama.title,
              playCount: 0,
              categoryName: 'Latest',
              isVip: false,
              isDubIndo: false
            });

            if (drama.episodes) {
              for (const ep of drama.episodes) {
                const streamUrl = ep.mp4_streaming_link && ep.mp4_streaming_link.trim() ? ep.mp4_streaming_link : null;
                await storage.upsertEpisode({
                  dramaId: dbDrama.id,
                  episodeNumber: ep.episode_number,
                  episodeTitle: `Episode ${ep.episode_number}`,
                  streamUrl: streamUrl,
                  isLocked: !streamUrl
                });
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
