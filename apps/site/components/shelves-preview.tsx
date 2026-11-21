interface ShelfCategory {
  id: string;
  title: string;
  color: string;
  badge: string;
  description: string;
  figures: string[];
}

const CATEGORIES: ShelfCategory[] = [
  {
    id: "interfaces",
    title: "Interfaces",
    color: "#6366f1",
    badge: "10 Figures",
    description: "App chrome, layered sheets, dialog modals, segmented tabs, and floating drop drawers.",
    figures: ["Modal", "Dropdown", "Segmented", "Sheet", "Drawer", "Riffle"],
  },
  {
    id: "data",
    title: "Data & Metrics",
    color: "#2563eb",
    badge: "6 Figures",
    description: "Dynamic density histograms, 24-station sparklines, topological terrains, and sales funnels.",
    figures: ["Histogram", "Terrain v2", "Sparkline", "Funnel", "Plot"],
  },
  {
    id: "machines",
    title: "Machines & Motion",
    color: "#f59e0b",
    badge: "5 Figures",
    description: "Rotational turntables, Geneva indexers, mechanical lifts, and continuous friction escapements.",
    figures: ["Geneva", "Turntable", "Elevator", "Slow", "Hopper"],
  },
  {
    id: "coding",
    title: "Coding & Devtools",
    color: "#0ea5e9",
    badge: "8 Figures",
    description: "Git branch merges, deployment liftoffs, cluster topologies, and AST format trees.",
    figures: ["Branches", "Pipeline", "Cluster", "Terminal", "Deploy"],
  },
  {
    id: "security",
    title: "Security & Systems",
    color: "#8b5cf6",
    badge: "5 Figures",
    description: "Vault doors, combination dials, biometric patches, and secure lockers.",
    figures: ["Vault", "Padlock", "Lockers", "Clearance", "Patch"],
  },
  {
    id: "connectivity",
    title: "Connectivity & Net",
    color: "#ec4899",
    badge: "6 Figures",
    description: "Satellite dishes, packet mesh routers, physical relays, and multi-port bus hubs.",
    figures: ["Router", "Hub", "Relay", "Dish", "Plug"],
  },
];

export function ShelvesPreview() {
  return (
    <section className="section-deferred mt-28" aria-labelledby="shelves-heading">
      <div className="flex flex-col items-center text-center">
        <span className="font-mono text-[11.5px] uppercase tracking-wider text-muted">
          Catalog Architecture
        </span>
        <h2
          id="shelves-heading"
          className="mt-2 text-[26px] md:text-[32px] font-normal tracking-tight text-ink"
        >
          Organized across <em className="font-serif italic text-[1.15em]">domain shelves</em>.
        </h2>
        <p className="mt-3 max-w-[620px] text-[14.5px] leading-relaxed text-muted">
          Over 50 figures categorized by function: from tactile micro-interactions to mechanical
          clockwork and technical infrastructure.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
        {CATEGORIES.map((cat) => (
          <a
            key={cat.id}
            href={`/figures#${cat.id}`}
            className="group relative flex flex-col justify-between rounded-xl border border-line bg-white p-5 shadow-[var(--card)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--lift)]"
          >
            <div>
              <div className="flex items-center justify-between pb-3 border-b border-line">
                <div className="flex items-center gap-2">
                  <span
                    className="inline-block h-2 w-2 rounded-full"
                    style={{ backgroundColor: cat.color }}
                    aria-hidden="true"
                  />
                  <h3 className="text-[15px] font-medium tracking-tight text-ink group-hover:text-black">
                    {cat.title}
                  </h3>
                </div>
                <span className="font-mono text-[11px] text-faint border border-line/80 px-2 py-0.5 rounded-full">
                  {cat.badge}
                </span>
              </div>
              <p className="mt-3 text-[13px] leading-relaxed text-muted">
                {cat.description}
              </p>
            </div>

            <div className="mt-5 pt-3 border-t border-line/50 flex flex-wrap gap-1.5">
              {cat.figures.map((fig) => (
                <span
                  key={fig}
                  className="rounded bg-stone/70 px-2 py-0.5 font-mono text-[11px] text-muted group-hover:bg-stone group-hover:text-ink transition-colors"
                >
                  {fig}
                </span>
              ))}
            </div>
          </a>
        ))}
      </div>

      <div className="mt-10 text-center">
        <a
          href="/figures"
          className="btn btn-primary press inline-flex items-center gap-2 text-[14px]"
        >
          <span>Browse All 50+ Figures</span>
          <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth="2">
            <path strokeLinecap="round" strokeLinejoin="round" d="M14 5l7 7m0 0l-7 7m7-7H3" />
          </svg>
        </a>
      </div>
    </section>
  );
}
