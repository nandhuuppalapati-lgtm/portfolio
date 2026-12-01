import { useEffect, useState } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { motion } from 'framer-motion';
import { fetchPortfolio } from './api/client';
import { AdminPortalModal } from './components/AdminPortalModal';
import { ApiExplorerModal } from './components/ApiExplorerModal';
import { ContactSection } from './components/ContactSection';
import { CustomCursor } from './components/CustomCursor';
import { ExperienceTimeline } from './components/ExperienceTimeline';
import { KineticHero } from './components/KineticHero';
import { Navbar } from './components/Navbar';
import { ProjectsShowcase } from './components/ProjectsShowcase';
import { ResearchAndEducation } from './components/ResearchAndEducation';
import { SkillsMatrix } from './components/SkillsMatrix';
import { TechMarquee } from './components/TechMarquee';
import { ThreeScene } from './components/ThreeScene';
import type { PortfolioData } from './types/portfolio';

gsap.registerPlugin(ScrollTrigger);

export function App() {
  const [data, setData] = useState<PortfolioData | null>(null);
  const [latencyMs, setLatencyMs] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [apiModalOpen, setApiModalOpen] = useState(false);
  const [adminModalOpen, setAdminModalOpen] = useState(() => window.location.hash === '#admin');

  useEffect(() => {
    let active = true;
    fetchPortfolio()
      .then((res) => {
        if (!active) return;
        setData(res.data);
        setLatencyMs(res.latencyMs);
        requestAnimationFrame(() => ScrollTrigger.refresh());
      })
      .catch((err) => {
        if (!active) return;
        setError(err instanceof Error ? err.message : 'Unable to reach FastAPI backend');
      });
    return () => {
      active = false;
    };
  }, []);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <ThreeScene />
      <CustomCursor />

      <Navbar
        onOpenApiExplorer={() => setApiModalOpen(true)}
        onOpenAdminPortal={() => setAdminModalOpen(true)}
        apiLatencyMs={latencyMs}
      />

      <main className="relative z-10">
        {!data && !error && (
          <div className="flex min-h-screen flex-col items-center justify-center gap-4">
            <motion.div
              animate={{ rotate: 360 }}
              transition={{ repeat: Infinity, duration: 1.4, ease: 'linear' }}
              className="h-12 w-12 rounded-full border-2 border-cyan-400/20 border-t-cyan-400"
            />
            <p className="font-mono-code text-xs uppercase tracking-widest text-cyan-300">
              Hydrating from FastAPI...
            </p>
          </div>
        )}

        {error && (
          <div className="flex min-h-screen items-center justify-center px-4">
            <div className="glass-panel max-w-md rounded-2xl p-6 text-center">
              <p className="font-display text-lg font-bold text-rose-300">Backend Unreachable</p>
              <p className="mt-2 text-sm text-slate-300">{error}</p>
            </div>
          </div>
        )}

        {data && (
          <>
            <KineticHero
              profile={data.profile}
              onOpenApiExplorer={() => setApiModalOpen(true)}
            />
            <TechMarquee />
            <ExperienceTimeline experience={data.experience} />
            <ProjectsShowcase projects={data.projects} />
            <SkillsMatrix skills={data.skills} />
            <ResearchAndEducation
              publication={data.publication}
              education={data.education}
            />
            <ContactSection profile={data.profile} />

            <footer className="border-t border-slate-800/70 px-6 py-8 text-center text-xs text-slate-500 sm:px-10">
              <p className="font-mono-code">
                Engineered with FastAPI + React + Three.js + GSAP ScrollTrigger •{' '}
                {data.profile.name}
              </p>
            </footer>
          </>
        )}
      </main>

      <ApiExplorerModal open={apiModalOpen} onClose={() => setApiModalOpen(false)} />
      {data && (
        <AdminPortalModal
          open={adminModalOpen}
          onClose={() => setAdminModalOpen(false)}
          portfolio={data}
          onPortfolioUpdated={(updated) => setData(updated)}
        />
      )}
    </div>
  );
}

export default App;
