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
      const urlParam = req.query.url as string;
      const type = (req.query.type as string) || "audio";

      if (!urlParam || !urlParam.startsWith("http")) {
        return res.status(400).json({
          success: false,
          message: "Invalid or missing YouTube URL"
        });
      }

      // Decode the URL first
      const cleanUrl = decodeURIComponent(urlParam);
      console.log("Download Request", { url: cleanUrl, type });

      const info = await play.video_info(cleanUrl);
      const videoTitle = info.video_details?.title || "video";
      const filename = videoTitle.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);
      
      if (type === 'video') {
        res.setHeader('Content-Disposition', `attachment; filename="${filename}.mp4"`);
        res.setHeader('Content-Type', 'video/mp4');
        const stream = await play.stream(cleanUrl);
        if (!stream || !stream.stream) throw new Error("Stream not available");
        return stream.stream.pipe(res);
      }
      
      if (type === 'audio') {
        res.setHeader('Content-Disposition', `attachment; filename="${filename}.mp3"`);
        res.setHeader('Content-Type', 'audio/mpeg');
        const stream = await play.stream(cleanUrl, { quality: 1 }); // quality 1 is usually highest audio in play-dl
        if (!stream || !stream.stream) throw new Error("Stream not available");
        return ffmpeg(stream.stream)
          .format('mp3')
          .on('error', (err) => {
            console.error('FFmpeg error:', err);
            if (!res.headersSent) {
              res.status(500).json({ message: "Conversion failed" });
            }
          })
          .pipe(res, { end: true });
      }
      
      res.json({
        success: true,
        data: {
          title: videoTitle,
          videoId: info.video_details.id,
          duration: info.video_details.durationInSec,
          thumbnail: info.video_details.thumbnails?.[0]?.url || "",
          downloadUrl: {
            video: `${req.protocol}://${req.get('host')}/api/youtube/info?url=${encodeURIComponent(cleanUrl)}&type=video`,
            audio: `${req.protocol}://${req.get('host')}/api/youtube/info?url=${encodeURIComponent(cleanUrl)}&type=audio`
          }
        }
      });
    } catch (err: any) {
      console.error('YouTube API error:', err);
      res.status(400).json({ success: false, message: err.message || "Failed to process request" });
    }
  });

  return httpServer;
}
