"use client";

import { useState } from "react";

interface FAQItem {
  q: string;
  a: string;
}

const FAQS: FAQItem[] = [
  {
    q: "How does Parallax achieve zero external dependencies?",
    a: "Every Parallax figure is calculated from pure mathematical SVG geometry and native browser requestAnimationFrame loops. There are no heavy 3D rendering engines (like Three.js or Babylon), no external physics engines, and no runtime canvas overhead. The package ships with zero third-party npm dependencies.",
  },
  {
    q: "Can I use Parallax in Next.js App Router and Server Components?",
    a: "Yes. Parallax components are fully compatible with Next.js 14, 15, and 16, Vite, Remix, and Astro. On the server, the component safely prerenders its aspect-ratio-locked container with zero hydration mismatch warnings; on the client, the isometric drawing mounts smoothly and attaches interactive pointer listeners.",
  },
  {
    q: "Does Parallax work with Dark Mode, Tailwind CSS, and shadcn/ui?",
    a: "Out of the box. Parallax figures inherit your theme's standard CSS variables (--background, --foreground, --border, and --color-ink). When your user toggles between light and dark mode, the strokes, fills, and shadows automatically adapt without requiring component re-renders.",
  },
  {
    q: "How does the spring physics engine work under the hood?",
    a: "Each figure integrates a critically damped harmonic oscillator (damping ratio ζ = 1.0) with Catmull-Rom cubic splines. When a pointer sweeps across a figure, it imparts a velocity impulse that eases smoothly toward its target without chaotic oscillation, settling in an organic, tactile 300ms glide.",
  },
  {
    q: "Can I generate my own custom isometric figures?",
    a: "Yes! Parallax includes the built-in 'hairline-create' skill. You can describe any isometric machine, product, or UI component in plain English, and the skill generates a single, self-contained SVG drawing with full spring physics and keyboard navigation.",
  },
  {
    q: "What is the bundle size and performance footprint?",
    a: "The entire Parallax library is under 15 kB gzipped. Individual figures can be imported separately via tree-shaking (taking less than 2 kB each). Because all figures render as vector SVG elements rather than WebGL contexts, mobile GPU battery drain and memory footprint remain near zero.",
  },
];

export function FAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const toggle = (idx: number) => {
    setOpenIndex(openIndex === idx ? null : idx);
  };

  return (
    <section className="section-deferred mt-32" aria-labelledby="faq-heading">
      <div className="flex flex-col items-center text-center">
        <span className="font-mono text-[11.5px] uppercase tracking-wider text-muted">
          Questions & Answers
        </span>
        <h2
          id="faq-heading"
          className="mt-2 text-[28px] md:text-[34px] font-normal tracking-tight text-ink"
        >
          Frequently Asked <em className="font-serif italic text-[1.15em]">Questions</em>.
        </h2>
        <p className="mt-3 max-w-[620px] text-[14.5px] leading-relaxed text-muted">
          Everything you need to know about integrating Parallax into modern production applications.
        </p>
      </div>

      <div className="mt-12 mx-auto max-w-[760px] divide-y divide-line rounded-2xl border border-line bg-white shadow-[var(--card)]">
        {FAQS.map((faq, i) => {
          const isOpen = openIndex === i;
          return (
            <div key={faq.q} className="transition-colors">
              <button
                type="button"
                onClick={() => toggle(i)}
                aria-expanded={isOpen}
                className="flex w-full items-center justify-between gap-4 p-5 text-left text-[15px] font-medium text-ink hover:text-black transition-colors"
              >
                <span>{faq.q}</span>
                <span className="flex-none font-mono text-[18px] text-muted transition-transform duration-200">
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <div className="px-5 pb-5 pt-1 text-[13.5px] leading-relaxed text-muted animate-in fade-in duration-200">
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
