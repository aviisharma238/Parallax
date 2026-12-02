"use client";

import { useState } from "react";
import { spell } from "@/lib/words";

export function FAQ({ bundleSize, totalCount }: { bundleSize: string; totalCount: number }) {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "How does Parallax ship with zero dependencies?",
      a: "Every figure is built from pure SVG geometry, isometric projections, and requestAnimationFrame spring math. There is no Three.js, Canvas, or external animation runtime.",
    },
    {
      q: "Does it work with Next.js App Router and Server Components?",
      a: "Yes. Every component prerenders its 5:4 aspect-ratio box on the server with zero hydration mismatches, then mounts its SVG and pointer listeners on the client.",
    },
    {
      q: "How do theme colors and dark mode work?",
      a: "Figures inherit six CSS custom properties (--hairline-plate, --hairline-hi, --hairline-edge, --hairline-mid, --hairline-lo, --hairline-stroke) and react automatically to .dark, data-theme=\"dark\", or color-scheme.",
    },
    {
      q: "Can I create custom isometric figures?",
      a: "Yes. Install the hairline-create or hairline-adopt skills to generate self-contained, single-file SVG figures with spring physics from a prompt or existing SVG.",
    },
    {
      q: "What is the bundle footprint?",
      a: `All thirty-three package figures together measure ${bundleSize} gzipped (with ${spell(totalCount)} total shown across the catalogue). Importing a single figure treeshakes only what you use.`,
    },
  ];

  return (
    <section className="section-deferred land-section" aria-labelledby="faq-heading">
      <div className="land-head">
        <span className="land-eyebrow">FAQ</span>
        <h2 id="faq-heading" className="land-h2">
          Common questions.
        </h2>
        <p className="land-sub">
          Everything needed to drop Parallax into Next.js, Vite, or plain DOM projects.
        </p>
      </div>

      <div className="land-card mx-auto mt-10 max-w-[720px] divide-y divide-[var(--color-line)]">
        {faqs.map((faq, i) => {
          const isOpen = openIndex === i;
          const panelId = `faq-panel-${i}`;
          return (
            <div key={faq.q}>
              <button
                type="button"
                aria-expanded={isOpen}
                aria-controls={panelId}
                onClick={() => setOpenIndex(isOpen ? null : i)}
                className="flex w-full cursor-pointer items-center justify-between gap-4 px-5 py-4 text-left text-[14px] font-medium text-ink transition-colors hover:text-ink"
              >
                <span>{faq.q}</span>
                <span className="flex-none text-[16px] leading-none text-muted tabular-nums" aria-hidden="true">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <div id={panelId} className="px-5 pb-4 text-[13.5px] leading-[1.6] text-muted">
                  {faq.a}
                </div>
              )}
            </div>
          );
        })}
      </div>
    </section>
  );
}
