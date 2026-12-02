import { ENTRIES, SHELVES } from "@/lib/catalogue";
import { FIGURES } from "@/lib/figures";

/** Compact 4-column architecture strip derived from live catalogue and build-size metrics. */
export function HeroMetrics({ bundleSize }: { bundleSize: string }) {
  const metrics = [
    { value: String(FIGURES.length), label: "Package Figures", hint: "Pure SVG React & DOM" },
    { value: String(ENTRIES.length), label: "Total Showcase", hint: `${SHELVES.length} domain shelves` },
    { value: "0", label: "Dependencies", hint: "Zero WebGL or canvas" },
    { value: bundleSize, label: "Gzipped Bundle", hint: "Tree-shakeable ESM" },
  ];

  return (
    <section aria-label="Library metrics" className="mt-12 w-full">
      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {metrics.map((m) => (
          <div key={m.label} className="land-card flex flex-col items-center justify-center px-4 py-4 text-center">
            <span className="text-[22px] font-medium tracking-tight text-ink tabular-nums">{m.value}</span>
            <span className="mt-1 text-[13px] font-medium text-ink">{m.label}</span>
            <span className="mt-0.5 text-[12px] text-muted">{m.hint}</span>
          </div>
        ))}
      </div>
    </section>
  );
}
