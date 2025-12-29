import type { Express } from "express";
import type { Server } from "http";
import { api } from "@shared/routes";
import { z } from "zod";
import YTDlpWrapModule from "yt-dlp-wrap";
import path from "path";
import fs from "fs";
import https from "https";
import http from "http";

const YTDlpWrap = (YTDlpWrapModule as any).default || YTDlpWrapModule;

// Path to store the yt-dlp binary
const ytDlpPath = path.join(process.cwd(), "yt-dlp");
let ytDlp: InstanceType<typeof YTDlpWrap>;

// Resolve TikTok short URLs by following redirects
async function resolveTikTokUrl(shortUrl: string): Promise<string> {
  return new Promise((resolve, reject) => {
    const urlObj = new URL(shortUrl);
    const protocol = urlObj.protocol === 'https:' ? https : http;
    
    const request = protocol.get(shortUrl, { 
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36'
      }
    }, (response) => {
      if (response.statusCode === 301 || response.statusCode === 302) {
        const location = response.headers.location;
        if (location) {
          resolve(location);
        } else {
          resolve(shortUrl);
        }
      } else {
        resolve(shortUrl);
      }
      response.on('data', () => {}); // Consume response data
    });
    
    request.on('error', () => {
      // If resolution fails, return original URL
      resolve(shortUrl);
    });
    
    request.setTimeout(5000, () => {
      request.destroy();
      resolve(shortUrl);
    });
  });
}

// Initialize yt-dlp with the latest version
async function initYtDlp() {
  try {
    // Download the latest yt-dlp binary if it doesn't exist or is older than 1 day
    const shouldDownload = !fs.existsSync(ytDlpPath) || 
      (Date.now() - fs.statSync(ytDlpPath).mtimeMs > 24 * 60 * 60 * 1000);
    
    if (shouldDownload) {
      console.log("Downloading latest yt-dlp binary...");
      await YTDlpWrap.downloadFromGithub(ytDlpPath);
      fs.chmodSync(ytDlpPath, 0o755);
      console.log("yt-dlp binary downloaded successfully");
    }
    
    ytDlp = new YTDlpWrap(ytDlpPath);
  } catch (err) {
    console.error("Failed to download yt-dlp, using system version:", err);
    ytDlp = new YTDlpWrap();
  }
}

// Common yt-dlp arguments to bypass restrictions
const commonArgs = [
  "--no-check-certificates",
  "--user-agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "--referer", "https://www.youtube.com/",
  "--force-ipv4",
  "--no-playlist",
  "--extractor-args", "youtube:player_client=android,web",
  "--no-warnings",
  "--ignore-errors",
];

// TikTok-specific arguments with anti-detection measures
const tiktokArgs = [
  "--no-check-certificates",
  "--user-agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36",
  "--referer", "https://www.tiktok.com/",
  "--force-ipv4",
  "--no-playlist",
  "--no-warnings",
  "--ignore-errors",
  "--socket-timeout", "30",
  "--extractor-args", "tiktok:api_hostname=api16-core.tiktok.com,api22-core.tiktok.com",
  "--add-header", "Accept-Language: en-US,en;q=0.9",
  "--add-header", "Accept: text/html,application/xhtml+xml,application/xml;q=0.9,image/avif,image/webp,image/apng,*/*;q=0.8,application/signed-exchange;v=b3;q=0.7",
  "--sleep-interval", "2",
];

export async function registerRoutes(
  httpServer: Server,
  app: Express
): Promise<Server> {
  // Initialize yt-dlp
  await initYtDlp();

  // Health Check Endpoint
  app.get("/api/health", async (req, res) => {
    try {
      const youtubeTestUrl = "https://www.youtube.com/watch?v=dQw4w9WgXcQ";
      const tiktokTestUrl = "https://www.tiktok.com/@tiktok/video/7245432595819691268";
      
      let youtubeStatus = "down";
      let tiktokStatus = "down";
      
      // Test YouTube
      try {
        const startYT = Date.now();
        await ytDlp.getVideoInfo([youtubeTestUrl, ...commonArgs]);
        youtubeStatus = "up";
      } catch (e) {
        youtubeStatus = "down";
      }
      
      // Test TikTok
      try {
        const startTT = Date.now();
        await ytDlp.getVideoInfo([tiktokTestUrl, ...tiktokArgs]);
        tiktokStatus = "up";
      } catch (e) {
        tiktokStatus = "down";
      }
      
      res.json({
        status: youtubeStatus === "up" ? "healthy" : "degraded",
        timestamp: new Date().toISOString(),
        endpoints: {
          youtube: {
            status: youtubeStatus,
            path: "/api/youtube/info",
            available: youtubeStatus === "up"
          },
          tiktok: {
            status: tiktokStatus,
            path: "/api/tiktok/info",
            note: "TikTok downloads now available via local yt-dlp",
            available: tiktokStatus === "up"
          }
        }
      });
    } catch (err: any) {
      res.status(500).json({
        status: "error",
        timestamp: new Date().toISOString(),
        message: err.message
      });
    }
  });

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
        const info: any = await ytDlp.getVideoInfo([url, ...commonArgs]);
        const videoTitle = info.title || "video";
        const filename = videoTitle.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);

        if (type === 'video') {
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.mp4"`);
          res.setHeader('Content-Type', 'video/mp4');
          const stream = ytDlp.execStream([
            url,
            "-f", "bestvideo[ext=mp4][height<=1080]+bestaudio[ext=m4a]/best[ext=mp4]/best",
            ...commonArgs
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
          "-o", "-",
          ...commonArgs
        ]);
        stream.on('error', (err: any) => {
          console.error('yt-dlp audio error:', err);
          if (!res.headersSent) res.status(500).json({ success: false, message: "YouTube blocked the download (403). Try again later." });
        });
        return stream.pipe(res);
      }

      const info: any = await ytDlp.getVideoInfo([url, ...commonArgs]);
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

  // TikTok Endpoints - Using local yt-dlp
  app.get(api.tiktok.info.path, async (req, res) => {
    try {
      const rawUrl = req.query.url as string;
      const type = req.query.type as string; // 'info', 'video', 'audio'
      
      if (!rawUrl) return res.status(400).json({ message: "URL is required" });
      
      let url = rawUrl;
      try {
        const urlObj = new URL(rawUrl);
        // Handle TikTok short URLs by resolving redirects
        if (urlObj.hostname === 'vt.tiktok.com' || urlObj.hostname === 'www.vt.tiktok.com') {
          url = await resolveTikTokUrl(rawUrl);
        }
      } catch (e) {}

      // Resolve short URLs first
      if (url.includes('vt.tiktok.com')) {
        url = await resolveTikTokUrl(url);
      }

      if (type === 'video' || type === 'audio') {
        const info: any = await ytDlp.getVideoInfo([url, ...tiktokArgs]);
        const videoTitle = info.title || "tiktok_video";
        const filename = videoTitle.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);

        if (type === 'video') {
          res.setHeader('Content-Disposition', `attachment; filename="${filename}.mp4"`);
          res.setHeader('Content-Type', 'video/mp4');
          const stream = ytDlp.execStream([
            url,
            "-f", "bestvideo+bestaudio/best",
            ...tiktokArgs
          ]);
          stream.on('error', (err: any) => {
            console.error('yt-dlp tiktok video error:', err);
            if (!res.headersSent) res.status(500).json({ success: false, message: "Failed to download TikTok video. Try again later." });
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
          "-o", "-",
          ...tiktokArgs
        ]);
        stream.on('error', (err: any) => {
          console.error('yt-dlp tiktok audio error:', err);
          if (!res.headersSent) res.status(500).json({ success: false, message: "Failed to download TikTok audio. Try again later." });
        });
        return stream.pipe(res);
      }

      const info: any = await ytDlp.getVideoInfo([url, ...tiktokArgs]);
      res.json({
        success: true,
        data: {
          title: info.title || "TikTok Video",
          videoId: info.id || "unknown",
          duration: info.duration || 0,
          thumbnail: info.thumbnail || (info.thumbnails && info.thumbnails[0]?.url) || "",
          author: info.uploader || info.uploader_id || "",
          likes: info.like_count || 0,
          comments: info.comment_count || 0,
          shares: info.repost_count || 0,
          downloadUrl: {
            video: `${req.protocol}://${req.get('host')}/api/tiktok/info?url=${encodeURIComponent(url)}&type=video`,
            audio: `${req.protocol}://${req.get('host')}/api/tiktok/info?url=${encodeURIComponent(url)}&type=audio`
          }
        }
      });
    } catch (err: any) {
      console.error('TikTok API error:', err);
      res.status(400).json({ 
        success: false, 
        message: "Unable to process TikTok URL. Error: " + (err.message || "Unknown error") 
      });
    }
  });

  return httpServer;
}
