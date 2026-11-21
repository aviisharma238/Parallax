export function Comparison() {
  const rows = [
    {
      feature: "Gzipped Bundle Size",
      parallax: "< 15 kB",
      threejs: "500 kB+ (Heavy)",
      lottie: "60 kB - 200 kB",
      cssOnly: "Varies",
    },
    {
      feature: "Runtime Dependencies",
      parallax: "0 (Pure SVG)",
      threejs: "Many (Three, R3F)",
      lottie: "lottie-web engine",
      cssOnly: "None",
    },
    {
      feature: "Rendering Technology",
      parallax: "Pure Vector SVG",
      threejs: "WebGL Canvas Context",
      lottie: "Canvas / JSON SVG",
      cssOnly: "DOM elements",
    },
    {
      feature: "SSR / RSC Compatibility",
      parallax: "Instant / 0 mismatch",
      threejs: "Client-only (No SSR)",
      lottie: "Client-only (Canvas)",
      cssOnly: "Static only",
    },
    {
      feature: "Theme Reactivity",
      parallax: "CSS Variables / Tokens",
      threejs: "Custom Shaders / Rerender",
      lottie: "Static hardcoded hex",
      cssOnly: "CSS Variables",
    },
    {
      feature: "Spring Physics Engine",
      parallax: "60fps Critical Damping",
      threejs: "Custom tick loop",
      lottie: "Baked keyframes only",
      cssOnly: "Linear / Bezier ease",
    },
    {
      feature: "Pointer Interactivity",
      parallax: "Real-time coordinates",
      threejs: "Raycasting required",
      lottie: "None or limited",
      cssOnly: "Hover / Active only",
    },
  ];

  return (
    <section className="section-deferred mt-32" aria-labelledby="comparison-heading">
      <div className="flex flex-col items-center text-center">
        <span className="font-mono text-[11.5px] uppercase tracking-wider text-muted">
          Architectural Edge
        </span>
        <h2
          id="comparison-heading"
          className="mt-2 text-[28px] md:text-[34px] font-normal tracking-tight text-ink"
        >
          Why choose <em className="font-serif italic text-[1.15em]">Parallax</em>?
        </h2>
        <p className="mt-3 max-w-[620px] text-[14.5px] leading-relaxed text-muted">
          Compare Parallax against traditional heavy 3D canvases, baked animations, and brittle CSS.
        </p>
      </div>

      <div className="mt-12 overflow-x-auto rounded-2xl border border-line bg-white shadow-[var(--card)]">
        <table className="w-full text-left text-[13px] border-collapse">
          <thead>
            <tr className="border-b border-line bg-stone/40">
              <th className="py-4 px-5 font-medium text-ink">Capability</th>
              <th className="py-4 px-5 font-semibold text-ink bg-stone/70 border-x border-line/60">
                <span className="flex items-center gap-1.5">
                  <span className="h-2 w-2 rounded-full bg-ink" />
                  Parallax
                </span>
              </th>
              <th className="py-4 px-5 font-medium text-muted">Three.js / WebGL</th>
              <th className="py-4 px-5 font-medium text-muted">Lottie / Canvas</th>
              <th className="py-4 px-5 font-medium text-muted">CSS Keyframes</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-line">
            {rows.map((row) => (
              <tr key={row.feature} className="hover:bg-stone/20 transition-colors">
                <td className="py-3.5 px-5 font-medium text-ink whitespace-nowrap">
                  {row.feature}
                </td>
                <td className="py-3.5 px-5 font-mono text-[12.5px] font-semibold text-ink bg-stone/40 border-x border-line/60 whitespace-nowrap">
                  {row.parallax}
                </td>
                <td className="py-3.5 px-5 font-mono text-[12px] text-muted whitespace-nowrap">
                  {row.threejs}
                </td>
                <td className="py-3.5 px-5 font-mono text-[12px] text-muted whitespace-nowrap">
                  {row.lottie}
                </td>
                <td className="py-3.5 px-5 font-mono text-[12px] text-muted whitespace-nowrap">
                  {row.cssOnly}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
