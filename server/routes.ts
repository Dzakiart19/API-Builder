import type { Express } from "express";
import type { Server } from "http";
import { api } from "@shared/routes";
import { z } from "zod";
import ytdl from "ytdl-core";
import ffmpeg from "fluent-ffmpeg";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Public Messages
  app.get(api.publicMessages.list.path, async (req, res) => {
    res.json(await storage.getPublicMessages());
  });

  // Storage variable for publicMessages (removed dramabox storage)
  const storage = {
    getPublicMessages: async () => {
      return [];
    },
    createPublicMessage: async (msg: any) => {
      return msg;
    }
  };

  app.post(api.publicMessages.create.path, async (req, res) => {
    try {
      const input = api.publicMessages.create.input.parse(req.body);
      res.status(201).json(await storage.createPublicMessage(input));
    } catch (err) {
      if (err instanceof z.ZodError) return res.status(400).json({ message: err.errors[0].message });
      throw err;
    }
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

  return httpServer;
}
