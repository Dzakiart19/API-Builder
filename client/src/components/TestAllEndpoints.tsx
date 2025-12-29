import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Play, Loader, AlertCircle, CheckCircle } from "lucide-react";
import { CodeBlock } from "./CodeBlock";

interface EndpointResult {
  path: string;
  method: string;
  status: number;
  data: any;
  timestamp: string;
  loading?: boolean;
  error?: string;
}

interface TestAllEndpointsProps {
  baseUrl: string;
  endpoints: Array<{ method: "GET" | "POST" | "PUT" | "DELETE"; path: string; description: string }>;
}

export function TestAllEndpoints({ baseUrl, endpoints }: TestAllEndpointsProps) {
  const [results, setResults] = useState<EndpointResult[]>([]);
  const [loading, setLoading] = useState(false);

  const testAllEndpoints = async () => {
    setLoading(true);
    setResults([]);

    // Initialize loading states
    const initialResults = endpoints.map((ep) => ({
      path: ep.path.split('?')[0],
      method: ep.method,
      status: 0,
      data: null,
      timestamp: new Date().toLocaleTimeString(),
      loading: true,
    }));
    setResults(initialResults);

    // Test all endpoints in parallel
    const testPromises = endpoints.map(async (endpoint) => {
      try {
        const fullUrl = `${baseUrl}${endpoint.path}`;
        const response = await fetch(fullUrl, {
          method: endpoint.method,
          headers: { "Content-Type": "application/json" },
        });
        const data = await response.json();

        return {
          path: endpoint.path.split('?')[0],
          method: endpoint.method,
          status: response.status,
          data,
          timestamp: new Date().toLocaleTimeString(),
          loading: false,
        };
      } catch (error) {
        return {
          path: endpoint.path.split('?')[0],
          method: endpoint.method,
          status: 0,
          data: null,
          timestamp: new Date().toLocaleTimeString(),
          loading: false,
          error: error instanceof Error ? error.message : "Failed to fetch",
        };
      }
    });

    const allResults = await Promise.all(testPromises);
    setResults(allResults);
    setLoading(false);
  };

  const getStatusColor = (status: number) => {
    if (status >= 200 && status < 300) return "bg-green-500/20 text-green-400";
    if (status >= 400 && status < 500) return "bg-yellow-500/20 text-yellow-400";
    if (status >= 500) return "bg-red-500/20 text-red-400";
    return "bg-gray-500/20 text-gray-400";
  };

  const successCount = results.filter((r) => r.status >= 200 && r.status < 300).length;
  const totalCount = results.length;

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center">
        <button
          onClick={testAllEndpoints}
          disabled={loading}
          className="flex items-center justify-center gap-2 px-6 py-3 bg-gradient-to-r from-primary to-primary/80 text-primary-foreground rounded-lg font-semibold text-base hover:from-primary/90 hover:to-primary/70 disabled:opacity-50 disabled:cursor-not-allowed transition-all active:scale-95"
        >
          {loading ? (
            <>
              <Loader className="w-5 h-5 animate-spin" />
              Testing All Endpoints...
            </>
          ) : (
            <>
              <Play className="w-5 h-5" />
              Test All Endpoints
            </>
          )}
        </button>
        {results.length > 0 && (
          <div className="flex items-center gap-3 px-4 py-3 bg-card border border-border rounded-lg">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-5 h-5 text-green-400" />
              <span className="text-sm font-semibold">
                {successCount} / {totalCount} Success
              </span>
            </div>
          </div>
        )}
      </div>

      {/* Results */}
      <AnimatePresence>
        {results.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-4"
          >
            {results.map((result, idx) => (
              <motion.div
                key={idx}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: idx * 0.05 }}
                className={`border rounded-lg p-4 md:p-6 transition-all ${
                  result.error || result.status === 0
                    ? "border-red-500/30 bg-red-500/5"
                    : result.status >= 200 && result.status < 300
                    ? "border-green-500/30 bg-green-500/5"
                    : "border-yellow-500/30 bg-yellow-500/5"
                }`}
              >
                <div className="space-y-4">
                  {/* Header */}
                  <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-4">
                    <div className="flex items-center gap-2 min-w-0">
                      <span
                        className={`px-2.5 py-1 rounded text-xs font-bold border whitespace-nowrap ${
                          result.method === "GET"
                            ? "bg-blue-500/15 text-blue-400 border-blue-500/20"
                            : result.method === "POST"
                            ? "bg-green-500/15 text-green-400 border-green-500/20"
                            : "bg-yellow-500/15 text-yellow-400 border-yellow-500/20"
                        }`}
                      >
                        {result.method}
                      </span>
                      <code className="text-xs md:text-sm font-mono text-muted-foreground break-all">
                        {result.path}
                      </code>
                    </div>
                    {result.loading ? (
                      <Loader className="w-4 h-4 animate-spin text-primary flex-shrink-0" />
                    ) : result.error ? (
                      <AlertCircle className="w-4 h-4 text-red-400 flex-shrink-0" />
                    ) : (
                      <span
                        className={`px-2.5 py-1 rounded text-xs font-mono font-bold border flex-shrink-0 ${getStatusColor(
                          result.status
                        )}`}
                      >
                        {result.status}
                      </span>
                    )}
                  </div>

                  {/* Error Message */}
                  {result.error && (
                    <div className="bg-red-500/10 border border-red-500/20 rounded p-3">
                      <p className="text-sm text-red-400">{result.error}</p>
                    </div>
                  )}

                  {/* Response Body */}
                  {result.data && !result.loading && (
                    <div className="space-y-2">
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                          Response ({Array.isArray(result.data) ? result.data.length : "1"} items)
                        </h4>
                        <span className="text-xs text-muted-foreground">{result.timestamp}</span>
                      </div>
                      <div className="max-h-64 md:max-h-96 overflow-auto">
                        <CodeBlock
                          code={JSON.stringify(result.data, null, 2)}
                          label="JSON"
                        />
                      </div>
                    </div>
                  )}
                </div>
              </motion.div>
            ))}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
