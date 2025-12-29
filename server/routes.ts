import type { Express } from "express";
import type { Server } from "http";
import { api } from "@shared/routes";
import { z } from "zod";
import play from "play-dl";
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
      const type = req.query.type as string; // 'info', 'video', 'audio'
      
      if (!url) return res.status(400).json({ message: "URL is required" });
      
      const info = await play.video_info(url);
      const videoTitle = info.video_details.title;
      const filename = videoTitle.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);

      // Log the request
      console.log(`YouTube Download Request: URL=${url}, Type=${type}`);

      // If requesting download, stream the file
      if (type === 'video') {
        res.setHeader('Content-Disposition', `attachment; filename="${filename}.mp4"`);
        res.setHeader('Content-Type', 'video/mp4');
        try {
          const stream = await play.stream(url, { quality: 18 });
          return stream.pipe(res);
        } catch (err) {
          if (!res.headersSent) {
            res.status(400).json({ message: err instanceof Error ? err.message : "Download failed" });
          }
        }
        return;
      }
      
      if (type === 'audio') {
        res.setHeader('Content-Disposition', `attachment; filename="${filename}.mp3"`);
        res.setHeader('Content-Type', 'audio/mpeg');
        try {
          const stream = await play.stream(url, { quality: 'highestaudio' });
          return ffmpeg(stream)
            .format('mp3')
            .on('error', (err) => {
              if (!res.headersSent) {
                res.status(400).json({ message: err.message || "Conversion failed" });
              }
            })
            .pipe(res, { end: true });
        } catch (err) {
          if (!res.headersSent) {
            res.status(400).json({ message: err instanceof Error ? err.message : "Download failed" });
          }
        }
        return;
      }
      
      // Default: return info JSON
      res.json({
        success: true,
        data: {
          title: videoTitle,
          videoId: info.video_details.id,
          duration: info.video_details.durationInSec,
          thumbnail: info.video_details.thumbnails?.[0]?.url || "",
          downloadUrl: {
            video: `${req.protocol}://${req.get('host')}/api/youtube/info?url=${encodeURIComponent(url)}&type=video`,
            audio: `${req.protocol}://${req.get('host')}/api/youtube/info?url=${encodeURIComponent(url)}&type=audio`
          }
        }
      });
    } catch (err: any) {
      res.status(400).json({ success: false, message: err.message || "Failed to get info" });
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

      const stream = ytdl(url, { quality: 18 });
      
      stream.on('error', (err) => {
        console.error('Stream error:', err);
        if (!res.headersSent) {
          res.status(400).json({ message: err.message || "Download failed" });
        }
      });
      
      stream.pipe(res);
    } catch (err: any) {
      console.error('Download video error:', err);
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

      stream.on('error', (err) => {
        console.error('Audio stream error:', err);
        if (!res.headersSent) {
          res.status(400).json({ message: err.message || "Download failed" });
        }
      });
      
      ffmpeg(stream)
        .format('mp3')
        .on('error', (err) => {
          console.error('FFmpeg error:', err);
          if (!res.headersSent) {
            res.status(400).json({ message: err.message || "Conversion failed" });
          }
        })
        .pipe(res, { end: true });
    } catch (err: any) {
      console.error('Download audio error:', err);
      res.status(400).json({ message: err.message || "Failed to download" });
    }
  });

  return httpServer;
}
