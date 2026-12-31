import { FIGURES } from "@/lib/figures";

/** Feature comparison using the same .tbl-card + .table-scroll primitives as /docs. */
export function Comparison({ bundleSize }: { bundleSize: string }) {
  const rows = [
    { feature: "Gzipped bundle", parallax: `${bundleSize} (all ${FIGURES.length})`, threejs: "500 kB+", lottie: "60–200 kB", cssOnly: "Varies" },
    { feature: "Dependencies", parallax: "0 (Pure SVG)", threejs: "Three / R3F", lottie: "lottie-web", cssOnly: "None" },
    { feature: "Renderer", parallax: "Vector SVG", threejs: "WebGL canvas", lottie: "Canvas / JSON", cssOnly: "DOM" },
    { feature: "SSR / RSC", parallax: "Zero mismatch", threejs: "Client only", lottie: "Client only", cssOnly: "Static" },
    { feature: "Theme tokens", parallax: "6 CSS variables", threejs: "Custom shaders", lottie: "Static fills", cssOnly: "CSS variables" },
    { feature: "Motion model", parallax: "Spring physics", threejs: "Custom loop", lottie: "Baked frames", cssOnly: "Keyframes" },
    { feature: "Pointer response", parallax: "Continuous 2D", threejs: "Raycasting", lottie: "Limited", cssOnly: "Hover / active" },
  ];

  return (
    <section className="land-section" aria-labelledby="comparison-heading">
      <div className="land-head">
        <span className="land-eyebrow">Comparison</span>
        <h2 id="comparison-heading" className="land-h2">
          Lightweight by construction.
        </h2>
        <p className="land-sub">
          How mathematical SVG compares against 3D canvases, baked JSON animations, and static CSS.
        </p>
      </div>

      <div className="tbl-card table-scroll mt-10" tabIndex={0} role="region" aria-label="Comparison with other animation approaches">
        <table className="props">
          <thead>
            <tr>
              <th>Capability</th>
              <th className="text-ink">Parallax</th>
              <th>Three.js / WebGL</th>
              <th>Lottie</th>
              <th>CSS only</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((row) => (
              <tr key={row.feature}>
                <td className="font-medium text-ink">{row.feature}</td>
                <td className="font-medium !text-ink">{row.parallax}</td>
                <td>{row.threejs}</td>
                <td className="text-muted">{row.lottie}</td>
                <td className="text-muted">{row.cssOnly}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  );
}
