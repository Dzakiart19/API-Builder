import { CurlTester } from "@/components/CurlTester";
import { CodeBlock } from "@/components/CodeBlock";
import { motion } from "framer-motion";
import { Terminal, Server, Download, Copy, Check, Menu, X, Loader, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Docs() {
  const [baseUrl, setBaseUrl] = useState("");
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [testUrl, setTestUrl] = useState("");
  const [testResult, setTestResult] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [downloadingType, setDownloadingType] = useState<"video" | "audio" | null>(null);
  const [downloadStatus, setDownloadStatus] = useState<{ status: string; type: string } | null>(null);
  const [platform, setPlatform] = useState<"youtube" | "tiktok">("youtube");
  const { toast } = useToast();

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedEndpoint("copied");
    setTimeout(() => setCopiedEndpoint(null), 2000);
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const handleSendRequest = async () => {
    if (!testUrl.trim()) {
      setError("URL diperlukan");
      return;
    }
    setLoading(true);
    setError("");
    const startTime = performance.now();
    try {
      const endpoint = platform === "youtube" ? "/api/youtube/info" : "/api/tiktok/info";
      const response = await fetch(`${endpoint}?url=${encodeURIComponent(testUrl)}`);
      const endTime = performance.now();
      if (!response.ok) throw new Error("Failed to fetch");
      const data = await response.json();
      setTestResult({
        data: data.data || data,
        status: response.status,
        time: Math.round(endTime - startTime)
      });
    } catch (err) {
      setError(err instanceof Error ? err.message : "Error");
    } finally {
      setLoading(false);
    }
  };

  const handleDownload = async (type: "video" | "audio") => {
    if (!testUrl.trim()) {
      setError("URL diperlukan");
      return;
    }
    setDownloadingType(type);
    setDownloadStatus({ status: "ok", type });
    try {
      // Use direct window.open or a hidden anchor with direct URL to avoid blob issues and potential URL parsing errors in frontend
      const endpoint = platform === "youtube" ? "/api/youtube/info" : "/api/tiktok/info";
      const downloadUrl = `${endpoint}?url=${encodeURIComponent(testUrl)}&type=${type}`;
      window.location.href = downloadUrl;
      
      toast({
        title: "Memulai Unduhan",
        description: `Sedang menyiapkan file ${type === 'video' ? 'MP4' : 'MP3'}...`,
      });
      
      setTimeout(() => setDownloadStatus(null), 5000);
    } catch (err) {
      toast({
        title: "Error",
        description: err instanceof Error ? err.message : "Download gagal",
        variant: "destructive"
      });
      setDownloadStatus(null);
    } finally {
      setDownloadingType(null);
    }
  };

  const MenuContent = () => (
    <nav className="space-y-2">
      <a href="#hero" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 rounded hover:bg-secondary transition-colors text-sm">
        Home
      </a>
      <a href="#base-url" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 rounded hover:bg-secondary transition-colors text-sm">
        Base URL
      </a>
      <a href="#api-endpoints" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 rounded hover:bg-secondary transition-colors text-sm">
        API Endpoints
      </a>
      <a href="#interactive-tester" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 rounded hover:bg-secondary transition-colors text-sm">
        Test API
      </a>
    </nav>
  );

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
      {/* Mobile Header */}
      <div className="sticky top-0 z-50 md:hidden bg-background/95 backdrop-blur border-b border-border/40">
        <div className="flex items-center justify-between px-4 py-4">
          <h1 className="text-lg font-bold flex items-center gap-2">
            <Download className="w-5 h-5 text-primary" />
            Video Downloader API
          </h1>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="p-2 hover:bg-secondary rounded-md transition-colors"
          >
            {mobileMenuOpen ? (
              <X className="w-5 h-5" />
            ) : (
              <Menu className="w-5 h-5" />
            )}
          </button>
        </div>
        {mobileMenuOpen && (
          <div className="border-t border-border/40 px-4 py-4 bg-card/50">
            <MenuContent />
          </div>
        )}
      </div>

      {/* Hero Section */}
      <div id="hero" className="relative border-b border-border/40 bg-background/95 backdrop-blur">
        <div className="px-4 py-16 md:py-24 max-w-7xl mx-auto">
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-xs md:text-sm font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Video Downloader v1.0
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4 md:mb-6">
              Video & Audio <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                Downloader API
              </span>
            </h1>
            <p className="text-base md:text-xl text-muted-foreground leading-relaxed max-w-2xl mb-8">
              API terbuka untuk download video dan musik dari YouTube dan TikTok dengan mudah. 
              Dapatkan file MP4, MP3, dan informasi video dalam sekali request.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <a href="#interactive-tester" className="inline-flex items-center justify-center px-6 py-3 rounded-lg font-semibold bg-primary text-primary-foreground shadow-lg hover:shadow-primary/25 hover:bg-primary/90 transition-all duration-200 text-sm md:text-base">
                <Terminal className="w-4 md:w-5 h-4 md:h-5 mr-2" />
                Test API
              </a>
              <a href="#base-url" className="inline-flex items-center justify-center px-6 py-3 rounded-lg font-semibold bg-secondary text-secondary-foreground border border-border/50 hover:bg-secondary/80 transition-all duration-200 text-sm md:text-base">
                <Server className="w-4 md:w-5 h-4 md:h-5 mr-2" />
                Base URL
              </a>
            </div>

          </motion.div>
        </div>
        
        <div className="absolute inset-0 -z-10 h-full w-full bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[250px] md:h-[310px] w-[250px] md:w-[310px] rounded-full bg-primary/20 opacity-20 blur-[100px]"></div>
      </div>

      <div className="px-4 py-12 md:py-16 max-w-7xl mx-auto">
        <div className="space-y-16 md:space-y-20">
          
          {/* Base URL */}
          <section id="base-url">
            <div className="flex items-center gap-2 md:gap-3 mb-6">
              <Server className="w-5 md:w-6 h-5 md:h-6 text-primary flex-shrink-0" />
              <h2 className="text-2xl md:text-3xl font-bold">Base URL</h2>
            </div>
            <div className="bg-card border border-border rounded-lg p-4 flex flex-col sm:flex-row items-start sm:items-center gap-3 font-mono text-xs md:text-sm text-muted-foreground shadow-sm">
              <span className="select-all text-foreground break-all">{baseUrl || "https://api.example.com"}</span>
              <button
                onClick={() => {
                  navigator.clipboard.writeText(baseUrl);
                  setCopiedEndpoint("base");
                  setTimeout(() => setCopiedEndpoint(null), 2000);
                }}
                className="p-2 hover:bg-secondary rounded-md transition-colors flex-shrink-0"
              >
                {copiedEndpoint === "base" ? (
                  <Check className="w-4 h-4 text-green-400" />
                ) : (
                  <Copy className="w-4 h-4" />
                )}
              </button>
            </div>
            <p className="mt-4 text-muted-foreground text-sm md:text-base">
              Semua request API harus dikirim ke base URL ini. API menerima dan mengembalikan JSON response.
              CORS diaktifkan untuk semua origin.
            </p>
          </section>

          {/* API Endpoints Documentation */}
          <section id="api-endpoints">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 flex items-center gap-2 md:gap-3">
              <Terminal className="w-5 md:w-6 h-5 md:h-6 text-accent flex-shrink-0" />
              API Endpoints & Curl Examples
            </h2>

            {/* YouTube Section */}
            <div className="grid md:grid-cols-2 gap-6 mb-8">
              <div className="bg-card border border-border rounded-lg p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-red-500"></div>
                  <h3 className="text-lg font-bold">YouTube</h3>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Get Info</p>
                    <code className="block bg-muted/30 p-3 rounded text-xs font-mono break-all text-foreground">
                      {baseUrl}/api/youtube/info?url=VIDEO_URL
                    </code>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Download MP4</p>
                    <code className="block bg-muted/30 p-3 rounded text-xs font-mono break-all text-foreground">
                      {baseUrl}/api/youtube/info?url=VIDEO_URL&type=video
                    </code>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Download MP3</p>
                    <code className="block bg-muted/30 p-3 rounded text-xs font-mono break-all text-foreground">
                      {baseUrl}/api/youtube/info?url=VIDEO_URL&type=audio
                    </code>
                  </div>
                </div>
                <button
                  onClick={() => copyToClipboard(`curl "${baseUrl}/api/youtube/info?url=https://www.youtube.com/watch?v=VIDEO_ID"`)}
                  className="w-full px-3 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded text-sm font-semibold transition-colors"
                  data-testid="button-copy-youtube-curl"
                >
                  {copiedEndpoint === "youtube-curl" ? "Copied!" : "Copy YouTube Curl"}
                </button>
              </div>

              {/* TikTok Section */}
              <div className="bg-card border border-border rounded-lg p-6 space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-2 h-2 rounded-full bg-blue-400"></div>
                  <h3 className="text-lg font-bold">TikTok</h3>
                </div>
                <div className="space-y-3">
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Get Info</p>
                    <code className="block bg-muted/30 p-3 rounded text-xs font-mono break-all text-foreground">
                      {baseUrl}/api/tiktok/info?url=VIDEO_URL
                    </code>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Download MP4</p>
                    <code className="block bg-muted/30 p-3 rounded text-xs font-mono break-all text-foreground">
                      {baseUrl}/api/tiktok/info?url=VIDEO_URL&type=video
                    </code>
                  </div>
                  <div>
                    <p className="text-xs font-semibold text-muted-foreground mb-2">Download MP3</p>
                    <code className="block bg-muted/30 p-3 rounded text-xs font-mono break-all text-foreground">
                      {baseUrl}/api/tiktok/info?url=VIDEO_URL&type=audio
                    </code>
                  </div>
                </div>
                <button
                  onClick={() => {
                    copyToClipboard(`curl "${baseUrl}/api/tiktok/info?url=https://www.tiktok.com/@user/video/VIDEO_ID"`);
                    setCopiedEndpoint("tiktok-curl");
                    setTimeout(() => setCopiedEndpoint(null), 2000);
                  }}
                  className="w-full px-3 py-2 bg-primary/10 hover:bg-primary/20 text-primary rounded text-sm font-semibold transition-colors"
                  data-testid="button-copy-tiktok-curl"
                >
                  {copiedEndpoint === "tiktok-curl" ? "Copied!" : "Copy TikTok Curl"}
                </button>
              </div>
            </div>

            {/* Curl Examples */}
            <div className="bg-card border border-border rounded-lg p-6">
              <h3 className="text-lg font-bold mb-4">Complete Curl Examples</h3>
              <div className="space-y-4">
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-2">YouTube - Get Info</p>
                  <CodeBlock
                    code={`curl "${baseUrl}/api/youtube/info?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ"`}
                    label="bash"
                    language="bash"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-2">YouTube - Download MP4</p>
                  <CodeBlock
                    code={`curl -O "${baseUrl}/api/youtube/info?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ&type=video"`}
                    label="bash"
                    language="bash"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-2">TikTok - Get Info</p>
                  <CodeBlock
                    code={`curl "${baseUrl}/api/tiktok/info?url=https://www.tiktok.com/@user/video/1234567890"`}
                    label="bash"
                    language="bash"
                  />
                </div>
                <div>
                  <p className="text-sm font-semibold text-muted-foreground mb-2">TikTok - Download MP3</p>
                  <CodeBlock
                    code={`curl -O "${baseUrl}/api/tiktok/info?url=https://www.tiktok.com/@user/video/1234567890&type=audio"`}
                    label="bash"
                    language="bash"
                  />
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Tester - Unified */}
          <section id="interactive-tester" className="mt-16">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 flex items-center gap-2 md:gap-3">
              <Terminal className="w-5 md:w-6 h-5 md:h-6 text-accent flex-shrink-0" />
              Test API Secara Langsung
            </h2>
            
            <div className="bg-card border border-border rounded-lg p-6 space-y-6">
              {/* Request Form */}
              <div>
                <h3 className="text-lg font-bold mb-4">Get Video Info & Download</h3>
                <div className="space-y-4">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-2">PLATFORM</label>
                    <div className="flex gap-2">
                      <button
                        onClick={() => setPlatform("youtube")}
                        className={`flex-1 px-3 py-2 rounded font-semibold text-sm transition-colors ${platform === "youtube" ? "bg-primary text-primary-foreground" : "bg-muted/30 text-foreground hover:bg-muted/50"}`}
                        data-testid="button-platform-youtube"
                      >
                        YouTube
                      </button>
                      <button
                        onClick={() => setPlatform("tiktok")}
                        className={`flex-1 px-3 py-2 rounded font-semibold text-sm transition-colors ${platform === "tiktok" ? "bg-primary text-primary-foreground" : "bg-muted/30 text-foreground hover:bg-muted/50"}`}
                        data-testid="button-platform-tiktok"
                      >
                        TikTok
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-2">METHOD</label>
                    <div className="bg-muted/30 border border-border rounded px-3 py-2 font-mono text-sm text-accent">
                      GET
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-2">ENDPOINT</label>
                    <div className="bg-muted/30 border border-border rounded px-3 py-2 font-mono text-sm text-foreground break-all flex items-center justify-between">
                      <span>{baseUrl}/api/{platform}/info</span>
                      <button
                        onClick={() => copyToClipboard(`${baseUrl}/api/${platform}/info`)}
                        className="p-2 hover:bg-secondary rounded-md transition-colors"
                      >
                        {copiedEndpoint === "endpoint" ? (
                          <Check className="w-4 h-4 text-green-400" />
                        ) : (
                          <Copy className="w-4 h-4" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-2">{platform === "youtube" ? "YouTube" : "TikTok"} Video URL *</label>
                    <Input
                      type="url"
                      placeholder={platform === "youtube" ? "https://www.youtube.com/watch?v=dQw4w9WgXcQ" : "https://www.tiktok.com/@user/video/1234567890"}
                      value={testUrl}
                      onChange={(e) => {
                        setTestUrl(e.target.value);
                        setError("");
                      }}
                      className="bg-muted/30"
                      data-testid={`input-${platform}-url`}
                    />
                  </div>

                  <Button
                    onClick={handleSendRequest}
                    disabled={loading || downloadingType !== null}
                    className="w-full bg-primary/90 hover:bg-primary"
                    data-testid="button-send-request"
                  >
                    {loading ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin mr-2" />
                        Mengambil Info...
                      </>
                    ) : (
                      "Send Request"
                    )}
                  </Button>
                </div>
              </div>

              {/* Response */}
              {(testResult || error) && (
                <div className="border-t border-border pt-6">
                  <h4 className="text-sm font-bold text-foreground mb-4">Response</h4>
                  
                  {error ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20"
                      data-testid="error-response"
                    >
                      <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                      <div>
                        <p className="text-sm font-semibold text-red-600 dark:text-red-400 mb-1">Error</p>
                        <p className="text-sm text-red-600 dark:text-red-400">{error}</p>
                      </div>
                    </motion.div>
                  ) : testResult ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-4"
                      data-testid="response-result"
                    >
                      {/* Status Info */}
                      <div className="flex gap-4 text-xs text-muted-foreground flex-wrap">
                        <span>Status: <span className="font-semibold text-foreground">{testResult.status}</span></span>
                        <span>Time: <span className="font-semibold text-foreground">{testResult.time}ms</span></span>
                      </div>

                      {/* Video Info Display */}
                      {testResult.data?.title && (
                        <div className="bg-muted/30 border border-border rounded-lg p-4 space-y-3">
                          {testResult.data.thumbnail && (
                            <img 
                              src={testResult.data.thumbnail} 
                              alt={testResult.data.title}
                              className="w-full h-auto rounded-md max-h-48 object-cover"
                              data-testid="video-thumbnail"
                            />
                          )}
                          <div>
                            <p className="text-xs text-muted-foreground">Title</p>
                            <p className="font-semibold text-foreground" data-testid="video-title">{testResult.data.title}</p>
                          </div>
                          {testResult.data.duration && (
                            <div>
                              <p className="text-xs text-muted-foreground">Duration</p>
                              <p className="font-semibold text-foreground" data-testid="video-duration">
                                {Math.floor(testResult.data.duration / 60)}:{String(testResult.data.duration % 60).padStart(2, '0')} minutes
                              </p>
                            </div>
                          )}
                        </div>
                      )}

                      {/* Download Status Response */}
                      {downloadStatus && (
                        <motion.div
                          initial={{ opacity: 0, y: 10 }}
                          animate={{ opacity: 1, y: 0 }}
                          className="flex gap-3 p-4 rounded-lg bg-green-500/10 border border-green-500/20"
                          data-testid="download-status-response"
                        >
                          <div className="flex items-start gap-3 w-full">
                            <Loader className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5 animate-spin" />
                            <div className="flex-1">
                              <p className="text-sm font-semibold text-green-600 dark:text-green-400 mb-1">Status: OK</p>
                              <p className="text-sm text-green-600 dark:text-green-400">
                                Sedang menyiapkan file {downloadStatus.type === 'video' ? 'MP4' : 'MP3'}...
                              </p>
                            </div>
                          </div>
                        </motion.div>
                      )}

                      {/* Download Buttons */}
                      <div className="flex flex-col sm:flex-row gap-3">
                        <Button
                          onClick={() => handleDownload("video")}
                          disabled={downloadingType !== null}
                          className="flex-1 bg-accent/90 hover:bg-accent text-accent-foreground"
                          data-testid="button-download-mp4"
                        >
                          {downloadingType === "video" ? (
                            <>
                              <Loader className="w-4 h-4 animate-spin mr-2" />
                              Downloading MP4...
                            </>
                          ) : (
                            <>
                              <Download className="w-4 h-4 mr-2" />
                              Download MP4
                            </>
                          )}
                        </Button>
                        <Button
                          onClick={() => handleDownload("audio")}
                          disabled={downloadingType !== null}
                          className="flex-1 bg-accent/90 hover:bg-accent text-accent-foreground"
                          data-testid="button-download-mp3"
                        >
                          {downloadingType === "audio" ? (
                            <>
                              <Loader className="w-4 h-4 animate-spin mr-2" />
                              Downloading MP3...
                            </>
                          ) : (
                            <>
                              <Download className="w-4 h-4 mr-2" />
                              Download MP3
                            </>
                          )}
                        </Button>
                      </div>

                      {/* Raw JSON Response */}
                      <div className="pt-4 border-t border-border">
                        <p className="text-xs font-semibold text-muted-foreground mb-3">Raw JSON Response</p>
                        <CodeBlock
                          code={JSON.stringify(testResult.data, null, 2)}
                          label="JSON"
                          language="json"
                        />
                      </div>
                    </motion.div>
                  ) : null}
                </div>
              )}
            </div>
          </section>
        </div>
      </div>
    </div>
  );
}
