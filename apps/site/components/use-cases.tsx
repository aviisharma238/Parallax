interface UseCase {
  title: string;
  badge: string;
  description: string;
  highlight: string;
  figures: string[];
}

const USE_CASES: UseCase[] = [
  {
    title: "Hero & Landing Page Anchors",
    badge: "First Impressions",
    description: "Draw visitors in with smooth, zero-latency isometric kinetic visuals that establish product depth and technical sophistication.",
    highlight: "100/100 Core Web Vitals with sub-0.5s LCP and zero canvas layout shifts.",
    figures: ["Terrain v2", "Assembly", "Exploded", "Turntable"],
  },
  {
    title: "Interactive Developer Dashboards",
    badge: "Metrics & Data",
    description: "Upgrade flat charts into tactile, reactive data landscapes. Let users hover and scrub across density histograms, elevation terrains, and sparklines.",
    highlight: "Real-time Catmull-Rom cubic interpolation and velocity impulse response.",
    figures: ["Histogram", "Sparkline", "Plot", "Funnel"],
  },
  {
    title: "Expressive Empty States",
    badge: "UX Micro-Delight",
    description: "Transform blank onboarding views, empty tables, and zero-inbox states into memorable brand moments with interactive mechanical figures.",
    highlight: "Graceful fallbacks and responsive 5:4 bounding boxes.",
    figures: ["Drawer", "Basket", "Vault", "Settle"],
  },
  {
    title: "DevOps & Architecture Diagrams",
    badge: "Technical Topology",
    description: "Communicate distributed microservices, CI/CD pipelines, cluster deployments, and git branches with animated isometric clarity.",
    highlight: "Vector clarity that scales crisply from mobile viewports to 4K displays.",
    figures: ["Pipeline", "Cluster", "Branches", "Deploy"],
  },
];

export function UseCases() {
  return (
    <section className="section-deferred mt-32" aria-labelledby="use-cases-heading">
      <div className="flex flex-col items-center text-center">
        <span className="font-mono text-[11.5px] uppercase tracking-wider text-muted">
          Design Applications
        </span>
        <h2
          id="use-cases-heading"
          className="mt-2 text-[28px] md:text-[34px] font-normal tracking-tight text-ink"
        >
          Built for <em className="font-serif italic text-[1.15em]">high-craft</em> interfaces.
        </h2>
        <p className="mt-3 max-w-[620px] text-[14.5px] leading-relaxed text-muted">
          From developer landing pages to complex data platforms, Parallax brings depth and motion
          without sacrificing performance or bundle size.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        {USE_CASES.map((uc) => (
          <div
            key={uc.title}
            className="group flex flex-col justify-between rounded-2xl border border-line bg-white p-6 shadow-[var(--card)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--lift)]"
          >
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <span className="font-mono text-[11px] font-medium text-ink bg-stone/70 border border-line px-2.5 py-0.5 rounded-full uppercase tracking-wider">
                  {uc.badge}
                </span>
                <span className="text-[12px] font-mono text-faint">
                  Production Pattern
                </span>
              </div>
              <h3 className="mt-4 text-[17px] font-medium tracking-tight text-ink group-hover:text-black">
                {uc.title}
              </h3>
              <p className="mt-2 text-[13.5px] leading-relaxed text-muted">
                {uc.description}
              </p>
            </div>

            <div className="mt-6 pt-4 border-t border-line/60">
              <p className="text-[12.5px] text-ink font-medium">
                <span className="text-muted font-normal">Advantage: </span>
                {uc.highlight}
              </p>
              <div className="mt-3 flex items-center gap-1.5 flex-wrap">
                {uc.figures.map((fig) => (
                  <span
                    key={fig}
                    className="rounded bg-stone/60 px-2 py-0.5 font-mono text-[11px] text-muted border border-line/40"
                  >
                    {fig}
                  </span>
                ))}
              </div>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}
