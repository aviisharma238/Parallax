"use client";

import { Exploded, Phosphor } from "parallax-ui/react";
import { MadeFrame } from "./made-frame";

interface BentoCardProps {
  id: string;
  shelf: string;
  shelfHref: string;
  shelfColor: string;
  name: string;
  tagline: string;
  description: string;
  children: React.ReactNode;
}

function BentoCard({
  shelf,
  shelfHref,
  shelfColor,
  name,
  tagline,
  description,
  children,
}: BentoCardProps) {
  return (
    <article className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-line bg-white p-5 shadow-[var(--card)] transition-all duration-300 hover:-translate-y-1 hover:shadow-[var(--lift-lg)]">
      {/* Top Shelf Bar */}
      <div className="flex items-center justify-between pb-3 border-b border-line">
        <div className="flex items-center gap-2">
          <span
            className="inline-block h-2 w-2 rounded-full"
            style={{ backgroundColor: shelfColor }}
            aria-hidden="true"
          />
          <a
            href={shelfHref}
            className="text-[12px] font-mono tracking-wide text-muted hover:text-ink transition-colors uppercase"
          >
            {shelf}
          </a>
        </div>
        <span className="text-[11px] font-mono text-faint">Live Stage</span>
      </div>

      {/* Interactive Figure Stage */}
      <div className="my-4 overflow-hidden rounded-xl bg-stone/40 border border-line/60">
        <div className="relative aspect-[5/4] w-full flex items-center justify-center">
          {children}
        </div>
      </div>

      {/* Card Content & Action */}
      <div className="pt-2">
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[16px] font-medium tracking-tight text-ink group-hover:text-black">
            {name}
          </h3>
          <span className="text-[12px] font-mono text-muted">{tagline}</span>
        </div>
        <p className="mt-2 text-[13px] leading-relaxed text-muted">
          {description}
        </p>
        <div className="mt-4 flex items-center gap-1.5 text-[12.5px] font-medium text-ink">
          <a
            href={shelfHref}
            className="inline-flex items-center gap-1 hover:underline underline-offset-4"
          >
            Explore in {shelf} catalog
            <svg
              className="h-3.5 w-3.5 transition-transform duration-200 group-hover:translate-x-1"
              fill="none"
              viewBox="0 0 24 24"
              stroke="currentColor"
              strokeWidth="2"
            >
              <path strokeLinecap="round" strokeLinejoin="round" d="M9 5l7 7-7 7" />
            </svg>
          </a>
        </div>
      </div>
    </article>
  );
}

export function FeaturedBento() {
  return (
    <section className="mt-28" aria-labelledby="featured-bento-heading">
      <div className="flex flex-col items-center text-center">
        <span className="font-mono text-[11.5px] uppercase tracking-wider text-muted">
          Curated Showcase
        </span>
        <h2
          id="featured-bento-heading"
          className="mt-2 text-[26px] md:text-[32px] font-normal tracking-tight text-ink"
        >
          Kinetic depth, drawn with <em className="font-serif italic text-[1.15em]">precision</em>.
        </h2>
        <p className="mt-3 max-w-[620px] text-[14.5px] leading-relaxed text-muted">
          Every figure calculates harmonic velocity, edge clipping, and isometric perspective
          in real time. Built strictly with standard SVG math — zero heavy graphics engines.
        </p>
      </div>

      <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Figure 1: Terrain v2 */}
        <BentoCard
          id="terrain-v2"
          shelf="Data & Topological"
          shelfHref="/figures#data"
          shelfColor="#2563eb"
          name="Terrain v2"
          tagline="70 Columns · Dual Gaussian"
          description="Continuous dual-gaussian elevation field with 70 responsive topological pillars answering pointer coordinates."
        >
          <MadeFrame
            src="/skill/hairline-terrain-v2.html?theme=light&play=1"
            title="Terrain v2 preview"
          />
        </BentoCard>

        {/* Figure 2: Geneva Mechanism */}
        <BentoCard
          id="geneva"
          shelf="Machines & Motion"
          shelfHref="/figures#machines"
          shelfColor="#e11d48"
          name="Geneva Mechanism"
          tagline="48-Sample Kinematics"
          description="Mechanical intermittent gear movement capturing locking disc geometry, driver pin engagement, and rotational momentum."
        >
          <MadeFrame
            src="/skill/hairline-geneva.html?theme=light&play=1"
            title="Geneva mechanism preview"
          />
        </BentoCard>

        {/* Figure 3: Exploded Layers */}
        <BentoCard
          id="exploded"
          shelf="Interfaces & Hierarchy"
          shelfHref="/figures#interfaces"
          shelfColor="#059669"
          name="Exploded"
          tagline="4 Z-Planes · Spring Settling"
          description="Four UI sheet layers separating in isometric altitude to showcase hierarchy, modal depth, and layout structure."
        >
          <div className="w-full h-full p-4 flex items-center justify-center">
            <Exploded play />
          </div>
        </BentoCard>

        {/* Figure 4: Phosphor Matrix */}
        <BentoCard
          id="phosphor"
          shelf="Devices & Retro"
          shelfHref="/figures#devices"
          shelfColor="#7c3aed"
          name="Phosphor Matrix"
          tagline="7×7 Decay Grid"
          description="Simulated cathode ray tube pixel matrix exhibiting scan-line persistence, cursor illumination, and fading glow."
        >
          <div className="w-full h-full p-4 flex items-center justify-center">
            <Phosphor play />
          </div>
        </BentoCard>
      </div>
    </section>
  );
}
