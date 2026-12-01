import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { Briefcase, Calendar, CheckCircle2 } from 'lucide-react';
import type { ExperienceItem } from '../types/portfolio';
import { TiltCard } from './TiltCard';

gsap.registerPlugin(ScrollTrigger);

interface ExperienceTimelineProps {
  experience: ExperienceItem[];
}

export function ExperienceTimeline({ experience }: ExperienceTimelineProps) {
  const sectionRef = useRef<HTMLElement | null>(null);
  const spineRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        spineRef.current,
        { scaleY: 0 },
        {
          scaleY: 1,
          ease: 'none',
          scrollTrigger: {
            trigger: sectionRef.current,
            start: 'top 68%',
            end: 'bottom 72%',
            scrub: 0.8,
          },
        }
      );

      gsap.utils.toArray<HTMLElement>('.exp-roll-card').forEach((card) => {
        gsap.fromTo(
          card,
          { y: 55, rotationX: 16, opacity: 0 },
          {
            y: 0,
            rotationX: 0,
            opacity: 1,
            transformOrigin: '50% 0%',
            duration: 0.8,
            ease: 'power3.out',
            scrollTrigger: {
              trigger: card,
              start: 'top 88%',
              once: true,
            },
          }
        );
      });
    }, sectionRef);

    return () => ctx.revert();
  }, [experience]);

  return (
    <section id="experience" ref={sectionRef} className="relative px-6 py-24 sm:px-10 lg:px-14">
      <div className="mx-auto max-w-[1440px]">
        <div className="mb-14">
          <span className="font-mono-code text-xs uppercase tracking-[0.22em] text-cyan-300">
            01 // Career Trajectory
          </span>
          <h2 className="font-display mt-2 text-3xl font-bold text-white sm:text-4xl">
            Professional Experience
          </h2>
        </div>

        <div className="relative pl-8 sm:pl-12">
          <div className="absolute bottom-2 left-3 top-2 w-[2px] bg-slate-800 sm:left-5" />
          <div
            ref={spineRef}
            className="absolute bottom-2 left-3 top-2 w-[2px] origin-top bg-gradient-to-b from-cyan-400 via-violet-500 to-fuchsia-400 shadow-[0_0_12px_rgba(34,211,238,0.6)] sm:left-5"
          />

          <div className="space-y-10">
            {experience.map((item) => (
              <div key={item.id} className="exp-roll-card perspective-1000 relative">
                <div className="absolute -left-[29px] top-7 flex h-5 w-5 items-center justify-center rounded-full border border-cyan-400/70 bg-[#030712] sm:-left-[37px]">
                  <span
                    className={`h-2.5 w-2.5 rounded-full ${
                      item.current
                        ? 'animate-pulse bg-emerald-400 shadow-[0_0_12px_#34d399]'
                        : 'bg-cyan-400 shadow-[0_0_10px_#22d3ee]'
                    }`}
                  />
                </div>

                <TiltCard
                  className="glass-panel p-6 sm:p-8"
                  glowColor={item.current ? 'rgba(52, 211, 153, 0.14)' : 'rgba(34, 211, 238, 0.14)'}
                >
                  <div className="flex flex-wrap items-start justify-between gap-4">
                    <div>
                      <div className="flex flex-wrap items-center gap-2.5">
                        <Briefcase className="h-4 w-4 text-cyan-300" />
                        <h3 className="font-display text-xl font-bold text-white sm:text-2xl">
                          {item.role}
                        </h3>
                        {item.current && (
                          <span className="rounded-full border border-emerald-400/40 bg-emerald-400/15 px-2.5 py-0.5 font-mono-code text-[11px] font-medium text-emerald-300">
                            ACTIVE
                          </span>
                        )}
                      </div>
                      <p className="mt-1 text-base font-medium text-violet-300">{item.company}</p>
                    </div>

                    <div className="flex items-center gap-2 rounded-xl border border-slate-700/70 bg-slate-900/75 px-3.5 py-1.5 font-mono-code text-xs text-slate-300">
                      <Calendar className="h-3.5 w-3.5 text-cyan-300" />
                      {item.period}
                    </div>
                  </div>

                  <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                    {item.highlights.map((bullet, bIdx) => (
                      <li
                        key={bIdx}
                        className="flex items-start gap-2.5 text-sm leading-relaxed text-slate-300"
                      >
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-cyan-400" />
                        <span>{bullet}</span>
                      </li>
                    ))}
                  </ul>

                  <div className="mt-6 flex flex-wrap gap-2 border-t border-slate-800/80 pt-5">
                    {item.stack.map((tech) => (
                      <span
                        key={tech}
                        className="font-mono-code rounded-lg border border-slate-700/70 bg-slate-900/75 px-2.5 py-1 text-[11px] text-slate-300"
                      >
                        {tech}
                      </span>
                    ))}
                  </div>
                </TiltCard>
              </div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
