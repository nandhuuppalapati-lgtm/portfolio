import { useEffect, useRef } from 'react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';

gsap.registerPlugin(ScrollTrigger);

const STACK_ITEMS = [
  'Python',
  'FastAPI',
  'React.js',
  'PostgreSQL',
  'Neon',
  'MongoDB Atlas',
  'Django',
  'Node.js',
  'Express.js',
  'JWT & RBAC',
  'REST APIs',
  'Swagger',
  'Pydantic',
  'JavaScript',
];

export function TechMarquee() {
  const wrapperRef = useRef<HTMLDivElement | null>(null);
  const trackRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.to(trackRef.current, {
        xPercent: -28,
        ease: 'none',
        scrollTrigger: {
          trigger: wrapperRef.current,
          start: 'top bottom',
          end: 'bottom top',
          scrub: 0.9,
        },
      });
    }, wrapperRef);

    return () => ctx.revert();
  }, []);

  const repeated = [...STACK_ITEMS, ...STACK_ITEMS, ...STACK_ITEMS];

  return (
    <div
      ref={wrapperRef}
      className="relative overflow-hidden border-y border-slate-800/70 bg-slate-950/55 py-5 backdrop-blur-md"
    >
      <div ref={trackRef} className="flex w-max items-center gap-6 px-6">
        {repeated.map((item, idx) => (
          <div key={`${item}-${idx}`} className="flex items-center gap-6">
            <span className="font-display whitespace-nowrap text-sm font-semibold tracking-wide text-slate-300 sm:text-base">
              {item}
            </span>
            <span className="h-1.5 w-1.5 rounded-full bg-cyan-400/70" />
          </div>
        ))}
      </div>
    </div>
  );
}
