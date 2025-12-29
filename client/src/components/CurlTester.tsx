import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Copy, Check, Loader, ChevronDown, ChevronUp } from "lucide-react";
import { CodeBlock } from "./CodeBlock";

interface CurlTesterProps {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  baseUrl: string;
  description: string;
}

export function CurlTester({ method, path, baseUrl, description }: CurlTesterProps) {
  const [response, setResponse] = useState<any>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [copiedCurl, setCopiedCurl] = useState(false);
  const [expanded, setExpanded] = useState(false);

  const fullUrl = `${baseUrl}${path}`;
  const curlCommand = `curl -X ${method} "${fullUrl}" \\
  -H "Content-Type: application/json"`;

  const executeCurl = async () => {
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
        responseTime: Math.random() * 100 + 50, // Simulated response time
      });
      setExpanded(true);
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to execute request");
    } finally {
      setLoading(false);
    }
  };

  const copyCurl = () => {
    navigator.clipboard.writeText(curlCommand);
    setCopiedCurl(true);
    setTimeout(() => setCopiedCurl(false), 2000);
  };

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return "bg-green-500/20 text-green-400 border-green-500/30";
    if (status >= 400 && status < 500) return "bg-yellow-500/20 text-yellow-400 border-yellow-500/30";
    if (status >= 500) return "bg-red-500/20 text-red-400 border-red-500/30";
    return "bg-gray-500/20 text-gray-400 border-gray-500/30";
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
      className="border border-border/50 rounded-lg overflow-hidden bg-card/30 hover:border-border/80 transition-colors"
    >
      {/* Header */}
      <button
        onClick={() => setExpanded(!expanded)}
        className="w-full p-4 md:p-6 flex flex-col sm:flex-row sm:items-center gap-4 hover:bg-card/20 transition-colors text-left"
      >
        <div className="flex items-center gap-3 min-w-0 flex-1">
          <span
            className={`px-2.5 py-1 rounded text-xs font-bold border whitespace-nowrap ${methodColors[method]}`}
          >
            {method}
          </span>
          <code className="text-xs md:text-sm font-mono text-muted-foreground break-all">{path}</code>
        </div>
        <div className="flex items-center gap-2">
          {response && (
            <span
              className={`px-2.5 py-1 rounded text-xs font-mono font-bold border ${getStatusColor(
                response.status
              )}`}
            >
              {response.status}
            </span>
          )}
          {expanded ? (
            <ChevronUp className="w-5 h-5 text-muted-foreground flex-shrink-0" />
          ) : (
            <ChevronDown className="w-5 h-5 text-muted-foreground flex-shrink-0" />
          )}
        </div>
      </button>

      {/* Expanded Content */}
      <AnimatePresence>
        {expanded && (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="border-t border-border/30"
          >
            <div className="p-4 md:p-6 space-y-6">
              {/* Description */}
              <div>
                <p className="text-sm text-muted-foreground">{description}</p>
              </div>

              {/* cURL Command */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                    cURL Command
                  </h4>
                  <button
                    onClick={copyCurl}
                    className="flex items-center gap-1 px-2 py-1 text-xs text-muted-foreground hover:text-foreground transition-colors"
                  >
                    {copiedCurl ? (
                      <>
                        <Check className="w-3 h-3 text-green-400" />
                        Copied
                      </>
                    ) : (
                      <>
                        <Copy className="w-3 h-3" />
                        Copy
                      </>
                    )}
                  </button>
                </div>
                <CodeBlock code={curlCommand} label="BASH" />
              </div>

              {/* Execute Button */}
              <button
                onClick={executeCurl}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground rounded-md font-semibold text-sm hover:bg-primary/90 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                {loading ? (
                  <>
                    <Loader className="w-4 h-4 animate-spin" />
                    Executing...
                  </>
                ) : (
                  <>
                    <Play className="w-4 h-4" />
                    Execute Request
                  </>
                )}
              </button>

              {/* Error */}
              {error && (
                <div className="bg-red-500/10 border border-red-500/30 rounded p-4">
                  <p className="text-sm text-red-400">{error}</p>
                </div>
              )}

              {/* Response */}
              {response && !loading && (
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-4 pt-4 border-t border-border/30"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 justify-between">
                    <div className="space-y-1">
                      <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                        Response
                      </h4>
                      <div className="flex flex-wrap gap-3 text-xs text-muted-foreground">
                        <span className={`px-2 py-1 rounded ${getStatusColor(response.status)}`}>
                          Status: {response.status}
                        </span>
                        <span className="px-2 py-1 rounded bg-secondary/50">
                          Time: {response.timestamp}
                        </span>
                        <span className="px-2 py-1 rounded bg-secondary/50">
                          Items: {Array.isArray(response.data) ? response.data.length : 1}
                        </span>
                      </div>
                    </div>
                  </div>

                  <div className="max-h-96 overflow-auto">
                    <CodeBlock
                      code={JSON.stringify(response.data, null, 2)}
                      label="JSON"
                    />
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </motion.div>
  );
}
