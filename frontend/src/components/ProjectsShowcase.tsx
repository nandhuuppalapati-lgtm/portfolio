import { useEffect, useRef, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { AnimatePresence, motion } from 'framer-motion';
import { ArrowRight, Layers, ShieldCheck, X } from 'lucide-react';
import type { ProjectItem } from '../types/portfolio';
import { TiltCard } from './TiltCard';

gsap.registerPlugin(ScrollTrigger);

interface ProjectsShowcaseProps {
  projects: ProjectItem[];
}

export function ProjectsShowcase({ projects }: ProjectsShowcaseProps) {
  const [selected, setSelected] = useState<ProjectItem | null>(null);
  const sectionRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        '.project-roll-card',
        { y: 60, rotationX: 14, rotationY: -6, opacity: 0 },
        {
          y: 0,
          rotationX: 0,
          rotationY: 0,
          opacity: 1,
          duration: 0.85,
          stagger: 0.16,
          ease: 'power3.out',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 84%',
            once: true,
          },
        }
      );
    }, sectionRef);

    return () => ctx.revert();
  }, [projects]);

  return (
    <section id="projects" ref={sectionRef} className="relative px-6 py-24 sm:px-10 lg:px-14">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-14 flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="font-mono-code text-xs uppercase tracking-[0.22em] text-violet-300">
              02 // Systems Built
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
              Featured Engineering Projects
            </h2>
          </div>
          <p className="max-w-md text-sm text-slate-400">
            Click any project to inspect its full request lifecycle, RBAC architecture, and backend modules.
          </p>
        </div>

        <div className="perspective-1000 grid gap-8 lg:grid-cols-2">
          {projects.map((project, idx) => (
            <div
              key={project.id}
              onClick={() => setSelected(project)}
              className="project-roll-card cursor-pointer"
              data-magnetic="true"
            >
              <TiltCard
                className="glass-panel flex h-full flex-col justify-between p-6 sm:p-8"
                glowColor={idx === 0 ? 'rgba(34, 211, 238, 0.2)' : 'rgba(168, 85, 247, 0.2)'}
              >
                <div>
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex items-center gap-3.5">
                      <div className="flex h-11 w-11 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10">
                        <Layers className="h-5 w-5 text-cyan-300" />
                      </div>
                      <div>
                        <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                          {project.title}
                        </h3>
                        <p className="text-xs font-medium text-cyan-300/90">{project.subtitle}</p>
                      </div>
                    </div>
                  </div>

                  {/* Animated Architecture Pipeline */}
                  <div className="mt-6 rounded-xl border border-slate-800/90 bg-slate-950/70 p-4">
                    <div className="mb-2.5 flex items-center justify-between font-mono-code text-[10px] uppercase tracking-wider text-slate-400">
                      <span>Request Architecture Flow</span>
                      <span className="text-emerald-300">LIVE PIPELINE</span>
                    </div>
                    <div className="flex flex-wrap items-center gap-2">
                      {project.architecture_nodes.map((node, nIdx) => (
                        <div key={node} className="flex items-center gap-2">
                          <motion.span
                            animate={{
                              borderColor: [
                                'rgba(51,65,85,0.8)',
                                'rgba(34,211,238,0.65)',
                                'rgba(51,65,85,0.8)',
                              ],
                            }}
                            transition={{
                              duration: 2.8,
                              repeat: Infinity,
                              delay: nIdx * 0.45,
                            }}
                            className="font-mono-code rounded-lg border bg-slate-900/90 px-2.5 py-1 text-[11px] text-slate-200"
                          >
                            {node}
                          </motion.span>
                          {nIdx < project.architecture_nodes.length - 1 && (
                            <ArrowRight className="h-3 w-3 text-cyan-400/70" />
                          )}
                        </div>
                      ))}
                    </div>
                  </div>

                  <ul className="mt-6 space-y-2.5">
                    {project.highlights.map((h, hIdx) => (
                      <li key={hIdx} className="flex items-start gap-2.5 text-sm text-slate-300">
                        <ShieldCheck className="mt-0.5 h-4 w-4 shrink-0 text-violet-400" />
                        <span>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-7 flex flex-wrap items-center justify-between gap-4 border-t border-slate-800/80 pt-5">
                  <div className="flex flex-wrap gap-2">
                    {project.technologies.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-code rounded-lg border border-cyan-400/25 bg-cyan-400/10 px-2.5 py-1 text-[11px] font-medium text-cyan-200"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-violet-300">
                    Inspect Blueprint
                    <ArrowRight className="h-3.5 w-3.5" />
                  </span>
                </div>
              </TiltCard>
            </div>
          ))}
        </div>
      </div>

      {/* Project Blueprint Modal */}
      <AnimatePresence>
        {selected && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setSelected(null)}
            className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/80 p-4 backdrop-blur-md"
          >
            <motion.div
              initial={{ opacity: 0, scale: 0.92, y: 20 }}
              animate={{ opacity: 1, scale: 1, y: 0 }}
              exit={{ opacity: 0, scale: 0.94, y: 16 }}
              transition={{ type: 'spring', stiffness: 280, damping: 24 }}
              onClick={(e) => e.stopPropagation()}
              className="glass-panel w-full max-w-2xl rounded-2xl p-6 sm:p-8"
            >
              <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
                <div>
                  <span className="font-mono-code text-xs uppercase tracking-widest text-cyan-300">
                    System Blueprint
                  </span>
                  <h3 className="font-display mt-1 text-2xl font-bold text-white">
                    {selected.title}
                  </h3>
                  <p className="text-sm text-slate-400">{selected.subtitle}</p>
                </div>
                <button
                  onClick={() => setSelected(null)}
                  className="rounded-xl border border-slate-700 p-2 text-slate-300 transition-colors hover:border-cyan-400 hover:text-white"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-6 grid grid-cols-3 gap-3">
                {Object.entries(selected.metrics).map(([k, v]) => (
                  <div
                    key={k}
                    className="rounded-xl border border-slate-800 bg-slate-900/70 p-3 text-center"
                  >
                    <div className="font-mono-code text-[10px] uppercase text-slate-400">{k}</div>
                    <div className="mt-1 text-xs font-semibold text-cyan-200 sm:text-sm">{v}</div>
                  </div>
                ))}
              </div>

              <div className="mt-6 space-y-3">
                {selected.highlights.map((item, i) => (
                  <div
                    key={i}
                    className="flex items-start gap-3 rounded-xl border border-slate-800/70 bg-slate-950/60 p-3.5 text-sm text-slate-200"
                  >
                    <span className="font-mono-code text-xs text-cyan-400">0{i + 1}</span>
                    <span>{item}</span>
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-2">
                {selected.technologies.map((tech) => (
                  <span
                    key={tech}
                    className="font-mono-code rounded-lg border border-violet-400/30 bg-violet-400/10 px-3 py-1 text-xs text-violet-200"
                  >
                    {tech}
                  </span>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </section>
  );
}
