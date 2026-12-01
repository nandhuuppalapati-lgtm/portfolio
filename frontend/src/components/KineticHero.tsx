import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { ArrowDown, ArrowUpRight, Mail, Phone, Terminal } from 'lucide-react';
import type { Profile } from '../types/portfolio';
import { MagneticButton } from './MagneticButton';

gsap.registerPlugin(ScrollTrigger);

interface KineticHeroProps {
  profile: Profile;
  onOpenApiExplorer: () => void;
}

const HIGHLIGHTS = [
  { value: '~1 Year', label: 'Full Stack Experience', accent: 'text-cyan-300' },
  { value: 'ERP & LegalTech', label: 'Production Platforms', accent: 'text-violet-300' },
  { value: 'ISSN 2226-0439', label: 'Published Research', accent: 'text-emerald-300' },
];

export function KineticHero({ profile, onOpenApiExplorer }: KineticHeroProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const leftColRef = useRef<HTMLDivElement | null>(null);
  const nameWords = profile.name.split(' ');

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.from('.hero-word', {
        y: 42,
        rotationX: -65,
        opacity: 0,
        transformOrigin: '50% 50% -20px',
        duration: 0.85,
        stagger: 0.07,
        ease: 'power4.out',
      });

      gsap.from('.hero-fade', {
        y: 22,
        opacity: 0,
        duration: 0.75,
        stagger: 0.08,
        delay: 0.3,
        ease: 'power3.out',
      });

      gsap.to(leftColRef.current, {
        y: -45,
        ease: 'none',
        scrollTrigger: {
          trigger: sectionRef.current,
          start: 'top top',
          end: 'bottom top',
          scrub: 1,
        },
      });
    }, sectionRef);

    return () => ctx.revert();
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className="relative flex min-h-screen flex-col justify-center px-6 pb-14 pt-28 sm:px-10 lg:px-14"
    >
      <div className="mx-auto grid w-full max-w-[1440px] items-center gap-12 lg:grid-cols-12">
        {/* Left: Kinetic Typography & CTA */}
        <div ref={leftColRef} className="lg:col-span-7">
          <div className="hero-fade mb-6 inline-flex items-center gap-2.5 rounded-full border border-emerald-400/35 bg-emerald-400/10 px-4 py-1.5 text-xs font-medium text-emerald-300">
            <span className="relative flex h-2 w-2">
              <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-emerald-400 opacity-75" />
              <span className="relative inline-flex h-2 w-2 rounded-full bg-emerald-400" />
            </span>
            <span>{profile.availability}</span>
          </div>

          <h1 className="perspective-1000 font-display flex flex-wrap gap-x-3.5 gap-y-1 text-4xl font-bold leading-[1.12] tracking-tight text-white sm:text-5xl lg:text-6xl">
            {nameWords.map((word, idx) => (
              <span
                key={`${word}-${idx}`}
                className={`hero-word inline-block ${
                  idx >= nameWords.length - 2 ? 'gradient-text' : 'text-white'
                }`}
              >
                {word}
              </span>
            ))}
          </h1>

          <div className="hero-fade mt-6 flex flex-wrap items-center gap-3">
            <span className="font-mono-code rounded-lg border border-cyan-400/35 bg-cyan-400/10 px-3.5 py-1.5 text-sm font-semibold text-cyan-200">
              {profile.role}
            </span>
            <span className="text-sm text-slate-300">
              Python • FastAPI • React.js • PostgreSQL • Node.js
            </span>
          </div>

          <p className="hero-fade mt-6 max-w-2xl text-base leading-relaxed text-slate-300 sm:text-lg">
            {profile.summary}
          </p>

          <div className="hero-fade mt-8 flex flex-wrap items-center gap-4">
            <MagneticButton
              href="#projects"
              className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-cyan-400 to-violet-500 px-6 py-3.5 text-sm font-semibold text-slate-950 shadow-[0_0_32px_rgba(34,211,238,0.35)] transition-shadow hover:shadow-[0_0_44px_rgba(168,85,247,0.55)]"
            >
              Explore Projects
              <ArrowUpRight className="h-4 w-4" />
            </MagneticButton>

            <MagneticButton
              onClick={onOpenApiExplorer}
              className="glass-panel inline-flex items-center gap-2 rounded-xl px-5 py-3.5 text-sm font-medium text-slate-100 transition-colors hover:border-cyan-400/50 hover:text-cyan-200"
            >
              <Terminal className="h-4 w-4 text-cyan-300" />
              Inspect FastAPI Live
            </MagneticButton>

            <MagneticButton
              href="#contact"
              className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/60 px-5 py-3.5 text-sm font-medium text-slate-200 transition-colors hover:border-slate-500 hover:text-white"
            >
              <Mail className="h-4 w-4" />
              Get in Touch
            </MagneticButton>
          </div>

          {/* Impact Metrics Strip */}
          <div className="hero-fade mt-9 grid grid-cols-1 gap-3 sm:grid-cols-3">
            {HIGHLIGHTS.map((item) => (
              <div
                key={item.label}
                className="glass-panel rounded-xl px-4 py-3"
              >
                <div className={`font-display text-base font-bold ${item.accent}`}>
                  {item.value}
                </div>
                <div className="mt-0.5 text-xs text-slate-400">{item.label}</div>
              </div>
            ))}
          </div>

          <div className="hero-fade mt-7 flex flex-wrap items-center gap-6 text-xs text-slate-400">
            <a
              href={`mailto:${profile.email}`}
              className="flex items-center gap-2 transition-colors hover:text-cyan-300"
            >
              <Mail className="h-3.5 w-3.5 text-cyan-400" />
              {profile.email}
            </a>
            <a
              href={`tel:${profile.phone.replace(/[^+\d]/g, '')}`}
              className="flex items-center gap-2 transition-colors hover:text-cyan-300"
            >
              <Phone className="h-3.5 w-3.5 text-violet-400" />
              {profile.phone}
            </a>
          </div>
        </div>

        {/* Right: Open 3D Stage for the Three.js Sculpture */}
        <div className="hidden lg:col-span-5 lg:block" aria-hidden="true" />
      </div>

      {/* Scroll Down Cue */}
      <a
        href="#experience"
        className="hero-fade mx-auto mt-10 flex items-center gap-2 font-mono-code text-[11px] uppercase tracking-[0.2em] text-slate-400 transition-colors hover:text-cyan-300"
      >
        <span>Scroll to Roll 3D</span>
        <ArrowDown className="h-3.5 w-3.5 animate-bounce text-cyan-400" />
      </a>
    </section>
  );
}
