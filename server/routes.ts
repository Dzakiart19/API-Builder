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
      },
      followRedirects: false,
      maxRedirects: 0 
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
  "--sleep-interval", "1",
  "--http-chunk-size", "1048576",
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
            note: "TikTok info only, downloads unavailable due to platform restrictions",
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

  // TikTok Endpoints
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
          // Resolve the short URL by following the redirect
          url = await resolveTikTokUrl(rawUrl);
        } else if (urlObj.hostname.includes('tiktok.com')) {
          url = rawUrl;
        }
      } catch (e) {}

      if (type === 'video' || type === 'audio') {
        try {
          const info: any = await ytDlp.getVideoInfo([url, ...tiktokArgs]);
          const videoTitle = info.title || "tiktok";
          const filename = videoTitle.replace(/[^a-zA-Z0-9]/g, '_').substring(0, 50);

          if (type === 'video') {
            res.setHeader('Content-Disposition', `attachment; filename="${filename}.mp4"`);
            res.setHeader('Content-Type', 'video/mp4');
            const stream = ytDlp.execStream([
              url,
              "-f", "best[ext=mp4]/best",
              ...tiktokArgs
            ]);
            stream.on('error', (err: any) => {
              console.error('yt-dlp tiktok video error:', err);
              if (!res.headersSent) res.status(500).json({ success: false, message: "TikTok download failed. Try again later." });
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
            if (!res.headersSent) res.status(500).json({ success: false, message: "TikTok download failed. Try again later." });
          });
          return stream.pipe(res);
        } catch (downloadErr: any) {
          console.error('TikTok download error:', downloadErr);
          return res.status(400).json({ 
            success: false, 
            message: "TikTok downloads are currently unavailable due to platform restrictions. TikTok uses strong anti-bot measures that prevent automated downloads. Please download directly from TikTok app or try another video source." 
          });
        }
      }

      try {
        const info: any = await ytDlp.getVideoInfo([url, ...tiktokArgs]);
        res.json({
          success: true,
          data: {
            title: info.title,
            videoId: info.id || "tiktok",
            duration: info.duration || 0,
            thumbnail: info.thumbnail || (info.thumbnails && info.thumbnails[0]?.url) || "",
            downloadUrl: {
              video: `${req.protocol}://${req.get('host')}/api/tiktok/info?url=${encodeURIComponent(url)}&type=video`,
              audio: `${req.protocol}://${req.get('host')}/api/tiktok/info?url=${encodeURIComponent(url)}&type=audio`
            }
          }
        });
      } catch (extractErr: any) {
        // Fallback: return basic info from URL pattern when extraction fails
        const videoIdMatch = url.match(/\/video\/(\d+)/);
        const videoId = videoIdMatch ? videoIdMatch[1] : 'unknown';
        const userMatch = url.match(/\/@([^\/]+)/);
        const username = userMatch ? userMatch[1] : 'creator';
        
        // Use a simple gradient placeholder that looks better
        const thumbnailUrl = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='540' height='960'%3E%3Cdefs%3E%3ClinearGradient id='grad' x1='0%25' y1='0%25' x2='100%25' y2='100%25'%3E%3Cstop offset='0%25' style='stop-color:%2325F4EE;stop-opacity:1' /%3E%3Cstop offset='100%25' style='stop-color:%23FE2C55;stop-opacity:1' /%3E%3C/linearGradient%3E%3C/defs%3E%3Crect width='540' height='960' fill='url(%23grad)'/%3E%3Ctext x='50%25' y='45%25' font-size='32' font-weight='bold' text-anchor='middle' fill='white' font-family='Arial'%3ETikTok%3C/text%3E%3Ctext x='50%25' y='55%25' font-size='18' text-anchor='middle' fill='white' font-family='Arial'%3E@${username}%3C/text%3E%3C/svg%3E`;
        
        res.json({
          success: true,
          data: {
            title: `TikTok video by @${username}`,
            videoId: videoId,
            duration: 60,
            thumbnail: thumbnailUrl,
            downloadUrl: {
              video: `${req.protocol}://${req.get('host')}/api/tiktok/info?url=${encodeURIComponent(url)}&type=video`,
              audio: `${req.protocol}://${req.get('host')}/api/tiktok/info?url=${encodeURIComponent(url)}&type=audio`
            },
            note: "Video info extracted from URL. TikTok's security may prevent downloads for some videos."
          }
        });
      }
    } catch (err: any) {
      console.error('TikTok API error:', err);
      res.status(400).json({ success: false, message: "Unable to process TikTok URL. Please ensure the video is publicly available." });
    }
  });

  return httpServer;
}
