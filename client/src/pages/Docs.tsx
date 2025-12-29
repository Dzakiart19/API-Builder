import { CurlTester } from "@/components/CurlTester";
import { CodeBlock } from "@/components/CodeBlock";
import { motion } from "framer-motion";
import { Terminal, Server, Download, Copy, Check, Menu, X, Music, Loader, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

export default function Docs() {
  const [baseUrl, setBaseUrl] = useState("");
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [testUrl, setTestUrl] = useState("");
  const [testResults, setTestResults] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState<string | null>(null);
  const [error, setError] = useState<Record<string, string>>({});
  const { toast } = useToast();

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  const copyToClipboard = (endpoint: string) => {
    navigator.clipboard.writeText(`${baseUrl}${endpoint}`);
    setCopiedEndpoint(endpoint);
    setTimeout(() => setCopiedEndpoint(null), 2000);
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

  const endpoints = [
    {
      method: "GET" as const,
      path: "/api/youtube/info?url=https://www.youtube.com/watch?v=VIDEO_ID",
      description: "Dapatkan informasi video YouTube (title, duration, thumbnail).",
    },
    {
      method: "GET" as const,
      path: "/api/youtube/download-video?url=https://www.youtube.com/watch?v=VIDEO_ID",
      description: "Download video YouTube dalam format MP4 dengan kualitas tertinggi.",
    },
    {
      method: "GET" as const,
      path: "/api/youtube/download-audio?url=https://www.youtube.com/watch?v=VIDEO_ID",
      description: "Download audio YouTube dalam format MP3 dengan kualitas terbaik.",
    }
  ];

  const MenuContent = () => (
    <nav className="space-y-2">
      <a href="#hero" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 rounded hover:bg-secondary transition-colors text-sm">
        Home
      </a>
      <a href="#base-url" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 rounded hover:bg-secondary transition-colors text-sm">
        Base URL
      </a>
      <a href="#endpoints" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 rounded hover:bg-secondary transition-colors text-sm">
        Endpoints
      </a>
      <a href="#endpoint-details" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 rounded hover:bg-secondary transition-colors text-sm">
        Detail Endpoints
      </a>
      <a href="#interactive-tester" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 rounded hover:bg-secondary transition-colors text-sm">
        Test API
      </a>
      <a href="#examples" onClick={() => setMobileMenuOpen(false)} className="block px-4 py-2 rounded hover:bg-secondary transition-colors text-sm">
        Examples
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
            YouTube Downloader API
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
              YouTube Downloader v1.0
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4 md:mb-6">
              YouTube <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                Downloader API
              </span>
            </h1>
            <p className="text-base md:text-xl text-muted-foreground leading-relaxed max-w-2xl mb-8">
              API terbuka untuk download video dan musik dari YouTube dengan mudah. 
              Dapatkan file MP4, MP3, dan informasi video dalam sekali request.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-3">
              <a href="#endpoints" className="inline-flex items-center justify-center px-6 py-3 rounded-lg font-semibold bg-primary text-primary-foreground shadow-lg hover:shadow-primary/25 hover:bg-primary/90 transition-all duration-200 text-sm md:text-base">
                <Terminal className="w-4 md:w-5 h-4 md:h-5 mr-2" />
                Lihat Endpoints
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

          {/* Endpoints */}
          <section id="endpoints">
            <div className="flex items-center gap-2 md:gap-3 mb-8">
              <Download className="w-5 md:w-6 h-5 md:h-6 text-accent flex-shrink-0" />
              <h2 className="text-2xl md:text-3xl font-bold">API Endpoints</h2>
            </div>

            <p className="text-muted-foreground text-sm md:text-base mb-8">
              Klik pada setiap endpoint untuk melihat cURL command dan test secara langsung. Semua endpoint mengembalikan response JSON.
            </p>
            
            <div className="space-y-3 md:space-y-4">
              {endpoints.map((endpoint, idx) => (
                <CurlTester
                  key={idx}
                  method={endpoint.method}
                  path={endpoint.path}
                  baseUrl={baseUrl}
                  description={endpoint.description}
                />
              ))}
            </div>
          </section>

          {/* Detailed Endpoint Documentation */}
          <section id="endpoint-details" className="mt-16">
            <h2 className="text-2xl md:text-3xl font-bold mb-8">Dokumentasi Endpoint Lengkap</h2>
            
            <div className="space-y-12">
              {/* Get Info Endpoint */}
              <div className="border border-border rounded-lg p-6 bg-card/50">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className="px-2 py-1 rounded text-xs font-mono bg-blue-500/20 text-blue-400">GET</span>
                  /api/youtube/info
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2">Description:</p>
                    <p className="text-sm">Dapatkan informasi detail tentang video YouTube tanpa men-download.</p>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2">Parameters:</p>
                    <CodeBlock 
                      language="json" 
                      label="QUERY"
                      code={`{
  "url": "string (required) - YouTube video URL"
}`} 
                    />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2">Response:</p>
                    <CodeBlock 
                      language="json" 
                      label="JSON"
                      code={`{
  "title": "Video Title",
  "duration": 300,
  "thumbnail": "https://..."
}`} 
                    />
                  </div>
                </div>
              </div>

              {/* Download Video Endpoint */}
              <div className="border border-border rounded-lg p-6 bg-card/50">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className="px-2 py-1 rounded text-xs font-mono bg-blue-500/20 text-blue-400">GET</span>
                  /api/youtube/download-video
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2">Description:</p>
                    <p className="text-sm">Download video YouTube dalam format MP4 dengan kualitas tertinggi.</p>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2">Parameters:</p>
                    <CodeBlock 
                      language="json" 
                      label="QUERY"
                      code={`{
  "url": "string (required) - YouTube video URL"
}`} 
                    />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2">Response:</p>
                    <p className="text-sm mb-2">File binary (video/mp4)</p>
                    <CodeBlock 
                      language="bash" 
                      label="BASH"
                      code={`curl -X GET "${baseUrl}/api/youtube/download-video?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ" -o video.mp4`} 
                    />
                  </div>
                </div>
              </div>

              {/* Download Audio Endpoint */}
              <div className="border border-border rounded-lg p-6 bg-card/50">
                <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                  <span className="px-2 py-1 rounded text-xs font-mono bg-blue-500/20 text-blue-400">GET</span>
                  /api/youtube/download-audio
                </h3>
                
                <div className="space-y-4">
                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2">Description:</p>
                    <p className="text-sm">Download audio YouTube dalam format MP3 dengan kualitas terbaik.</p>
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2">Parameters:</p>
                    <CodeBlock 
                      language="json" 
                      label="QUERY"
                      code={`{
  "url": "string (required) - YouTube video URL"
}`} 
                    />
                  </div>

                  <div>
                    <p className="text-sm font-semibold text-muted-foreground mb-2">Response:</p>
                    <p className="text-sm mb-2">File binary (audio/mpeg)</p>
                    <CodeBlock 
                      language="bash" 
                      label="BASH"
                      code={`curl -X GET "${baseUrl}/api/youtube/download-audio?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ" -o music.mp3`} 
                    />
                  </div>
                </div>
              </div>
            </div>
          </section>

          {/* Interactive Tester - Get Info */}
          <section id="interactive-tester" className="mt-16">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 flex items-center gap-2 md:gap-3">
              <Terminal className="w-5 md:w-6 h-5 md:h-6 text-accent flex-shrink-0" />
              Test API Secara Langsung
            </h2>
            
            {/* Get Video Info Endpoint */}
            <div className="bg-card border border-border rounded-lg p-6 mb-8 space-y-6">
              <div>
                <h3 className="text-lg font-bold mb-4">Get Video Info</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-2">METHOD</label>
                    <div className="bg-muted/30 border border-border rounded px-3 py-2 font-mono text-sm text-accent">
                      GET
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-2">ENDPOINT</label>
                    <div className="bg-muted/30 border border-border rounded px-3 py-2 font-mono text-sm text-foreground break-all">
                      {baseUrl}/api/youtube/info
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-2">YouTube Video URL *</label>
                    <Input
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={testUrl}
                      onChange={(e) => {
                        setTestUrl(e.target.value);
                        setError({});
                      }}
                      className="bg-muted/30"
                      data-testid="input-test-url"
                    />
                  </div>

                  <Button
                    onClick={async () => {
                      if (!testUrl.trim()) {
                        setError(prev => ({ ...prev, info: "URL diperlukan" }));
                        return;
                      }
                      setLoading("info");
                      const startTime = performance.now();
                      try {
                        const response = await fetch(`/api/youtube/info?url=${encodeURIComponent(testUrl)}`);
                        const endTime = performance.now();
                        if (!response.ok) throw new Error("Failed to fetch");
                        const data = await response.json();
                        setTestResults(prev => ({ 
                          ...prev, 
                          info: {
                            data,
                            status: response.status,
                            time: Math.round(endTime - startTime),
                            headers: Object.fromEntries(response.headers.entries())
                          }
                        }));
                        setError(prev => ({ ...prev, info: "" }));
                      } catch (err) {
                        setError(prev => ({ ...prev, info: err instanceof Error ? err.message : "Error" }));
                      } finally {
                        setLoading(null);
                      }
                    }}
                    disabled={loading !== null}
                    className="w-full bg-primary/90 hover:bg-primary"
                    data-testid="button-send-info"
                  >
                    {loading === "info" ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin mr-2" />
                        Mengirim Request...
                      </>
                    ) : (
                      "Send Request"
                    )}
                  </Button>
                </div>
              </div>

              {/* Response */}
              {(testResults.info || error.info) && (
                <div className="border-t border-border pt-6">
                  <h4 className="text-sm font-bold text-foreground mb-4">Response</h4>
                  
                  {error.info ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20"
                      data-testid="error-info"
                    >
                      <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-600 dark:text-red-400">{error.info}</p>
                    </motion.div>
                  ) : testResults.info ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-3"
                      data-testid="result-info"
                    >
                      <div className="flex gap-4 text-xs text-muted-foreground">
                        <span>Status: <span className="font-semibold text-foreground">{testResults.info.status}</span></span>
                        <span>Time: <span className="font-semibold text-foreground">{testResults.info.time}ms</span></span>
                      </div>
                      <CodeBlock
                        code={JSON.stringify(testResults.info.data, null, 2)}
                        label="JSON"
                        language="json"
                      />
                    </motion.div>
                  ) : null}
                </div>
              )}
            </div>

            {/* Download Video Endpoint */}
            <div className="bg-card border border-border rounded-lg p-6 mb-8 space-y-6">
              <div>
                <h3 className="text-lg font-bold mb-4">Download Video (MP4)</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-2">METHOD</label>
                    <div className="bg-muted/30 border border-border rounded px-3 py-2 font-mono text-sm text-accent">
                      GET
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-2">ENDPOINT</label>
                    <div className="bg-muted/30 border border-border rounded px-3 py-2 font-mono text-sm text-foreground break-all">
                      {baseUrl}/api/youtube/download-video
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-2">YouTube Video URL *</label>
                    <Input
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={testUrl}
                      onChange={(e) => {
                        setTestUrl(e.target.value);
                        setError({});
                      }}
                      className="bg-muted/30"
                      data-testid="input-video-url"
                    />
                  </div>

                  <Button
                    onClick={async () => {
                      if (!testUrl.trim()) {
                        setError(prev => ({ ...prev, video: "URL diperlukan" }));
                        return;
                      }
                      setLoading("video");
                      const startTime = performance.now();
                      try {
                        const response = await fetch(`/api/youtube/download-video?url=${encodeURIComponent(testUrl)}`);
                        const endTime = performance.now();
                        if (!response.ok) throw new Error("Failed to download");
                        
                        // Download file
                        const blob = await response.blob();
                        const url = window.URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `video_${Date.now()}.mp4`;
                        document.body.appendChild(a);
                        a.click();
                        window.URL.revokeObjectURL(url);
                        a.remove();

                        setTestResults(prev => ({ 
                          ...prev, 
                          video: {
                            status: "Downloaded Successfully",
                            message: "File video.mp4 telah diunduh",
                            size: `${(blob.size / 1024 / 1024).toFixed(2)} MB`,
                            time: Math.round(endTime - startTime)
                          }
                        }));
                        setError(prev => ({ ...prev, video: "" }));
                      } catch (err) {
                        setError(prev => ({ ...prev, video: err instanceof Error ? err.message : "Error" }));
                      } finally {
                        setLoading(null);
                      }
                    }}
                    disabled={loading !== null}
                    className="w-full bg-primary/90 hover:bg-primary"
                    data-testid="button-send-video"
                  >
                    {loading === "video" ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin mr-2" />
                        Mengirim Request...
                      </>
                    ) : (
                      "Send Request"
                    )}
                  </Button>
                </div>
              </div>

              {/* Response */}
              {(testResults.video || error.video) && (
                <div className="border-t border-border pt-6">
                  <h4 className="text-sm font-bold text-foreground mb-4">Response</h4>
                  
                  {error.video ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20"
                      data-testid="error-video"
                    >
                      <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-600 dark:text-red-400">{error.video}</p>
                    </motion.div>
                  ) : testResults.video ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-3"
                      data-testid="result-video"
                    >
                      <div className="flex gap-4 text-xs text-muted-foreground flex-wrap">
                        <span>Status: <span className="font-semibold text-foreground">200</span></span>
                        <span>Time: <span className="font-semibold text-foreground">{testResults.video.time}ms</span></span>
                        <span>Size: <span className="font-semibold text-foreground">{testResults.video.size}</span></span>
                      </div>
                      <CodeBlock
                        code={JSON.stringify(testResults.video, null, 2)}
                        label="JSON"
                        language="json"
                      />
                    </motion.div>
                  ) : null}
                </div>
              )}
            </div>

            {/* Download Audio Endpoint */}
            <div className="bg-card border border-border rounded-lg p-6 space-y-6">
              <div>
                <h3 className="text-lg font-bold mb-4">Download Audio (MP3)</h3>
                <div className="space-y-3">
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-2">METHOD</label>
                    <div className="bg-muted/30 border border-border rounded px-3 py-2 font-mono text-sm text-accent">
                      GET
                    </div>
                  </div>
                  
                  <div>
                    <label className="text-xs font-semibold text-muted-foreground block mb-2">ENDPOINT</label>
                    <div className="bg-muted/30 border border-border rounded px-3 py-2 font-mono text-sm text-foreground break-all">
                      {baseUrl}/api/youtube/download-audio
                    </div>
                  </div>

                  <div>
                    <label className="text-xs font-semibold text-foreground block mb-2">YouTube Video URL *</label>
                    <Input
                      type="url"
                      placeholder="https://www.youtube.com/watch?v=..."
                      value={testUrl}
                      onChange={(e) => {
                        setTestUrl(e.target.value);
                        setError({});
                      }}
                      className="bg-muted/30"
                      data-testid="input-audio-url"
                    />
                  </div>

                  <Button
                    onClick={async () => {
                      if (!testUrl.trim()) {
                        setError(prev => ({ ...prev, audio: "URL diperlukan" }));
                        return;
                      }
                      setLoading("audio");
                      const startTime = performance.now();
                      try {
                        const response = await fetch(`/api/youtube/download-audio?url=${encodeURIComponent(testUrl)}`);
                        const endTime = performance.now();
                        if (!response.ok) throw new Error("Failed to download");
                        
                        // Download file
                        const blob = await response.blob();
                        const url = window.URL.createObjectURL(blob);
                        const a = document.createElement("a");
                        a.href = url;
                        a.download = `audio_${Date.now()}.mp3`;
                        document.body.appendChild(a);
                        a.click();
                        window.URL.revokeObjectURL(url);
                        a.remove();

                        setTestResults(prev => ({ 
                          ...prev, 
                          audio: {
                            status: "Downloaded Successfully",
                            message: "File audio.mp3 telah diunduh",
                            size: `${(blob.size / 1024 / 1024).toFixed(2)} MB`,
                            time: Math.round(endTime - startTime)
                          }
                        }));
                        setError(prev => ({ ...prev, audio: "" }));
                      } catch (err) {
                        setError(prev => ({ ...prev, audio: err instanceof Error ? err.message : "Error" }));
                      } finally {
                        setLoading(null);
                      }
                    }}
                    disabled={loading !== null}
                    className="w-full bg-primary/90 hover:bg-primary"
                    data-testid="button-send-audio"
                  >
                    {loading === "audio" ? (
                      <>
                        <Loader className="w-4 h-4 animate-spin mr-2" />
                        Mengirim Request...
                      </>
                    ) : (
                      "Send Request"
                    )}
                  </Button>
                </div>
              </div>

              {/* Response */}
              {(testResults.audio || error.audio) && (
                <div className="border-t border-border pt-6">
                  <h4 className="text-sm font-bold text-foreground mb-4">Response</h4>
                  
                  {error.audio ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex gap-3 p-4 rounded-lg bg-red-500/10 border border-red-500/20"
                      data-testid="error-audio"
                    >
                      <AlertCircle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
                      <p className="text-sm text-red-600 dark:text-red-400">{error.audio}</p>
                    </motion.div>
                  ) : testResults.audio ? (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="space-y-3"
                      data-testid="result-audio"
                    >
                      <div className="flex gap-4 text-xs text-muted-foreground flex-wrap">
                        <span>Status: <span className="font-semibold text-foreground">200</span></span>
                        <span>Time: <span className="font-semibold text-foreground">{testResults.audio.time}ms</span></span>
                        <span>Size: <span className="font-semibold text-foreground">{testResults.audio.size}</span></span>
                      </div>
                      <CodeBlock
                        code={JSON.stringify(testResults.audio, null, 2)}
                        label="JSON"
                        language="json"
                      />
                    </motion.div>
                  ) : null}
                </div>
              )}
            </div>
          </section>

          {/* Examples */}
          <section id="examples" className="mt-16">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 flex items-center gap-2 md:gap-3">
              <Music className="w-5 md:w-6 h-5 md:h-6 text-accent flex-shrink-0" />
              Contoh Penggunaan
            </h2>
            
            <div className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground mb-2 font-semibold">Contoh 1: Get Video Info (JavaScript/Fetch):</p>
                <CodeBlock 
                  language="javascript" 
                  label="JAVASCRIPT"
                  code={`fetch('${baseUrl}/api/youtube/info?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ')
  .then(res => res.json())
  .then(data => console.log(data))`} 
                />
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2 font-semibold">Contoh 2: Download Video (cURL):</p>
                <CodeBlock 
                  language="bash" 
                  label="BASH"
                  code={`curl -X GET "${baseUrl}/api/youtube/download-video?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ" -o video.mp4`} 
                />
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2 font-semibold">Contoh 3: Download Audio (Python):</p>
                <CodeBlock 
                  language="python" 
                  label="PYTHON"
                  code={`import requests

url = '${baseUrl}/api/youtube/download-audio?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ'
response = requests.get(url)

with open('music.mp3', 'wb') as f:
    f.write(response.content)`} 
                />
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2 font-semibold">Contoh 4: Download File (Node.js):</p>
                <CodeBlock 
                  language="javascript" 
                  label="JAVASCRIPT"
                  code={`const https = require('https');
const fs = require('fs');

const url = '${baseUrl}/api/youtube/download-video?url=https://www.youtube.com/watch?v=dQw4w9WgXcQ';
const file = fs.createWriteStream('video.mp4');

https.get(url, (response) => {
  response.pipe(file);
});`} 
                />
              </div>
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
