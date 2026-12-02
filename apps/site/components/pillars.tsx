import type { ReactNode } from "react";

interface PillarProps {
  icon: ReactNode;
  title: string;
  badge: string;
  description: string;
}

function PillarCard({ icon, title, badge, description }: PillarProps) {
  return (
    <div className="land-card flex flex-col justify-between p-5">
      <div>
        <div className="flex items-center justify-between">
          <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-stone text-ink">
            {icon}
          </div>
          <code className="rounded-md bg-stone px-2 py-0.5 text-[11px] text-muted">{badge}</code>
        </div>
        <h3 className="mt-4 text-[14.5px] font-medium tracking-tight text-ink">{title}</h3>
        <p className="mt-1.5 text-[13px] leading-[1.55] text-muted">{description}</p>
      </div>
    </div>
  );
}

/** Four core architectural guarantees matching the package and docs invariants. */
export function Pillars({ bundleSize }: { bundleSize: string }) {
  return (
    <section className="land-section" aria-labelledby="pillars-heading">
      <div className="land-head">
        <span className="land-eyebrow">Architecture</span>
        <h2 id="pillars-heading" className="land-h2">
          Engineered for lightweight speed.
        </h2>
        <p className="land-sub">
          Built for production React and vanilla TypeScript apps with zero runtime bloat and exact vector strokes.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <PillarCard
          icon={
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M8 1.75 13.5 5v6L8 14.25 2.5 11V5L8 1.75Z" />
              <path d="M8 8 2.5 5M8 8l5.5-3M8 8v6.25" />
            </svg>
          }
          badge="0 deps"
          title="Zero Dependencies"
          description={`Pure mathematical SVG geometry. No Three.js, WebGL, or Lottie runtime—${bundleSize} gzipped for all thirty-three figures.`}
        />

        <PillarCard
          icon={
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M1.75 8h2.25l1.5-4 3 8 2.5-6 1.5 2h1.75" />
            </svg>
          }
          badge="60 fps"
          title="Spring Dynamics"
          description="Critically damped harmonic motion and pointer-coupled impulses settle cleanly without bounce or layout thrash."
        />

        <PillarCard
          icon={
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <rect x="2" y="2.5" width="12" height="9" rx="1.75" />
              <path d="M5.5 14h5M8 11.5V14" />
            </svg>
          }
          badge="RSC ready"
          title="Zero Hydration Mismatch"
          description="Server-renders a locked 5:4 aspect-ratio stage box, then mounts the interactive SVG strictly on the client."
        />

        <PillarCard
          icon={
            <svg viewBox="0 0 16 16" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <circle cx="8" cy="8" r="3" />
              <path d="M8 1.75v1.5M8 12.75v1.5M1.75 8h1.5M12.75 8h1.5M3.6 3.6l1.05 1.05M11.35 11.35l1.05 1.05M3.6 12.4l1.05-1.05M11.35 4.65l1.05-1.05" />
            </svg>
          }
          badge="6 tokens"
          title="Token & Theme Reactive"
          description="Responds to six CSS custom properties, dark ancestors, or system color-scheme with full reduced-motion support."
        />
      </div>
    </section>
  );
}
