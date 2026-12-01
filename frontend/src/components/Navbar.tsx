import { motion, useScroll, useSpring } from 'framer-motion';
import { Shield, Terminal, Sparkles } from 'lucide-react';

interface NavbarProps {
  onOpenApiExplorer: () => void;
  onOpenAdminPortal: () => void;
  apiLatencyMs: number | null;
}

const NAV_ITEMS = [
  { label: 'Experience', href: '#experience' },
  { label: 'Projects', href: '#projects' },
  { label: 'Skills', href: '#skills' },
  { label: 'Research', href: '#research' },
  { label: 'Contact', href: '#contact' },
];

export function Navbar({ onOpenApiExplorer, onOpenAdminPortal, apiLatencyMs }: NavbarProps) {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, { stiffness: 180, damping: 28, restDelta: 0.001 });

  return (
    <motion.header
      initial={{ y: -80, opacity: 0 }}
      animate={{ y: 0, opacity: 1 }}
      transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1] }}
      className="fixed inset-x-0 top-0 z-40 px-4 pt-4 sm:px-8"
    >
      <div className="glass-panel mx-auto flex max-w-[1440px] items-center justify-between rounded-2xl px-4 py-3 sm:px-6">
        <a href="#top" className="group flex items-center gap-2.5">
          <div className="relative flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-400/20 to-violet-500/20 border border-cyan-400/30">
            <Sparkles className="h-4 w-4 text-cyan-300 transition-transform duration-300 group-hover:rotate-12" />
            <span className="absolute -right-0.5 -top-0.5 h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]" />
          </div>
          <div className="leading-tight">
            <span className="font-display block text-sm font-semibold tracking-tight text-white">
              Bhavya Nandini
            </span>
            <span className="font-mono-code block text-[10px] uppercase tracking-widest text-cyan-300/80">
              Full Stack Dev
            </span>
          </div>
        </a>

        <nav className="hidden items-center gap-6 md:flex">
          {NAV_ITEMS.map((item) => (
            <a
              key={item.href}
              href={item.href}
              className="text-sm font-medium text-slate-300 transition-colors hover:text-cyan-300"
            >
              {item.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2.5">
          <button
            onClick={onOpenAdminPortal}
            className="inline-flex items-center gap-1.5 rounded-xl border border-violet-400/35 bg-violet-400/10 px-3 py-2 text-xs font-medium text-violet-200 transition-all hover:border-violet-300/60 hover:bg-violet-400/20"
          >
            <Shield className="h-3.5 w-3.5 text-violet-300" />
            <span className="font-mono-code">Admin</span>
          </button>

          <button
            onClick={onOpenApiExplorer}
            className="group flex items-center gap-2 rounded-xl border border-cyan-400/30 bg-cyan-400/10 px-3.5 py-2 text-xs font-medium text-cyan-200 transition-all hover:border-cyan-300/60 hover:bg-cyan-400/20"
          >
            <Terminal className="h-3.5 w-3.5 text-cyan-300" />
            <span className="font-mono-code">API Console</span>
            {apiLatencyMs !== null && (
              <span className="rounded-md bg-emerald-400/15 px-1.5 py-0.5 font-mono-code text-[10px] text-emerald-300">
                {apiLatencyMs}ms
              </span>
            )}
          </button>
        </div>
      </div>

      {/* Scroll Progress Beam */}
      <motion.div
        style={{ scaleX }}
        className="mx-auto mt-1 h-[2px] max-w-[1440px] origin-left rounded-full bg-gradient-to-r from-cyan-400 via-violet-500 to-fuchsia-400"
      />
    </motion.header>
  );
}
