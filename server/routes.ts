import type { Express } from "express";
import type { Server } from "http";
import { api } from "@shared/routes";
import { z } from "zod";
import YTDlpWrapModule from "yt-dlp-wrap";

const YTDlpWrap = (YTDlpWrapModule as any).default || YTDlpWrapModule;
const ytDlp = new YTDlpWrap();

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
        const info: any = await ytDlp.getVideoInfo(url);
        const videoTitle = info.title || "video";
        const filename = videoTitle.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);

        if (type === 'video') {
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.mp4"`);
          res.setHeader('Content-Type', 'video/mp4');
          const stream = ytDlp.execStream([
            url,
            "-f", "bestvideo[ext=mp4][height<=1080]+bestaudio[ext=m4a]/best[ext=mp4]/best",
            "--no-check-certificates",
            "--user-agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
            "--referer", "https://www.youtube.com/",
            "--force-ipv4",
            "--no-playlist",
            "--extractor-args", "youtube:player_client=web_embedded,web"
          ]);
          stream.on('error', (err: any) => {
            console.error('yt-dlp video error:', err);
            if (!res.headersSent) res.status(500).json({ success: false, message: "YouTube blocked the download (403). Try again later." });
          });
          return stream.pipe(res);
        }

        res.setHeader('Content-Disposition', `attachment; filename="${filename}.mp3"`);
        res.setHeader('Content-Type', 'audio/mpeg');
        const stream = ytDlp.execStream([
          url,
          "-f", "bestaudio/best",
          "--extract-audio",
          "--audio-format", "mp3",
          "--audio-quality", "0",
          "--no-check-certificates",
          "--user-agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/119.0.0.0 Safari/537.36",
          "--referer", "https://www.youtube.com/",
          "--force-ipv4",
          "--no-playlist",
          "--extractor-args", "youtube:player_client=web_embedded,web",
          "-o", "-"
        ]);
        stream.on('error', (err: any) => {
          console.error('yt-dlp audio error:', err);
          if (!res.headersSent) res.status(500).json({ success: false, message: "YouTube blocked the download (403). Try again later." });
        });
        return stream.pipe(res);
      }

      const info: any = await ytDlp.getVideoInfo(url);
      res.json({
        success: true,
        data: {
          title: info.title,
          videoId: info.id,
          duration: info.duration,
          thumbnail: info.thumbnail || (info.thumbnails && info.thumbnails[0]?.url) || "",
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
