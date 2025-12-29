import { Badge } from "@/components/ui/badge";
import { CodeBlock } from "./CodeBlock";
import { motion } from "framer-motion";

interface EndpointCardProps {
  method: "GET" | "POST" | "PUT" | "DELETE";
  path: string;
  description: string;
  exampleRequest?: string;
  exampleResponse: string;
}

export function EndpointCard({ method, path, description, exampleRequest, exampleResponse }: EndpointCardProps) {
  const methodColors = {
    GET: "bg-blue-500/15 text-blue-400 border-blue-500/20",
    POST: "bg-green-500/15 text-green-400 border-green-500/20",
    PUT: "bg-orange-500/15 text-orange-400 border-orange-500/20",
    DELETE: "bg-red-500/15 text-red-400 border-red-500/20",
  };

  return (
    <motion.div 
      initial={{ opacity: 0, y: 20 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.5 }}
      className="bg-card border border-border/50 rounded-xl p-6 shadow-lg backdrop-blur-sm"
    >
      <div className="flex flex-col md:flex-row md:items-center gap-4 mb-4">
        <span className={`px-3 py-1 rounded-md font-mono text-sm font-bold border ${methodColors[method]}`}>
          {method}
        </span>
        <code className="text-lg font-mono text-muted-foreground bg-muted/30 px-3 py-1 rounded-md">
          {path}
        </code>
      </div>
      
      <p className="text-muted-foreground mb-6 text-sm md:text-base leading-relaxed">
        {description}
      </p>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {exampleRequest && (
          <div>
            <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Request Body</h4>
            <CodeBlock code={exampleRequest} label="JSON" />
          </div>
        )}
        <div className={!exampleRequest ? "lg:col-span-2" : ""}>
          <h4 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">Response</h4>
          <CodeBlock code={exampleResponse} label="JSON" />
        </div>
      </div>
    </motion.div>
  );
}
