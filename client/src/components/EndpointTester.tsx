import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Copy, Check, Loader } from "lucide-react";
import { CodeBlock } from "./CodeBlock";
import { useToast } from "@/hooks/use-toast";

interface EndpointTesterProps {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  baseUrl: string;
}

export function EndpointTester({ method, path, baseUrl }: EndpointTesterProps) {
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const [expanded, setExpanded] = useState(false);
  const { toast } = useToast();

  const fullUrl = `${baseUrl}${path}`;

  const executeRequest = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch(fullUrl, {
        method,
        headers: { "Content-Type": "application/json" },
      });
      const data = await response.json();
      setResponse({
        status: response.status,
        data,
        timestamp: new Date().toLocaleTimeString(),
      });
      setExpanded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to execute request");
      toast({
        title: "Error",
        description: "Failed to execute request",
        variant: "destructive",
        duration: 2000,
      });
    } finally {
      setLoading(false);
    }
  };

  const copyUrl = () => {
    navigator.clipboard.writeText(fullUrl);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const methodColors = {
    GET: "bg-blue-500/15 text-blue-400 border-blue-500/20",
    POST: "bg-green-500/15 text-green-400 border-green-500/20",
    PUT: "bg-orange-500/15 text-orange-400 border-orange-500/20",
    DELETE: "bg-red-500/15 text-red-400 border-red-500/20",
  };

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className="bg-card border border-border/50 rounded-lg p-4 md:p-6 space-y-4"
    >
      {/* URL Bar */}
      <div className="flex flex-col sm:flex-row gap-3 items-stretch sm:items-center">
        <div className="flex items-center gap-2 min-w-0 flex-1">
          <span
            className={`px-3 py-1 rounded-md font-mono text-xs md:text-sm font-bold border whitespace-nowrap ${methodColors[method]}`}
          >
            {method}
          </span>
          <div className="min-w-0 flex-1 bg-background/50 border border-border rounded-md px-3 py-2 flex items-center justify-between gap-2 overflow-hidden">
            <code className="text-xs md:text-sm text-muted-foreground font-mono truncate">
              {fullUrl}
            </code>
            <button
              onClick={copyUrl}
              className="flex-shrink-0 p-1.5 hover:bg-secondary rounded transition-colors"
              title="Copy URL"
            >
              {copied ? (
                <Check className="w-4 h-4 text-green-400" />
              ) : (
                <Copy className="w-4 h-4 text-muted-foreground" />
              )}
            </button>
          </div>
        </div>

        {/* Execute Button */}
        <button
          onClick={executeRequest}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-4 py-2 bg-primary text-primary-foreground rounded-md font-semibold text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors whitespace-nowrap"
        >
          {loading ? (
            <>
              <Loader className="w-4 h-4 animate-spin" />
              <span className="hidden sm:inline">Executing...</span>
            </>
          ) : (
            <>
              <Play className="w-4 h-4" />
              <span className="hidden sm:inline">Execute</span>
            </>
          )}
        </button>
      </div>

      {/* Response Section */}
      <AnimatePresence>
        {response && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-border pt-4"
          >
            <div className="space-y-3">
              {/* Status Bar */}
              <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4 text-xs text-muted-foreground">
                <div
                  className={`px-3 py-1 rounded font-mono font-semibold ${
                    response.status >= 200 && response.status < 300
                      ? "bg-green-500/20 text-green-400"
                      : response.status >= 400 && response.status < 500
                      ? "bg-yellow-500/20 text-yellow-400"
                      : "bg-red-500/20 text-red-400"
                  }`}
                >
                  {response.status}
                </div>
                <span className="text-muted-foreground">
                  {response.timestamp}
                </span>
              </div>

              {/* Response Body */}
              <div className="space-y-2">
                <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                  Response Body
                </h4>
                <div className="max-h-96 overflow-auto">
                  <CodeBlock
                    code={JSON.stringify(response.data, null, 2)}
                    label="JSON"
                  />
                </div>
              </div>
            </div>
          </motion.div>
        )}

        {error && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-border pt-4 border-red-500/20 bg-red-500/10 rounded-md p-3"
          >
            <p className="text-sm text-red-400">{error}</p>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
