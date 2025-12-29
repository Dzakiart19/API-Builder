import type { Express } from "express";
import type { Server } from "http";
import { api } from "@shared/routes";
import { z } from "zod";
import play from "play-dl";
import ffmpeg from "fluent-ffmpeg";
import ytdl from "@distube/ytdl-core";

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Public Messages
  const storage = {
    getPublicMessages: async () => [],
    createPublicMessage: async (msg: any) => msg
  };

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

  // YouTube Endpoints
  app.get(api.youtube.info.path, async (req, res) => {
    try {
      const rawUrl = req.query.url as string;
      const type = req.query.type as string; // 'info', 'video', 'audio'
      
      if (!rawUrl) return res.status(400).json({ message: "URL is required" });
      
      let url = rawUrl;
      try {
        const urlObj = new URL(rawUrl);
        if (urlObj.hostname === 'youtu.be' || urlObj.hostname === 'www.youtu.be') {
          const videoId = urlObj.pathname.substring(1).split('&')[0].split('?')[0];
          url = `https://www.youtube.com/watch?v=${videoId}`;
        } else if (urlObj.hostname.includes('youtube.com')) {
          const videoId = urlObj.searchParams.get('v');
          if (videoId) {
            url = `https://www.youtube.com/watch?v=${videoId}`;
          }
        }
      } catch (e) {}

      if (type === 'video' || type === 'audio') {
        const info = await ytdl.getInfo(url);
        const videoTitle = info.videoDetails.title || "video";
        const filename = videoTitle.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);

        if (type === 'video') {
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.mp4"`);
          res.setHeader('Content-Type', 'video/mp4');
          return ytdl(url, { 
            quality: 'highestvideo', 
            filter: 'audioandvideo',
            requestOptions: {
              headers: {
                'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
                'Accept': '*/*',
                'Accept-Language': 'en-US,en;q=0.9',
                'Connection': 'keep-alive',
              }
            }
          }).on('error', (err) => {
            console.error('ytdl video error:', err);
            if (!res.headersSent) res.status(500).json({ message: "Download failed" });
          }).pipe(res);
        }

        res.setHeader('Content-Disposition', `attachment; filename="${filename}.mp3"`);
        res.setHeader('Content-Type', 'audio/mpeg');
        const stream = ytdl(url, { 
          quality: 'highestaudio',
          filter: 'audioonly',
          requestOptions: {
            headers: {
              'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
              'Accept': '*/*',
              'Accept-Language': 'en-US,en;q=0.9',
              'Connection': 'keep-alive',
            }
          }
        }).on('error', (err) => {
          console.error('ytdl audio error:', err);
          if (!res.headersSent) res.status(500).json({ message: "Download failed" });
        });
        return ffmpeg(stream)
          .format('mp3')
          .on('error', (err) => {
            console.error('FFmpeg error:', err);
            if (!res.headersSent) res.status(500).json({ message: "Conversion failed" });
          })
          .pipe(res, { end: true });
      }

      const info = await play.video_info(url);
      res.json({
        success: true,
        data: {
          title: info.video_details.title,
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
