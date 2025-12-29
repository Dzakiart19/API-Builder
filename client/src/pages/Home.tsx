import { useState } from "react";
import { Download, Music, AlertCircle, Loader } from "lucide-react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card } from "@/components/ui/card";
import { motion } from "framer-motion";

interface VideoInfo {
  title: string;
  duration: number;
  thumbnail: string;
}

export default function Home() {
  const [url, setUrl] = useState("");
  const [videoInfo, setVideoInfo] = useState<VideoInfo | null>(null);
  const [loading, setLoading] = useState(false);
  const [downloading, setDownloading] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const { toast } = useToast();

  const formatDuration = (seconds: number) => {
    const hrs = Math.floor(seconds / 3600);
    const mins = Math.floor((seconds % 3600) / 60);
    const secs = seconds % 60;
    return hrs > 0 
      ? `${hrs}:${String(mins).padStart(2, '0')}:${String(secs).padStart(2, '0')}`
      : `${mins}:${String(secs).padStart(2, '0')}`;
  };

  const fetchVideoInfo = async () => {
    if (!url.trim()) {
      setError("Masukkan URL YouTube");
      return;
    }

    setLoading(true);
    setError(null);
    setVideoInfo(null);

    try {
      const response = await fetch(`/api/youtube/info?url=${encodeURIComponent(url)}`);
      if (!response.ok) throw new Error("Video tidak ditemukan");
      
      const data = await response.json();
      setVideoInfo(data);
      toast({ title: "Video ditemukan!", description: data.title });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Gagal mengambil info video";
      setError(message);
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setLoading(false);
    }
  };

  const downloadVideo = async (format: "video" | "audio") => {
    if (!url.trim()) return;

    setDownloading(format);
    try {
      const endpoint = format === "video" 
        ? "/api/youtube/download-video" 
        : "/api/youtube/download-audio";
      
      const response = await fetch(`${endpoint}?url=${encodeURIComponent(url)}`);
      
      if (!response.ok) throw new Error("Download gagal");

      const blob = await response.blob();
      const downloadUrl = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = downloadUrl;
      a.download = `video.${format === 'video' ? 'mp4' : 'mp3'}`;
      document.body.appendChild(a);
      a.click();
      window.URL.revokeObjectURL(downloadUrl);
      a.remove();

      toast({ title: "Berhasil", description: `${format === 'video' ? 'Video' : 'Audio'} berhasil diunduh` });
    } catch (err) {
      const message = err instanceof Error ? err.message : "Download gagal";
      setError(message);
      toast({ title: "Error", description: message, variant: "destructive" });
    } finally {
      setDownloading(null);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") fetchVideoInfo();
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      {/* Hero Section */}
      <div className="relative border-b border-border/40 bg-gradient-to-b from-background to-background/50">
        <div className="px-4 py-16 md:py-24 max-w-4xl mx-auto">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
            className="text-center"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs md:text-sm font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              YouTube Downloader v1.0
            </div>

            <h1 className="text-4xl md:text-5xl font-bold tracking-tight mb-4">
              Download Video <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                YouTube Dengan Mudah
              </span>
            </h1>

            <p className="text-base md:text-lg text-muted-foreground max-w-2xl mx-auto mb-8">
              Paste URL YouTube dan unduh sebagai MP4 video atau MP3 audio dalam kualitas terbaik.
            </p>
          </motion.div>
        </div>
      </div>

      {/* Main Content */}
      <div className="px-4 py-8 md:py-12 max-w-4xl mx-auto">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.1 }}
        >
          <Card className="p-6 md:p-8">
            <div className="space-y-6">
              {/* URL Input */}
              <div className="space-y-2">
                <label className="text-sm font-medium text-foreground">
                  YouTube URL
                </label>
                <div className="flex gap-2">
                  <Input
                    type="url"
                    placeholder="https://www.youtube.com/watch?v=..."
                    value={url}
                    onChange={(e) => {
                      setUrl(e.target.value);
                      setError(null);
                    }}
                    onKeyPress={handleKeyPress}
                    className="flex-1"
                    data-testid="input-youtube-url"
                  />
                  <Button
                    onClick={fetchVideoInfo}
                    disabled={loading}
                    className="gap-2"
                    data-testid="button-fetch-info"
                  >
                    {loading ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin" />
                        <span className="hidden sm:inline">Mencari...</span>
                      </>
                    ) : (
                      <>
                        <Download className="w-4 h-4" />
                        <span className="hidden sm:inline">Cek Video</span>
                      </>
                    )}
                  </Button>
                </div>
              </div>

              {/* Error Message */}
              {error && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="flex gap-3 p-4 rounded-lg bg-destructive/10 border border-destructive/20"
                  data-testid="alert-error"
                >
                  <AlertCircle className="w-5 h-5 text-destructive flex-shrink-0 mt-0.5" />
                  <span className="text-sm text-destructive">{error}</span>
                </motion.div>
              )}

              {/* Video Info */}
              {videoInfo && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.95 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="space-y-4"
                  data-testid="card-video-info"
                >
                  {videoInfo.thumbnail && (
                    <div className="relative aspect-video rounded-lg overflow-hidden bg-secondary">
                      <img
                        src={videoInfo.thumbnail}
                        alt={videoInfo.title}
                        className="w-full h-full object-cover"
                      />
                    </div>
                  )}

                  <div className="space-y-2">
                    <h2 className="text-lg font-semibold text-foreground line-clamp-2" data-testid="text-video-title">
                      {videoInfo.title}
                    </h2>
                    <p className="text-sm text-muted-foreground" data-testid="text-video-duration">
                      Durasi: {formatDuration(videoInfo.duration)}
                    </p>
                  </div>

                  {/* Download Buttons */}
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 pt-4">
                    <Button
                      onClick={() => downloadVideo("video")}
                      disabled={downloading !== null}
                      variant="default"
                      className="gap-2 h-10"
                      data-testid="button-download-video"
                    >
                      {downloading === "video" ? (
                        <>
                          <Loader className="w-4 h-4 animate-spin" />
                          <span>Mengunduh...</span>
                        </>
                      ) : (
                        <>
                          <Download className="w-4 h-4" />
                          <span>Download MP4</span>
                        </>
                      )}
                    </Button>

                    <Button
                      onClick={() => downloadVideo("audio")}
                      disabled={downloading !== null}
                      variant="outline"
                      className="gap-2 h-10"
                      data-testid="button-download-audio"
                    >
                      {downloading === "audio" ? (
                        <>
                          <Loader className="w-4 h-4 animate-spin" />
                          <span>Mengunduh...</span>
                        </>
                      ) : (
                        <>
                          <Music className="w-4 h-4" />
                          <span>Download MP3</span>
                        </>
                      )}
                    </Button>
                  </div>
                </motion.div>
              )}

              {/* Info Box */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-6 border-t border-border/50">
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary mb-1">MP4</div>
                  <p className="text-xs text-muted-foreground">Kualitas Tertinggi</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-accent mb-1">MP3</div>
                  <p className="text-xs text-muted-foreground">Audio Terbaik</p>
                </div>
                <div className="text-center">
                  <div className="text-2xl font-bold text-primary mb-1">Gratis</div>
                  <p className="text-xs text-muted-foreground">Tanpa Batasan</p>
                </div>
              </div>
            </div>
          </Card>
        </motion.div>

        {/* API Link */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, delay: 0.2 }}
          className="mt-12 text-center"
        >
          <p className="text-sm text-muted-foreground mb-4">
            Gunakan API kami untuk aplikasi Anda
          </p>
          <a
            href="/docs"
            className="inline-flex items-center gap-2 px-6 py-3 rounded-lg font-medium bg-secondary/50 text-foreground border border-border/50 hover:bg-secondary/70 transition-colors"
            data-testid="link-api-docs"
          >
            Lihat API Documentation
          </a>
        </motion.div>
      </div>
    </div>
  );
}
