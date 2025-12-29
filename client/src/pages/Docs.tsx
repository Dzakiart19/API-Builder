import { EndpointTester } from "@/components/EndpointTester";
import { TestAllEndpoints } from "@/components/TestAllEndpoints";
import { CodeBlock } from "@/components/CodeBlock";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, Server, Database, Film, TrendingUp, Copy, Check, Menu, X } from "lucide-react";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Docs() {
  const [baseUrl, setBaseUrl] = useState("");
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  // Fetch trending dramas for demo
  const { data: trendingDramas, isLoading } = useQuery({
    queryKey: ['/api/dramabox/trending'],
    queryFn: async () => {
      const response = await fetch(`${baseUrl}/api/dramabox/trending`);
      return response.json();
    },
    enabled: !!baseUrl,
  });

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
      path: "/api/dramabox/vip",
      description: "Ambil list drama VIP yang eksklusif untuk member premium.",
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/dubindo",
      description: "Ambil list drama yang sudah di-dubbing ke bahasa Indonesia.",
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/randomdrama",
      description: "Dapatkan satu drama secara random untuk rekomendasi segar.",
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/foryou",
      description: "Ambil daftar drama dari kategori 'For You' yang dipersonalisasi.",
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/latest",
      description: "Ambil drama terbaru yang baru saja dirilis.",
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/trending",
      description: "Ambil drama yang sedang trending dan paling populer sekarang.",
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/populersearch",
      description: "Dapatkan list pencarian yang paling populer dan sering dicari.",
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/search?q=mafia",
      description: "Cari drama berdasarkan judul atau deskripsi. (Query: q)",
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/detail?id=41000109654",
      description: "Ambil detail lengkap drama beserta semua episode. (Query: id)",
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/allepisode?dramaId=41000109654",
      description: "Ambil semua episode dari drama tertentu. (Query: dramaId)",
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
            <Film className="w-5 h-5 text-primary" />
            Dramabox API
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
              Dramabox API v1.0
            </div>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight mb-4 md:mb-6">
              Dramabox <br className="hidden sm:block" />
              <span className="bg-gradient-to-r from-primary via-accent to-primary bg-clip-text text-transparent">
                Public API
              </span>
            </h1>
            <p className="text-base md:text-xl text-muted-foreground leading-relaxed max-w-2xl mb-8">
              API terbuka untuk mengakses ribuan drama, episode, dan konten streaming. 
              Dirancang untuk integrasi mudah dengan aplikasi Anda.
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
              <Film className="w-5 md:w-6 h-5 md:h-6 text-accent flex-shrink-0" />
              <h2 className="text-2xl md:text-3xl font-bold">Endpoints</h2>
            </div>

            {/* Test All Endpoints */}
            {baseUrl && (
              <div className="mb-12 bg-card/50 border border-border/50 rounded-lg p-6">
                <h3 className="text-lg font-semibold mb-4">Test All Endpoints at Once</h3>
                <TestAllEndpoints baseUrl={baseUrl} endpoints={endpoints} />
              </div>
            )}
            
            <div className="space-y-4 md:space-y-6">
              {endpoints.map((endpoint, idx) => (
                <motion.div
                  key={idx}
                  initial={{ opacity: 0, y: 10 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ duration: 0.3, delay: idx * 0.05 }}
                >
                  <div className="space-y-3">
                    <div className="flex flex-col sm:flex-row sm:items-start gap-2 sm:gap-4">
                      <span className={`px-2.5 py-1 rounded text-xs font-bold border whitespace-nowrap ${
                        endpoint.method === "GET" ? "bg-blue-500/15 text-blue-400 border-blue-500/20" :
                        endpoint.method === "POST" ? "bg-green-500/15 text-green-400 border-green-500/20" :
                        "bg-yellow-500/15 text-yellow-400 border-yellow-500/20"
                      }`}>
                        {endpoint.method}
                      </span>
                      <code className="text-xs md:text-sm font-mono text-muted-foreground bg-background/50 px-3 py-1 rounded break-all">
                        {endpoint.path}
                      </code>
                    </div>
                    <p className="text-muted-foreground text-sm md:text-base">
                      {endpoint.description}
                    </p>
                    {baseUrl && (
                      <EndpointTester 
                        method={endpoint.method}
                        path={endpoint.path.split('?')[0]}
                        baseUrl={baseUrl}
                      />
                    )}
                  </div>
                </motion.div>
              ))}
            </div>
          </section>

          {/* Examples */}
          <section id="examples">
            <h2 className="text-2xl md:text-3xl font-bold mb-8 flex items-center gap-2 md:gap-3">
              <TrendingUp className="w-5 md:w-6 h-5 md:h-6 text-accent flex-shrink-0" />
              Contoh cURL
            </h2>
            
            <div className="space-y-6">
              <div>
                <p className="text-sm text-muted-foreground mb-2 font-semibold">Trending Drama:</p>
                <CodeBlock 
                  language="bash" 
                  label="BASH"
                  code={`curl -X GET "${baseUrl}/api/dramabox/trending"`} 
                />
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2 font-semibold">Search Drama:</p>
                <CodeBlock 
                  language="bash" 
                  label="BASH"
                  code={`curl -X GET "${baseUrl}/api/dramabox/search?q=mafia"`} 
                />
              </div>

              <div>
                <p className="text-sm text-muted-foreground mb-2 font-semibold">Get Drama Detail:</p>
                <CodeBlock 
                  language="bash" 
                  label="BASH"
                  code={`curl -X GET "${baseUrl}/api/dramabox/detail?id=41000109654"`} 
                />
              </div>
            </div>
          </section>

          {/* Live Trending */}
          <section>
            <h2 className="text-2xl md:text-3xl font-bold mb-6 flex items-center gap-2 md:gap-3">
              <TrendingUp className="w-5 md:w-6 h-5 md:h-6 text-accent flex-shrink-0" />
              Trending Sekarang
            </h2>
            
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {isLoading ? (
                <div className="text-center py-12 text-muted-foreground animate-pulse col-span-full">
                  Loading dramas...
                </div>
              ) : !trendingDramas || trendingDramas.length === 0 ? (
                <div className="text-center py-12 text-muted-foreground border border-dashed border-border rounded-lg col-span-full">
                  Tidak ada data drama
                </div>
              ) : (
                <AnimatePresence>
                  {trendingDramas?.slice(0, 6).map((drama: any, idx: number) => (
                    <motion.div
                      key={drama.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.05 }}
                      className="bg-card border border-border p-4 rounded-lg group hover:border-primary/30 transition-colors"
                    >
                      <div className="flex justify-between items-start mb-3">
                        <span className="font-mono text-xs text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                          #{drama.id}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {drama.chapterCount} eps
                        </span>
                      </div>
                      <p className="text-sm font-semibold text-foreground/90 break-all mb-2 line-clamp-2">
                        {drama.bookName}
                      </p>
                      <p className="text-xs text-muted-foreground line-clamp-2">
                        {drama.introduction?.substring(0, 80)}...
                      </p>
                    </motion.div>
                  ))}
                </AnimatePresence>
              )}
            </div>
          </section>

        </div>
      </div>
    </div>
  );
}
