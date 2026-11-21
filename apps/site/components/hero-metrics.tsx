export function HeroMetrics() {
  const metrics = [
    { value: "50+", label: "Isometric Figures", hint: "9 functional shelves" },
    { value: "0", label: "External Dependencies", hint: "Pure SVG stroke math" },
    { value: "60 FPS", label: "Spring Dynamics", hint: "Critically damped physics" },
    { value: "< 15 kB", label: "Gzipped Bundle", hint: "Zero WebGL / 3D bloat" },
    { value: "100%", label: "SSR / RSC Ready", hint: "Zero hydration mismatch" },
  ];

  return (
    <div className="mt-14 w-full">
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3">
        {metrics.map((m) => (
          <div
            key={m.label}
            className="flex flex-col items-center justify-center rounded-xl border border-line bg-white/70 p-4 text-center backdrop-blur-sm shadow-[var(--card)] transition-all duration-200 hover:-translate-y-0.5 hover:shadow-[var(--lift)]"
          >
            <span className="font-mono text-[22px] sm:text-[24px] font-semibold tracking-tight text-ink">
              {m.value}
            </span>
            <span className="mt-1 text-[12.5px] font-medium text-ink">
              {m.label}
            </span>
            <span className="mt-0.5 font-mono text-[11px] text-faint">
              {m.hint}
            </span>
          </div>
        ))}
      </div>
    </div>
  );
}
