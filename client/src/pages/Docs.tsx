import { useMessages, useCreateMessage } from "@/hooks/use-messages";
import { EndpointCard } from "@/components/EndpointCard";
import { CodeBlock } from "@/components/CodeBlock";
import { motion, AnimatePresence } from "framer-motion";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { insertPublicMessageSchema, type InsertPublicMessage } from "@shared/schema";
import { Terminal, Send, Server, Activity, Database, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { useState, useEffect } from "react";
import { useToast } from "@/hooks/use-toast";

export default function Docs() {
  const [baseUrl, setBaseUrl] = useState("");
  const { data: messages, isLoading } = useMessages();
  const createMutation = useCreateMessage();
  const { toast } = useToast();

  useEffect(() => {
    setBaseUrl(window.location.origin);
  }, []);

  const form = useForm<InsertPublicMessage>({
    resolver: zodResolver(insertPublicMessageSchema),
    defaultValues: {
      sender: "",
      content: "",
    },
  });

  const onSubmit = (data: InsertPublicMessage) => {
    createMutation.mutate(data, {
      onSuccess: () => {
        form.reset();
        toast({
          title: "Message Sent",
          description: "Your message has been broadcast to the public API.",
        });
      },
      onError: (err) => {
        toast({
          title: "Error",
          description: err.message,
          variant: "destructive",
        });
      },
    });
  };

  const fadeInUp = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0, transition: { duration: 0.6 } }
  };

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
              Public API v1.0
            </div>
            <h1 className="text-5xl md:text-7xl font-bold tracking-tight mb-6 bg-gradient-to-br from-white via-white/90 to-white/50 bg-clip-text text-transparent">
              Public Message <br />
              <span className="text-foreground">API Playground</span>
            </h1>
            <p className="text-xl text-muted-foreground leading-relaxed max-w-2xl mb-10">
              A blazing fast, open-access API for sending and receiving public messages. 
              Built for developers to test, integrate, and experiment with real-time data flow.
            </p>
            
            <div className="flex flex-col sm:flex-row gap-4">
              <a href="#docs" className="inline-flex items-center justify-center px-6 py-3 rounded-lg font-semibold bg-primary text-primary-foreground shadow-lg hover:shadow-primary/25 hover:bg-primary/90 transition-all duration-200">
                <Terminal className="w-5 h-5 mr-2" />
                Read Documentation
              </a>
              <a href="#demo" className="inline-flex items-center justify-center px-6 py-3 rounded-lg font-semibold bg-secondary text-secondary-foreground border border-border/50 hover:bg-secondary/80 transition-all duration-200">
                <Activity className="w-5 h-5 mr-2" />
                Live Demo
              </a>
            </div>
          </motion.div>
        </div>
        
        {/* Decorative background pattern */}
        <div className="absolute inset-0 -z-10 h-full w-full bg-[linear-gradient(to_right,#8080800a_1px,transparent_1px),linear-gradient(to_bottom,#8080800a_1px,transparent_1px)] bg-[size:14px_24px]"></div>
        <div className="absolute left-0 right-0 top-0 -z-10 m-auto h-[310px] w-[310px] rounded-full bg-primary/20 opacity-20 blur-[100px]"></div>
      </div>

      <div className="container mx-auto px-4 py-16 max-w-7xl">
        <div className="grid lg:grid-cols-12 gap-12">
          
          {/* Main Content (Docs) */}
          <div className="lg:col-span-7 space-y-16" id="docs">
            
            {/* Introduction */}
            <section>
              <div className="flex items-center gap-3 mb-6">
                <Server className="w-6 h-6 text-primary" />
                <h2 className="text-2xl font-bold">Base URL</h2>
              </div>
              <div className="bg-card border border-border rounded-xl p-4 flex items-center gap-4 font-mono text-sm text-muted-foreground shadow-sm">
                <span className="select-all text-foreground">{baseUrl || "https://api.example.com"}</span>
              </div>
              <p className="mt-4 text-muted-foreground">
                All API requests should be made to this base URL. The API accepts JSON bodies and returns JSON responses.
                CORS is enabled for all origins.
              </p>
            </section>

            {/* Endpoints */}
            <section>
              <div className="flex items-center gap-3 mb-8">
                <Database className="w-6 h-6 text-accent" />
                <h2 className="text-2xl font-bold">Endpoints</h2>
              </div>
              
              <div className="space-y-8">
                <EndpointCard 
                  method="GET"
                  path="/api/public/messages"
                  description="Retrieve a list of all public messages sorted by creation time."
                  exampleResponse={`[
  {
    "id": 1,
    "content": "Hello world!",
    "sender": "Developer",
    "createdAt": "2023-10-27T10:00:00.000Z"
  },
  ...
]`}
                />

                <EndpointCard 
                  method="POST"
                  path="/api/public/messages"
                  description="Send a new message to the public feed. Requires a sender name and content."
                  exampleRequest={`{
  "sender": "Alice",
  "content": "Just testing the API!"
}`}
                  exampleResponse={`{
  "id": 42,
  "content": "Just testing the API!",
  "sender": "Alice",
  "createdAt": "2023-10-27T10:05:00.000Z"
}`}
                />
              </div>
            </section>

            <section>
              <h3 className="text-lg font-semibold mb-4 text-foreground">cURL Example</h3>
              <CodeBlock 
                language="bash" 
                label="BASH"
                code={`curl -X POST ${baseUrl}/api/public/messages \\
  -H "Content-Type: application/json" \\
  -d '{"sender": "CLI User", "content": "Hello from terminal!"}'`} 
              />
            </section>
          </div>

          {/* Sidebar (Live Demo) */}
          <div className="lg:col-span-5" id="demo">
            <div className="sticky top-8 space-y-6">
              
              {/* Interactive Form */}
              <div className="bg-card border border-border rounded-2xl p-6 shadow-xl shadow-black/20">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Activity className="w-5 h-5 text-green-500" />
                    Live Console
                  </h3>
                  <Badge variant="outline" className="font-mono text-xs">POST /messages</Badge>
                </div>

                <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Sender ID</label>
                    <input
                      {...form.register("sender")}
                      className="w-full bg-background/50 border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all"
                      placeholder="e.g. anonymous_dev"
                    />
                    {form.formState.errors.sender && (
                      <p className="text-xs text-red-400">{form.formState.errors.sender.message}</p>
                    )}
                  </div>
                  
                  <div className="space-y-2">
                    <label className="text-sm font-medium text-muted-foreground">Payload</label>
                    <textarea
                      {...form.register("content")}
                      rows={3}
                      className="w-full bg-background/50 border border-border rounded-lg px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-primary/50 focus:border-primary transition-all resize-none font-mono"
                      placeholder='{ "content": "..." }'
                    />
                    {form.formState.errors.content && (
                      <p className="text-xs text-red-400">{form.formState.errors.content.message}</p>
                    )}
                  </div>

                  <button
                    disabled={createMutation.isPending}
                    className="w-full flex items-center justify-center gap-2 bg-gradient-to-r from-primary to-primary/80 hover:from-primary/90 hover:to-primary/70 text-white font-semibold py-2.5 rounded-lg shadow-lg shadow-primary/20 transition-all active:scale-[0.98] disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {createMutation.isPending ? (
                      <span className="w-5 h-5 border-2 border-white/20 border-t-white rounded-full animate-spin" />
                    ) : (
                      <>
                        <Send className="w-4 h-4" />
                        Execute Request
                      </>
                    )}
                  </button>
                </form>
              </div>

              {/* Live Feed */}
              <div className="bg-card border border-border rounded-2xl p-6 shadow-xl shadow-black/20 overflow-hidden flex flex-col max-h-[600px]">
                <div className="flex items-center justify-between mb-6 flex-shrink-0">
                  <h3 className="text-lg font-bold flex items-center gap-2">
                    <Terminal className="w-5 h-5 text-accent" />
                    Response Stream
                  </h3>
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span className="relative flex h-2 w-2">
                      <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-500 opacity-75"></span>
                      <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500"></span>
                    </span>
                    Live Polling
                  </div>
                </div>

                <div className="space-y-4 overflow-y-auto pr-2 custom-scrollbar flex-1">
                  {isLoading ? (
                    <div className="text-center py-10 text-muted-foreground animate-pulse">
                      Connecting to stream...
                    </div>
                  ) : messages?.length === 0 ? (
                    <div className="text-center py-10 text-muted-foreground border border-dashed border-border rounded-lg">
                      No messages yet. Send the first one!
                    </div>
                  ) : (
                    <AnimatePresence initial={false}>
                      {messages?.map((msg) => (
                        <motion.div
                          key={msg.id}
                          initial={{ opacity: 0, x: -20 }}
                          animate={{ opacity: 1, x: 0 }}
                          exit={{ opacity: 0, scale: 0.9 }}
                          className="bg-background/50 border border-border p-4 rounded-lg group hover:border-primary/30 transition-colors"
                        >
                          <div className="flex justify-between items-start mb-2">
                            <span className="font-mono text-xs text-accent bg-accent/10 px-2 py-0.5 rounded border border-accent/20">
                              @{msg.sender}
                            </span>
                            <span className="flex items-center gap-1 text-[10px] text-muted-foreground">
                              <Clock className="w-3 h-3" />
                              {msg.createdAt && formatDistanceToNow(new Date(msg.createdAt), { addSuffix: true })}
                            </span>
                          </div>
                          <p className="text-sm font-mono text-foreground/90 break-all">
                            {msg.content}
                          </p>
                        </motion.div>
                      ))}
                    </AnimatePresence>
                  )}
                </div>
              </div>

            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// Utility component for Badge if not using standard UI lib
function Badge({ children, variant, className = "" }: { children: React.ReactNode, variant?: "outline", className?: string }) {
  return (
    <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
      variant === "outline" ? "border border-border text-muted-foreground" : "bg-primary text-primary-foreground"
    } ${className}`}>
      {children}
    </span>
  );
}
