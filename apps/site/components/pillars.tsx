import type { ReactNode } from "react";

interface PillarProps {
  icon: ReactNode;
  title: string;
  badge: string;
  description: string;
}

function PillarCard({ icon, title, badge, description }: PillarProps) {
  return (
    <div className="flex flex-col justify-between rounded-xl border border-line bg-white p-6 shadow-[var(--card)] transition-all duration-200 hover:shadow-[var(--lift)]">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex h-10 w-10 items-center justify-center rounded-lg border border-line bg-stone/50 text-ink">
            {icon}
          </div>
          <span className="font-mono text-[11px] text-faint border border-line/80 px-2 py-0.5 rounded-full">
            {badge}
          </span>
        </div>
        <h3 className="mt-5 text-[15px] font-medium tracking-tight text-ink">
          {title}
        </h3>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          {description}
        </p>
      </div>
    </div>
  );
}

export function Pillars() {
  return (
    <section className="mt-28" aria-labelledby="pillars-heading">
      <div className="flex flex-col items-center text-center">
        <span className="font-mono text-[11.5px] uppercase tracking-wider text-muted">
          Engine Architecture
        </span>
        <h2
          id="pillars-heading"
          className="mt-2 text-[26px] md:text-[32px] font-normal tracking-tight text-ink"
        >
          Engineered for <em className="font-serif italic text-[1.15em]">lightweight</em> speed.
        </h2>
        <p className="mt-3 max-w-[620px] text-[14.5px] leading-relaxed text-muted">
          Designed from the ground up for modern developer stacks: zero heavy bloat,
          immediate rendering, and mathematically exact strokes.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {/* Pillar 1 */}
        <PillarCard
          icon={
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M20.24 12.24a6 6 0 0 0-8.49-8.49L5 10.5V19h8.5z" />
              <line x1="16" y1="8" x2="2" y2="22" />
              <line x1="17.5" y1="15" x2="9" y2="15" />
            </svg>
          }
          badge="0 npm deps"
          title="Zero Dependencies"
          description="Pure mathematical SVG stroke geometry. No Three.js, WebGL canvas overhead, or heavy animation libraries. Tiny bundle footprint."
        />

        {/* Pillar 2 */}
        <PillarCard
          icon={
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <path d="M2 12h2.5l2-5 4 10 4-10 2 5H22" />
            </svg>
          }
          badge="60fps native"
          title="Spring Dynamics"
          description="Continuous harmonic damping, velocity impulses, and Catmull-Rom cubic splines running on hardware-accelerated animation frames."
        />

        {/* Pillar 3 */}
        <PillarCard
          icon={
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <rect x="2" y="3" width="20" height="14" rx="2" ry="2" />
              <line x1="8" y1="21" x2="16" y2="21" />
              <line x1="12" y1="17" x2="12" y2="21" />
            </svg>
          }
          badge="RSC ready"
          title="React Server Components"
          description="Full SSR and SSG compatibility with zero hydration mismatch errors. Ready for Next.js App Router, Remix, Vite, and Astro."
        />

        {/* Pillar 4 */}
        <PillarCard
          icon={
            <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="1.75" strokeLinecap="round" strokeLinejoin="round">
              <circle cx="12" cy="12" r="5" />
              <path d="M12 1v2M12 21v2M4.22 4.22l1.42 1.42M18.36 18.36l1.42 1.42M1 12h2M21 12h2M4.22 19.78l1.42-1.42M18.36 5.64l1.42-1.42" />
            </svg>
          }
          badge="CSS tokens"
          title="Theme & Token Reactive"
          description="Seamlessly adapts to light, dark, or system mode. Inherits Tailwind CSS and shadcn theme variables with automatic contrast."
        />
      </div>
    </section>
  );
}
