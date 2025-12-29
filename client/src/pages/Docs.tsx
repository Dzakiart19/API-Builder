import { EndpointCard } from "@/components/EndpointCard";
import { CodeBlock } from "@/components/CodeBlock";
import { motion, AnimatePresence } from "framer-motion";
import { Terminal, Server, Database, Film, TrendingUp, Search, Copy, Check } from "lucide-react";
import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { useToast } from "@/hooks/use-toast";

export default function Docs() {
  const [baseUrl, setBaseUrl] = useState("");
  const [copiedEndpoint, setCopiedEndpoint] = useState<string | null>(null);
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
    toast({
      title: "Copied!",
      description: "Endpoint URL copied to clipboard",
      duration: 2000,
    });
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
      exampleResponse: `[
  {
    "id": 1,
    "bookId": "41000109654",
    "bookName": "The Mafia's Obsession",
    "chapterCount": 58,
    "coverWap": "https://...",
    "introduction": "...",
    "categoryName": "VIP",
    "isVip": true,
    "isDubIndo": false,
    "createdAt": "2025-12-29T12:24:26.965Z"
  }
]`
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/dubindo",
      description: "Ambil list drama yang sudah di-dubbing ke bahasa Indonesia.",
      exampleResponse: `[
  {
    "id": 23,
    "bookId": "41000102609",
    "bookName": "Hatiku Diretas Virus Cintamu",
    "chapterCount": 53,
    "coverWap": "https://...",
    "introduction": "...",
    "categoryName": "Dub Indo",
    "isVip": false,
    "isDubIndo": true,
    "createdAt": "2025-12-29T12:24:28.029Z"
  }
]`
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/randomdrama",
      description: "Dapatkan satu drama secara random untuk rekomendasi segar.",
      exampleResponse: `{
  "id": 4,
  "bookId": "41000100701",
  "bookName": "Rebel in Devil's Shackle",
  "chapterCount": 88,
  "coverWap": "https://...",
  "introduction": "Sold out by someone in dark web...",
  "categoryName": "Trending",
  "isVip": false,
  "isDubIndo": false,
  "createdAt": "2025-12-29T12:24:28.248Z"
}`
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/foryou",
      description: "Ambil daftar drama dari kategori 'For You' yang dipersonalisasi.",
      exampleResponse: `[
  {
    "id": 5,
    "bookId": "41000105195",
    "bookName": "How I See Through You",
    "chapterCount": 50,
    "coverWap": "https://...",
    "introduction": "An influencer struggling for more followers...",
    "categoryName": "For You",
    "isVip": false,
    "isDubIndo": false,
    "createdAt": "2025-12-29T12:24:28.474Z"
  }
]`
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/latest",
      description: "Ambil drama terbaru yang baru saja dirilis.",
      exampleResponse: `[
  {
    "id": 6,
    "bookId": "41000105010",
    "bookName": "A Heart Set Free",
    "chapterCount": 48,
    "coverWap": "https://...",
    "introduction": "On the day Cora Irwin is set to marry...",
    "categoryName": "Latest",
    "isVip": false,
    "isDubIndo": false,
    "createdAt": "2025-12-29T12:24:30.448Z"
  }
]`
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/trending",
      description: "Ambil drama yang sedang trending dan paling populer sekarang.",
      exampleResponse: `[
  {
    "id": 1,
    "bookId": "41000109654",
    "bookName": "The Mafia's Obsession",
    "chapterCount": 58,
    "coverWap": "https://thwztvideo.dramaboxdb.com/...",
    "introduction": "The Mafia's Obsession58Episode...",
    "categoryName": "Trending",
    "isVip": false,
    "isDubIndo": false,
    "createdAt": "2025-12-29T12:24:26.965Z"
  }
]`
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/populersearch",
      description: "Dapatkan list pencarian yang paling populer dan sering dicari.",
      exampleResponse: `[
  {
    "id": 1,
    "bookId": "41000109654",
    "bookName": "The Mafia's Obsession",
    "chapterCount": 58,
    "introduction": "...",
    "categoryName": "Trending",
    "isVip": false,
    "isDubIndo": false
  }
]`
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/search?q=keyword",
      description: "Cari drama berdasarkan judul atau deskripsi. Query parameter: q (string)",
      exampleResponse: `[
  {
    "id": 1,
    "bookId": "41000109654",
    "bookName": "The Mafia's Obsession",
    "chapterCount": 58,
    "coverWap": "https://...",
    "introduction": "The Mafia's Obsession...",
    "categoryName": "Trending",
    "isVip": false,
    "isDubIndo": false,
    "createdAt": "2025-12-29T12:24:26.965Z"
  }
]`
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/detail?id=bookId",
      description: "Ambil detail lengkap drama beserta semua episode. Query parameter: id (bookId string)",
      exampleResponse: `{
  "id": 1,
  "bookId": "41000109654",
  "bookName": "The Mafia's Obsession",
  "chapterCount": 58,
  "coverWap": "https://...",
  "introduction": "...",
  "categoryName": "Trending",
  "isVip": false,
  "isDubIndo": false,
  "createdAt": "2025-12-29T12:24:26.965Z",
  "episodes": [
    {
      "id": 1,
      "dramaId": 1,
      "episodeNumber": 1,
      "episodeTitle": "Episode 1",
      "streamUrl": "https://hwztvideo.dramaboxdb.com/...",
      "isLocked": false
    },
    {
      "id": 2,
      "dramaId": 1,
      "episodeNumber": 2,
      "episodeTitle": "Episode 2",
      "streamUrl": null,
      "isLocked": false
    }
  ]
}`
    },
    {
      method: "GET" as const,
      path: "/api/dramabox/allepisode?dramaId=bookId",
      description: "Ambil semua episode dari drama tertentu. Query parameter: dramaId (bookId string)",
      exampleResponse: `[
  {
    "id": 1,
    "dramaId": 1,
    "episodeNumber": 1,
    "episodeTitle": "Episode 1",
    "streamUrl": "https://hwztvideo.dramaboxdb.com/54/8x6/86x0/860x8/86080100014/582905345_3/582905345.720p.narrowv3.mp4?...",
    "isLocked": false
  },
  {
    "id": 2,
    "dramaId": 1,
    "episodeNumber": 2,
    "episodeTitle": "Episode 2",
    "streamUrl": null,
    "isLocked": false
  }
]`
    }
  ];

  return (
    <div className="min-h-screen bg-background text-foreground font-sans selection:bg-primary/20">
      {/* Hero Section */}
      <div className="relative border-b border-border/40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="container mx-auto px-4 py-24 max-w-7xl">
          <motion.div 
            initial="hidden"
            animate="visible"
            variants={fadeInUp}
            className="max-w-3xl"
          >
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary border border-primary/20 text-sm font-medium mb-6">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-primary opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-primary"></span>
              </span>
              Dramabox API v1.0
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6">
              Dramabox API
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mb-10">
              API terbuka untuk mengakses ribuan drama, episode, dan konten streaming. 
              Dirancang untuk integrasi mudah dengan aplikasi Anda.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="#docs" className="inline-flex items-center justify-center px-6 py-3 rounded-lg font-semibold bg-primary text-primary-foreground shadow-lg hover:shadow-primary/25 hover:bg-primary/90 transition-all duration-200">
                <Terminal className="w-5 h-5 mr-2" />
                Lihat Dokumentasi
              </a>
              <a href="#demo" className="inline-flex items-center justify-center px-6 py-3 rounded-lg font-semibold bg-secondary text-secondary-foreground border border-border/50 hover:bg-secondary/80 transition-all duration-200">
                <TrendingUp className="w-5 h-5 mr-2" />
                Live Demo
              </a>
            </div>
          </motion.div>
        </div>
        
        <div className="absolute inset-0 -z-10 h-full w-full bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary/20 opacity-20 blur-[100px]"></div>
      </div>

      <div className="container mx-auto px-4 py-16 max-w-7xl">
        <div className="grid lg:grid-cols-12 gap-12">
          
          {/* Main Content (Docs) */}
          <div className="lg:col-span-7 space-y-16" id="docs">
            
            {/* Base URL */}
            <section>
              <div className="flex items-center gap-3 mb-6">
                <Server className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">Base URL</h2>
              </div>
              <div className="bg-card border border-border rounded-xl p-4 flex items-center justify-between gap-4 font-mono text-sm text-muted-foreground shadow-sm">
                <span className="select-all text-foreground">{baseUrl || "https://api.example.com"}</span>
                <button
                  onClick={() => copyToClipboard("")}
                  className="p-2 hover:bg-secondary rounded-md transition-colors"
                >
                  {copiedEndpoint === "" ? <Check className="w-4 h-4 text-green-400" /> : <Copy className="w-4 h-4" />}
                </button>
              </div>
              <p className="mt-4 text-muted-foreground">
                Semua request API harus dikirim ke base URL ini. API menerima dan mengembalikan JSON response.
                CORS diaktifkan untuk semua origin.
              </p>
            </section>

            {/* Endpoints */}
            <section>
              <div className="flex items-center gap-3 mb-8">
                <Film className="w-6 h-6 text-accent" />
                <h2 className="text-2xl font-bold">Endpoints</h2>
              </div>
              
              <div className="space-y-8">
                {endpoints.map((endpoint, idx) => (
                  <div key={idx}>
                    <EndpointCard 
                      method={endpoint.method}
                      path={endpoint.path}
                      description={endpoint.description}
                      exampleResponse={endpoint.exampleResponse}
                    />
                    <button
                      onClick={() => copyToClipboard(endpoint.path.split('?')[0])}
                      className="mt-3 text-xs text-muted-foreground hover:text-foreground flex items-center gap-1 transition-colors"
                    >
                      {copiedEndpoint === endpoint.path.split('?')[0] ? (
                        <><Check className="w-3 h-3 text-green-400" /> Copied</>
                      ) : (
                        <><Copy className="w-3 h-3" /> Copy Endpoint</>
                      )}
                    </button>
                  </div>
                ))}
              </div>
            </section>

            {/* cURL Examples */}
            <section>
              <h3 className="text-lg font-semibold mb-4 text-foreground">cURL Examples</h3>
              
              <div className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Trending Drama:</p>
                  <CodeBlock 
                    language="bash" 
                    label="BASH"
                    code={`curl -X GET "${baseUrl}/api/dramabox/trending"`} 
                  />
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-2">Search Drama:</p>
                  <CodeBlock 
                    language="bash" 
                    label="BASH"
                    code={`curl -X GET "${baseUrl}/api/dramabox/search?q=mafia"`} 
                  />
                </div>

                <div>
                  <p className="text-sm text-muted-foreground mb-2">Get Drama Detail:</p>
                  <CodeBlock 
                    language="bash" 
                    label="BASH"
                    code={`curl -X GET "${baseUrl}/api/dramabox/detail?id=41000109654"`} 
                  />
                </div>
              </div>
            </section>
          </div>

          {/* Sidebar (Live Demo) */}
          <div className="lg:col-span-5" id="demo">
            <div className="sticky top-8 space-y-6">
              
              {/* Trending Drama Demo */}
              <div className="bg-card border border-border rounded-2xl p-6 shadow-xl shadow-black/20 overflow-hidden flex flex-col max-h-[600px]">
                <div className="flex items-center justify-between mb-6 flex-shrink-0">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-accent" />
                    Trending Sekarang
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    Live
                  </div>
                </div>

                <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar flex-1">
                  {isLoading ? (
                    <div className="text-center py-10 text-muted-foreground animate-pulse">
                      Loading dramas...
                    </div>
                  ) : !trendingDramas || trendingDramas.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground border border-dashed border-border rounded-lg">
                      Tidak ada data drama
                    </div>
                  ) : (
                    <AnimatePresence initial={false}>
                      {trendingDramas?.slice(0, 5).map((drama: any, idx: number) => (
                        <motion.div
                          key={drama.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          transition={{ delay: idx * 0.1 }}
                          className="bg-background/50 border border-border p-4 rounded-lg group hover:border-primary/30 transition-colors"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-mono text-xs text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                              #{drama.id}
                            </span>
                            <span className="text-xs text-muted-foreground">
                              {drama.chapterCount} episodes
                            </span>
                          </div>
                          <p className="text-sm font-semibold text-foreground/90 break-all mb-1">
                            {drama.bookName}
                          </p>
                          <p className="text-xs text-muted-foreground line-clamp-2">
                            {drama.introduction?.substring(0, 100)}...
                          </p>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  )}
                </div>
              </div>

              {/* Quick Stats */}
              <div className="grid grid-cols-2 gap-4">
                <div className="bg-card border border-border rounded-xl p-4 shadow-md">
                  <div className="text-2xl font-bold text-primary">10+</div>
                  <p className="text-xs text-muted-foreground mt-1">Endpoints</p>
                </div>
                <div className="bg-card border border-border rounded-xl p-4 shadow-md">
                  <div className="text-2xl font-bold text-accent">∞</div>
                  <p className="text-xs text-muted-foreground mt-1">Drama Access</p>
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
