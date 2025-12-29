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
      const rawUrl = req.query.url as string;
      const type = req.query.type as string; // 'info', 'video', 'audio'
      
      if (!rawUrl) return res.status(400).json({ message: "URL is required" });
      
      // Clean up the URL - handle short URLs and query params
      let url = rawUrl;
      try {
        const urlObj = new URL(rawUrl);
        // Special handling for youtu.be short URLs
        if (urlObj.hostname === 'youtu.be' || urlObj.hostname === 'www.youtu.be') {
          const videoId = urlObj.pathname.substring(1).split('&')[0].split('?')[0];
          url = `https://www.youtube.com/watch?v=${videoId}`;
        } else if (urlObj.hostname.includes('youtube.com')) {
          const videoId = urlObj.searchParams.get('v');
          if (videoId) {
            url = `https://www.youtube.com/watch?v=${videoId}`;
          }
        }
      } catch (e) {
        // If not a valid URL, play.video_info might still handle it or throw
      }

      console.log(`Processing YouTube URL: ${url}`);
      const info = await play.video_info(url);
      const videoTitle = info.video_details?.title || "video";
      const filename = videoTitle.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);
      
      console.log(`YouTube Download Request: URL=${url}, Type=${type}`);
      
      if (type === 'video') {
        res.setHeader('Content-Disposition', `attachment; filename="${filename}.mp4"`);
        res.setHeader('Content-Type', 'video/mp4');
        // Passing the URL string directly instead of quality object to avoid play-dl internal URL validation issues
        const stream = await play.stream(url); 
        stream.stream.on('error', (err) => {
          console.error('Stream error:', err);
          if (!res.headersSent) {
            res.status(500).json({ message: "Download failed" });
          }
        });
        return stream.stream.pipe(res);
      }
      
      if (type === 'audio') {
        res.setHeader('Content-Disposition', `attachment; filename="${filename}.mp3"`);
        res.setHeader('Content-Type', 'audio/mpeg');
        // Removing the quality option as it seems to cause issues in some play-dl versions when combined with certain URLs
        const stream = await play.stream(url); 
        if (!stream || !stream.stream) {
          throw new Error("Failed to create audio stream");
        }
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
            video: `${req.protocol}://${req.get('host')}/api/youtube/info?url=${encodeURIComponent(url)}&type=video`,
            audio: `${req.protocol}://${req.get('host')}/api/youtube/info?url=${encodeURIComponent(url)}&type=audio`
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
