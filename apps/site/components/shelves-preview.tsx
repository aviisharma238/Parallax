import { ENTRIES, SHELVES, type ShelfId } from "@/lib/catalogue";

const DESCRIPTIONS: Record<ShelfId, string> = {
  interfaces: "App chrome, layered sheets, modals, menus, and segmented rails.",
  data: "Elevation terrains, histograms, trend sparklines, and card riffles.",
  machines: "Geneva indexers, turntables, elevators, and escapement belts.",
  devices: "Mechanical keyboards, layered handsets, and hinge-reactive laptops.",
  coding: "Terminals, git branches, CI/CD pipelines, clusters, and deploy pads.",
  security: "Vault doors, combination dials, padlocks, lockers, and rate gates.",
  connectivity: "Satellite dishes, mesh routers, patch panels, hubs, and relays.",
  empty: "Quiet optical and mechanical instruments for zero-result states.",
  marks: "Interactive company tributes built with the hairline-create skill.",
};

/** Nine domain shelves derived directly from lib/catalogue.ts so counts and names never drift. */
export function ShelvesPreview() {
  return (
    <section className="section-deferred land-section" aria-labelledby="shelves-heading">
      <div className="land-head">
        <span className="land-eyebrow">Catalogue</span>
        <h2 id="shelves-heading" className="land-h2">
          Organized across {SHELVES.length} domain shelves.
        </h2>
        <p className="land-sub">
          {ENTRIES.length} figures in total—from core package components to custom scenes generated with the skill.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        {SHELVES.map((shelf) => (
          <a key={shelf.id} href={`/figures#${shelf.id}`} className="land-card flex flex-col justify-between p-5">
            <div>
              <div className="flex items-center justify-between border-b border-[var(--color-line)] pb-2.5">
                <div className="flex items-center gap-2">
                  <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: shelf.color }} aria-hidden="true" />
                  <h3 className="text-[14.5px] font-medium tracking-tight text-ink">{shelf.title}</h3>
                </div>
                <span className="text-[12px] text-muted tabular-nums">
                  {shelf.figures.length} figures
                </span>
              </div>
              <p className="mt-2.5 text-[13px] leading-[1.55] text-muted">{DESCRIPTIONS[shelf.id]}</p>
            </div>

            <div className="mt-4 flex flex-wrap gap-1.5 border-t border-[var(--color-line)] pt-3">
              {shelf.figures.slice(0, 4).map((fig) => (
                <span key={fig.id} className="rounded-md bg-stone px-2 py-0.5 text-[11.5px] text-muted">
                  {fig.name}
                </span>
              ))}
              {shelf.figures.length > 4 && (
                <span className="px-1 py-0.5 text-[11.5px] text-faint tabular-nums">+{shelf.figures.length - 4}</span>
              )}
            </div>
          </a>
        ))}
      </div>

      <div className="mt-8 text-center">
        <a href="/figures" className="btn btn-primary press">
          Browse all {ENTRIES.length} figures
        </a>
      </div>
    </section>
  );
}
