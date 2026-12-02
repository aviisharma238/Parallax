"use client";

import type { ReactNode } from "react";
import { Exploded, Keyboard, Terminal } from "parallax-ui/react";
import { ENTRIES, SHELVES } from "@/lib/catalogue";
import { MadeFrame } from "./made-frame";

const entry = (id: string) => ENTRIES.find((e) => e.id === id)!;
const shelfColor = (id: string) => SHELVES.find((s) => s.id === id)!.color;

interface BentoCardProps {
  shelf: string;
  shelfHref: string;
  color: string;
  name: string;
  tagline: string;
  description: string;
  className?: string;
  children: ReactNode;
}

function BentoCard({ shelf, shelfHref, color, name, tagline, description, className = "", children }: BentoCardProps) {
  return (
    <article className={`land-card flex flex-col justify-between p-4 ${className}`}>
      <div className="flex items-center justify-between border-b border-[var(--color-line)] pb-2.5">
        <a href={shelfHref} className="inline-flex items-center gap-2 text-[12px] font-medium text-muted transition-colors hover:text-ink">
          <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: color }} aria-hidden="true" />
          <span>{shelf}</span>
        </a>
        <span className="text-[11.5px] text-faint">{tagline}</span>
      </div>

      <div className="tile my-3.5 shadow-none">
        <div className="fig-stage">{children}</div>
      </div>

      <div>
        <div className="flex items-baseline justify-between gap-2">
          <h3 className="text-[14.5px] font-medium tracking-tight text-ink">{name}</h3>
          <a href={shelfHref} className="doc-more text-[12.5px]">
            Inspect →
          </a>
        </div>
        <p className="mt-1.5 text-[13px] leading-[1.55] text-muted">{description}</p>
      </div>
    </article>
  );
}

/** Five curated live figures demonstrating package components and hairline-create outputs. */
export function FeaturedBento() {
  const terrainV2 = entry("terrain-v2");
  const geneva = entry("geneva");
  const exploded = entry("exploded");
  const keyboard = entry("keyboard");
  const terminal = entry("terminal");

  return (
    <section className="section-deferred land-section" aria-labelledby="featured-bento-heading">
      <div className="land-head">
        <span className="land-eyebrow">Curated Showcase</span>
        <h2 id="featured-bento-heading" className="land-h2">
          Kinetic depth, drawn with precision.
        </h2>
        <p className="land-sub">
          Every figure computes isometric perspective, occlusion, and critically damped spring physics in real time using pure SVG math.
        </p>
      </div>

      <div className="mt-10 grid grid-cols-1 gap-4 md:grid-cols-2 lg:grid-cols-3">
        <BentoCard
          shelf="Data"
          shelfHref="/figures#data"
          color={shelfColor("data")}
          name={terrainV2.name}
          tagline="70 Pillars"
          description={terrainV2.summary}
          className="md:col-span-2 lg:col-span-2"
        >
          <MadeFrame src="/skill/hairline-terrain-v2.html?theme=light&play=1" title="Terrain v2 preview" />
        </BentoCard>

        <BentoCard
          shelf="Machines"
          shelfHref="/figures#machines"
          color={shelfColor("machines")}
          name={geneva.name}
          tagline="6-Slot Indexer"
          description={geneva.summary}
        >
          <MadeFrame src="/skill/hairline-geneva.html?theme=light&play=1" title="Geneva mechanism preview" />
        </BentoCard>

        <BentoCard
          shelf="Interfaces"
          shelfHref="/figures#interfaces"
          color={shelfColor("interfaces")}
          name={exploded.name}
          tagline="4 Z-Planes"
          description={exploded.summary}
        >
          <Exploded play className="w-full h-full" />
        </BentoCard>

        <BentoCard
          shelf="Devices"
          shelfHref="/figures#devices"
          color={shelfColor("devices")}
          name={keyboard.name}
          tagline="60 Switches"
          description={keyboard.summary}
        >
          <Keyboard play className="w-full h-full" />
        </BentoCard>

        <BentoCard
          shelf="Coding"
          shelfHref="/figures#coding"
          color={shelfColor("coding")}
          name={terminal.name}
          tagline="Buffer Lift"
          description={terminal.summary}
        >
          <Terminal play className="w-full h-full" />
        </BentoCard>
      </div>
    </section>
  );
}
