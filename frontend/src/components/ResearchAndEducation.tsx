import { motion } from 'framer-motion';
import { BookOpen, GraduationCap, Sparkles } from 'lucide-react';
import type { EducationItem, PublicationItem } from '../types/portfolio';
import { TiltCard } from './TiltCard';

interface ResearchAndEducationProps {
  publication: PublicationItem;
  education: EducationItem[];
}

export function ResearchAndEducation({ publication, education }: ResearchAndEducationProps) {
  return (
    <section id="research" className="relative px-6 py-24 sm:px-10 lg:px-14">
      <div className="mx-auto max-w-[1440px] space-y-20">
        {/* Research Publication */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="mb-10"
          >
            <span className="font-mono-code text-xs uppercase tracking-[0.22em] text-fuchsia-300">
              04 // Peer-Reviewed Research
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
              Research Publication
            </h2>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 24 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.25 }}
            transition={{ duration: 0.65 }}
          >
            <TiltCard className="glass-panel p-6 sm:p-8" glowColor="rgba(244, 114, 182, 0.18)">
              <div className="flex flex-wrap items-start justify-between gap-4">
                <div className="flex items-start gap-4">
                  <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl border border-fuchsia-400/30 bg-fuchsia-400/10">
                    <BookOpen className="h-6 w-6 text-fuchsia-300" />
                  </div>
                  <div>
                    <div className="flex flex-wrap items-center gap-2">
                      <span className="font-mono-code rounded-md border border-fuchsia-400/30 bg-fuchsia-400/10 px-2.5 py-0.5 text-[11px] font-medium text-fuchsia-200">
                        {publication.role}
                      </span>
                      <span className="font-mono-code text-xs text-cyan-300">
                        {publication.journal} • ISSN: {publication.issn}
                      </span>
                    </div>
                    <h3 className="font-display mt-2 text-xl font-bold leading-snug text-white sm:text-2xl">
                      {publication.title}
                    </h3>
                  </div>
                </div>
              </div>

              <div className="mt-6 grid gap-3 sm:grid-cols-3">
                {publication.highlights.map((item, idx) => (
                  <div
                    key={idx}
                    className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-4 text-sm leading-relaxed text-slate-300"
                  >
                    <Sparkles className="mb-2 h-4 w-4 text-fuchsia-300" />
                    {item}
                  </div>
                ))}
              </div>

              <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-800/80 pt-5">
                {publication.keywords.map((kw) => (
                  <span
                    key={kw}
                    className="font-mono-code rounded-lg border border-slate-700/80 bg-slate-900/70 px-3 py-1 text-xs text-slate-200"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </TiltCard>
          </motion.div>
        </div>

        {/* Education */}
        <div>
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.3 }}
            transition={{ duration: 0.6 }}
            className="mb-10"
          >
            <span className="font-mono-code text-xs uppercase tracking-[0.22em] text-cyan-300">
              05 // Academic Foundation
            </span>
            <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
              Education
            </h2>
          </motion.div>

          <div className="grid gap-6 md:grid-cols-2">
            {education.map((edu, idx) => (
              <motion.div
                key={edu.degree}
                initial={{ opacity: 0, y: 22 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.3 }}
                transition={{ duration: 0.6, delay: idx * 0.12 }}
              >
                <TiltCard className="glass-panel h-full p-6 sm:p-7" glowColor="rgba(34, 211, 238, 0.14)">
                  <div className="flex items-start justify-between gap-4">
                    <div className="flex h-10 w-10 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-400/10">
                      <GraduationCap className="h-5 w-5 text-cyan-300" />
                    </div>
                    <span className="font-mono-code rounded-lg border border-slate-700/70 bg-slate-900/80 px-3 py-1 text-xs text-slate-300">
                      {edu.period}
                    </span>
                  </div>

                  <h3 className="font-display mt-5 text-lg font-bold text-white sm:text-xl">
                    {edu.degree}
                  </h3>
                  <p className="mt-1.5 text-sm text-slate-300">{edu.institution}</p>

                  <div className="mt-6 flex items-center justify-between border-t border-slate-800/80 pt-4">
                    <span className="font-mono-code text-xs uppercase tracking-wider text-slate-400">
                      {edu.score_label}
                    </span>
                    <span className="font-mono-code text-base font-bold text-emerald-300">
                      {edu.score_value}
                    </span>
                  </div>
                </TiltCard>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
