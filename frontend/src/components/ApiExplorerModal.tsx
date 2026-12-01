import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import { ExternalLink, Play, Terminal, X } from 'lucide-react';
import { probeEndpoint } from '../api/client';

interface ApiExplorerModalProps {
  open: boolean;
  onClose: () => void;
}

const ENDPOINTS = [
  { method: 'GET', path: '/api/health', desc: 'Service heartbeat & timestamp' },
  { method: 'GET', path: '/api/portfolio', desc: 'Complete resume & architecture graph' },
  { method: 'GET', path: '/api/skills?category=backend', desc: 'Filtered backend skills' },
  { method: 'GET', path: '/api/projects', desc: 'Enterprise ERP & Lexora Legal systems' },
];

export function ApiExplorerModal({ open, onClose }: ApiExplorerModalProps) {
  const [selectedPath, setSelectedPath] = useState(ENDPOINTS[0].path);
  const [result, setResult] = useState<{
    status: number;
    latencyMs: number;
    payload: unknown;
  } | null>(null);
  const [loading, setLoading] = useState(false);

  const runProbe = async (path: string) => {
    setSelectedPath(path);
    setLoading(true);
    try {
      const res = await probeEndpoint(path);
      setResult(res);
    } catch (err) {
      setResult({
        status: 500,
        latencyMs: 0,
        payload: { error: err instanceof Error ? err.message : 'Request failed' },
      });
    } finally {
      setLoading(false);
    }
  };

  return (
    <AnimatePresence>
      {open && (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          onClick={onClose}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
        >
          <motion.div
            initial={{ opacity: 0, y: 24, scale: 0.95 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 16, scale: 0.95 }}
            transition={{ type: 'spring', stiffness: 300, damping: 25 }}
            onClick={(e) => e.stopPropagation()}
            className="glass-panel flex max-h-[85vh] w-full max-w-3xl flex-col overflow-hidden rounded-2xl"
          >
            <div className="flex items-center justify-between border-b border-slate-800 px-6 py-4">
              <div className="flex items-center gap-2.5">
                <Terminal className="h-4 w-4 text-cyan-300" />
                <span className="font-display text-base font-bold text-white">
                  Live FastAPI Telemetry Console
                </span>
              </div>
              <div className="flex items-center gap-3">
                <a
                  href="/docs"
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex items-center gap-1.5 rounded-lg border border-cyan-400/30 bg-cyan-400/10 px-3 py-1.5 font-mono-code text-xs text-cyan-200 hover:bg-cyan-400/20"
                >
                  Swagger UI
                  <ExternalLink className="h-3 w-3" />
                </a>
                <button
                  onClick={onClose}
                  className="rounded-lg border border-slate-700 p-1.5 text-slate-300 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>
            </div>

            <div className="grid flex-1 overflow-hidden md:grid-cols-12">
              <div className="space-y-2 border-b border-slate-800 p-4 md:col-span-5 md:border-b-0 md:border-r">
                {ENDPOINTS.map((ep) => (
                  <button
                    key={ep.path}
                    onClick={() => runProbe(ep.path)}
                    className={`w-full rounded-xl border p-3 text-left transition-all ${
                      selectedPath === ep.path
                        ? 'border-cyan-400/60 bg-cyan-400/10'
                        : 'border-slate-800 bg-slate-900/50 hover:border-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-mono-code rounded bg-emerald-400/15 px-1.5 py-0.5 text-[10px] font-bold text-emerald-300">
                        {ep.method}
                      </span>
                      <Play className="h-3 w-3 text-cyan-300" />
                    </div>
                    <div className="font-mono-code mt-1.5 text-xs font-medium text-white">
                      {ep.path}
                    </div>
                    <div className="mt-0.5 text-[11px] text-slate-400">{ep.desc}</div>
                  </button>
                ))}
              </div>

              <div className="flex flex-col overflow-hidden bg-slate-950/80 p-4 md:col-span-7">
                <div className="mb-3 flex items-center justify-between font-mono-code text-xs">
                  <span className="text-slate-400">Response Payload</span>
                  {result && (
                    <span className="text-emerald-300">
                      HTTP {result.status} • {result.latencyMs}ms
                    </span>
                  )}
                </div>
                <pre className="font-mono-code flex-1 overflow-auto whitespace-pre-wrap break-words rounded-xl border border-slate-800/80 bg-slate-950 p-4 text-xs leading-relaxed text-cyan-200">
                  {loading
                    ? '// Querying FastAPI endpoint...'
                    : result
                      ? JSON.stringify(result.payload, null, 2)
                      : '// Select an endpoint on the left to execute a live GET request.'}
                </pre>
              </div>
            </div>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
