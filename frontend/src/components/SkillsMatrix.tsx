import { useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import type { SkillCategory } from '../types/portfolio';

interface SkillsMatrixProps {
  skills: SkillCategory[];
}

export function SkillsMatrix({ skills }: SkillsMatrixProps) {
  const [activeTab, setActiveTab] = useState<string>('all');

  const visibleCategories =
    activeTab === 'all' ? skills : skills.filter((cat) => cat.id === activeTab);

  return (
    <section id="skills" className="relative px-6 py-24 sm:px-10 lg:px-14">
      <div className="mx-auto max-w-[1440px]">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.3 }}
          transition={{ duration: 0.6 }}
          className="mb-10"
        >
          <span className="font-mono-code text-xs uppercase tracking-[0.22em] text-emerald-300">
            03 // Technical Arsenal
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
            Skills & Core Engineering Concepts
          </h2>
        </motion.div>

        {/* Shared-Element layoutId Filter Tabs */}
        <div className="mb-10 flex flex-wrap gap-2">
          <button
            onClick={() => setActiveTab('all')}
            className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
              activeTab === 'all' ? 'text-slate-950' : 'text-slate-300 hover:text-white'
            }`}
          >
            {activeTab === 'all' && (
              <motion.span
                layoutId="skillTabPill"
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-400 to-emerald-400"
              />
            )}
            <span className="relative z-10">All Domains</span>
          </button>

          {skills.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setActiveTab(cat.id)}
              className={`relative rounded-xl px-4 py-2 text-xs font-semibold transition-colors ${
                activeTab === cat.id ? 'text-slate-950' : 'text-slate-300 hover:text-white'
              }`}
            >
              {activeTab === cat.id && (
                <motion.span
                  layoutId="skillTabPill"
                  transition={{ type: 'spring', stiffness: 360, damping: 28 }}
                  className="absolute inset-0 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-400"
                />
              )}
              <span className="relative z-10">{cat.title}</span>
            </button>
          ))}
        </div>

        <motion.div layout className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          <AnimatePresence mode="popLayout">
            {visibleCategories.map((cat) => (
              <motion.div
                layout
                key={cat.id}
                initial={{ opacity: 0, scale: 0.94 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.92 }}
                transition={{ duration: 0.35 }}
                className="glass-panel rounded-2xl p-6"
              >
                <div className="flex items-center justify-between">
                  <h3 className="font-display text-lg font-bold text-white">{cat.title}</h3>
                  <span
                    className="h-2.5 w-2.5 rounded-full"
                    style={{
                      backgroundColor: cat.accent,
                      boxShadow: `0 0 12px ${cat.accent}`,
                    }}
                  />
                </div>

                <div className="mt-5 flex flex-wrap gap-2.5">
                  {cat.items.map((skill, idx) => (
                    <motion.span
                      key={skill}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ delay: idx * 0.04 }}
                      whileHover={{
                        y: -3,
                        scale: 1.04,
                        borderColor: cat.accent,
                      }}
                      className="font-mono-code rounded-xl border border-slate-700/80 bg-slate-900/80 px-3 py-1.5 text-xs font-medium text-slate-200 transition-shadow hover:shadow-[0_0_18px_rgba(34,211,238,0.2)]"
                    >
                      {skill}
                    </motion.span>
                  ))}
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>
      </div>
    </section>
  );
}
