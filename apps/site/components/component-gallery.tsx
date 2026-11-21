"use client";

import { useState } from "react";
import {
  Branches,
  Cabinet,
  Dish,
  Drawer,
  Elevator,
  Exploded,
  Keyboard,
  Laptop,
  Lockers,
  Loupe,
  Padlock,
  Patch,
  Phone,
  Phosphor,
  Plot,
  Riffle,
  Router,
  Slow,
  Terrain,
  Terminal,
  Turntable,
  Vault,
} from "parallax-ui/react";
import { CopyIcon } from "./copy";

type CategoryKey = "all" | "interfaces" | "hardware" | "data" | "machines" | "security";

interface GalleryItem {
  id: string;
  name: string;
  category: CategoryKey;
  categoryLabel: string;
  shelfHref: string;
  badge: string;
  summary: string;
  importCode: string;
  component: React.ComponentType<{
    className?: string;
    play?: boolean;
    onRead?: (s: string) => void;
  }>;
}

const GALLERY_ITEMS: GalleryItem[] = [
  {
    id: "exploded",
    name: "Exploded",
    category: "interfaces",
    categoryLabel: "Interfaces",
    shelfHref: "/figures#interfaces",
    badge: "4 Z-Planes",
    summary: "App chrome layers opening in isometric elevation.",
    importCode: `import { Exploded } from "parallax-ui/react";`,
    component: Exploded,
  },
  {
    id: "keyboard",
    name: "Keyboard",
    category: "hardware",
    categoryLabel: "Hardware",
    shelfHref: "/figures#devices",
    badge: "60 Switches",
    summary: "Sixty-key tactile board with neighbour spring depression.",
    importCode: `import { Keyboard } from "parallax-ui/react";`,
    component: Keyboard,
  },
  {
    id: "terrain",
    name: "Terrain",
    category: "data",
    categoryLabel: "Data",
    shelfHref: "/figures#data",
    badge: "81 Pillars",
    summary: "Continuous elevation field responding to pointer coordinates.",
    importCode: `import { Terrain } from "parallax-ui/react";`,
    component: Terrain,
  },
  {
    id: "terminal",
    name: "Terminal",
    category: "hardware",
    categoryLabel: "Devtools",
    shelfHref: "/figures#coding",
    badge: "Buffer History",
    summary: "Monospace CLI console with history scrub and line lift.",
    importCode: `import { Terminal } from "parallax-ui/react";`,
    component: Terminal,
  },
  {
    id: "turntable",
    name: "Turntable",
    category: "machines",
    categoryLabel: "Machines",
    shelfHref: "/figures#machines",
    badge: "Rotary Platter",
    summary: "Inertial spinning turntable settling on quarter detents.",
    importCode: `import { Turntable } from "parallax-ui/react";`,
    component: Turntable,
  },
  {
    id: "phosphor",
    name: "Phosphor",
    category: "hardware",
    categoryLabel: "Retro",
    shelfHref: "/figures#devices",
    badge: "7×7 CRT Grid",
    summary: "Phosphor dot matrix with scan decay and cursor trail.",
    importCode: `import { Phosphor } from "parallax-ui/react";`,
    component: Phosphor,
  },
  {
    id: "vault",
    name: "Vault",
    category: "security",
    categoryLabel: "Security",
    shelfHref: "/figures#security",
    badge: "3-Bolt Door",
    summary: "Bank vault door with coasting combination dial and bolts.",
    importCode: `import { Vault } from "parallax-ui/react";`,
    component: Vault,
  },
  {
    id: "phone",
    name: "Phone",
    category: "hardware",
    categoryLabel: "Hardware",
    shelfHref: "/figures#devices",
    badge: "Glass & Logic",
    summary: "Four device layers: glass, logic board, battery, and shell.",
    importCode: `import { Phone } from "parallax-ui/react";`,
    component: Phone,
  },
  {
    id: "elevator",
    name: "Elevator",
    category: "machines",
    categoryLabel: "Machines",
    shelfHref: "/figures#machines",
    badge: "4-Story Shaft",
    summary: "Open hoistway with glass car travelling between floors.",
    importCode: `import { Elevator } from "parallax-ui/react";`,
    component: Elevator,
  },
  {
    id: "drawer",
    name: "Drawer",
    category: "interfaces",
    categoryLabel: "Interfaces",
    shelfHref: "/figures#interfaces",
    badge: "Friction Slide",
    summary: "Sliding chassis drawer pulling open along detent rails.",
    importCode: `import { Drawer } from "parallax-ui/react";`,
    component: Drawer,
  },
  {
    id: "branches",
    name: "Branches",
    category: "data",
    categoryLabel: "Devtools",
    shelfHref: "/figures#coding",
    badge: "DAG Graph",
    summary: "Commit history tree lifting parent and ancestral commits.",
    importCode: `import { Branches } from "parallax-ui/react";`,
    component: Branches,
  },
  {
    id: "laptop",
    name: "Laptop",
    category: "hardware",
    categoryLabel: "Hardware",
    shelfHref: "/figures#devices",
    badge: "Torsion Hinge",
    summary: "Thin unibody laptop lid following pointer on spring tension.",
    importCode: `import { Laptop } from "parallax-ui/react";`,
    component: Laptop,
  },
  {
    id: "padlock",
    name: "Padlock",
    category: "security",
    categoryLabel: "Security",
    shelfHref: "/figures#security",
    badge: "Spring Shackle",
    summary: "Hardened padlock shackle springing up and swinging clear.",
    importCode: `import { Padlock } from "parallax-ui/react";`,
    component: Padlock,
  },
  {
    id: "riffle",
    name: "Riffle",
    category: "interfaces",
    categoryLabel: "Interfaces",
    shelfHref: "/figures#interfaces",
    badge: "8-Card Tray",
    summary: "Tactile card fan with cascading ripple wave response.",
    importCode: `import { Riffle } from "parallax-ui/react";`,
    component: Riffle,
  },
  {
    id: "router",
    name: "Router",
    category: "security",
    categoryLabel: "Network",
    shelfHref: "/figures#connectivity",
    badge: "Triple Antenna",
    summary: "Dual-band wireless router with dipole antennas leaning in harmony.",
    importCode: `import { Router } from "parallax-ui/react";`,
    component: Router,
  },
  {
    id: "dish",
    name: "Dish",
    category: "hardware",
    categoryLabel: "Telecom",
    shelfHref: "/figures#connectivity",
    badge: "2-Axis Gimbal",
    summary: "Parabolic satellite dish aiming accurately across horizon coordinates.",
    importCode: `import { Dish } from "parallax-ui/react";`,
    component: Dish,
  },
  {
    id: "slow",
    name: "Slow",
    category: "machines",
    categoryLabel: "Machines",
    shelfHref: "/figures#machines",
    badge: "Conveyor Belt",
    summary: "Crates on an assembly belt with interactive speed throttling.",
    importCode: `import { Slow } from "parallax-ui/react";`,
    component: Slow,
  },
  {
    id: "plot",
    name: "Plot",
    category: "data",
    categoryLabel: "Data",
    shelfHref: "/figures#data",
    badge: "Scatter Field",
    summary: "Parametric 2D coordinate plot drawing continuous curve samples.",
    importCode: `import { Plot } from "parallax-ui/react";`,
    component: Plot,
  },
  {
    id: "cabinet",
    name: "Cabinet",
    category: "hardware",
    categoryLabel: "Infrastructure",
    shelfHref: "/figures#coding",
    badge: "12-Blade Rack",
    summary: "Server chassis pulling blade sleds forward along linear rails.",
    importCode: `import { Cabinet } from "parallax-ui/react";`,
    component: Cabinet,
  },
  {
    id: "lockers",
    name: "Lockers",
    category: "security",
    categoryLabel: "Storage",
    shelfHref: "/figures#empty",
    badge: "12-Bay Matrix",
    summary: "Twelve locker bays where open doors pivot shut as pointer roams.",
    importCode: `import { Lockers } from "parallax-ui/react";`,
    component: Lockers,
  },
];

const CATEGORIES: { key: CategoryKey; label: string }[] = [
  { key: "all", label: "All Figures" },
  { key: "interfaces", label: "Interfaces & UI" },
  { key: "hardware", label: "Hardware & Devices" },
  { key: "data", label: "Data & Metrics" },
  { key: "machines", label: "Machines & Motion" },
  { key: "security", label: "Security & Systems" },
];

function GalleryCard({ item }: { item: GalleryItem }) {
  const [readout, setReadout] = useState<string>("");
  const Component = item.component;

  return (
    <article className="group relative flex flex-col justify-between rounded-xl border border-line bg-white p-3.5 shadow-[var(--card)] transition-all duration-200 hover:-translate-y-1 hover:shadow-[var(--lift)]">
      {/* Card Header */}
      <div className="flex items-center justify-between pb-2.5 border-b border-line text-[11.5px] font-mono">
        <div className="flex items-center gap-1.5">
          <span className="font-medium text-ink">{item.name}</span>
          <span className="text-faint">·</span>
          <span className="text-muted">{item.categoryLabel}</span>
        </div>
        <CopyIcon
          text={item.importCode}
          label={`Copy import statement for ${item.name}`}
          className="text-muted hover:text-ink"
        />
      </div>

      {/* Live Interactive Figure Stage */}
      <div className="fig-stage my-2.5 overflow-hidden rounded-lg bg-stone/40 border border-line/60">
        <Component
          play={true}
          className="w-full h-full"
          onRead={(txt) => setReadout(txt)}
        />
      </div>

      {/* Real-time Kinematic Readout */}
      <div className="flex items-center justify-between pt-1">
        <span className="font-mono text-[10.5px] text-faint uppercase tracking-wider">
          {item.badge}
        </span>
        <span className="font-mono text-[11px] text-ink font-medium truncate max-w-[140px]">
          {readout || "ambient"}
        </span>
      </div>

      {/* Footer Info & Deep Link */}
      <div className="mt-2.5 pt-2 border-t border-line flex items-center justify-between text-[11.5px]">
        <span className="text-muted text-[11px] line-clamp-1">{item.summary}</span>
        <a
          href={item.shelfHref}
          className="ml-1 text-ink hover:underline underline-offset-2 font-mono text-[11px] shrink-0"
        >
          Inspect →
        </a>
      </div>
    </article>
  );
}

export function ComponentGallery() {
  const [activeCategory, setActiveCategory] = useState<CategoryKey>("all");

  const filteredItems =
    activeCategory === "all"
      ? GALLERY_ITEMS
      : GALLERY_ITEMS.filter((item) => item.category === activeCategory);

  return (
    <section className="section-deferred mt-32" aria-labelledby="gallery-heading">
      <div className="flex flex-col items-center text-center">
        <span className="font-mono text-[11.5px] uppercase tracking-wider text-muted">
          Interactive Library
        </span>
        <h2
          id="gallery-heading"
          className="mt-2 text-[28px] md:text-[34px] font-normal tracking-tight text-ink"
        >
          Thirty-three isometric figures, <em className="font-serif italic text-[1.15em]">live</em> on your canvas.
        </h2>
        <p className="mt-3 max-w-[640px] text-[14.5px] leading-relaxed text-muted">
          Zero third-party graphics engines. Every component is self-contained mathematical SVG with
          harmonic spring physics, full keyboard accessibility, and immediate React 19 support.
        </p>

        {/* Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-1.5 p-1 rounded-full bg-stone/60 border border-line">
          {CATEGORIES.map((cat) => {
            const isSelected = activeCategory === cat.key;
            const count =
              cat.key === "all"
                ? GALLERY_ITEMS.length
                : GALLERY_ITEMS.filter((i) => i.category === cat.key).length;

            return (
              <button
                key={cat.key}
                type="button"
                onClick={() => setActiveCategory(cat.key)}
                className={`flex items-center gap-1.5 rounded-full px-3.5 py-1 text-[12.5px] font-medium transition-all ${
                  isSelected
                    ? "bg-white text-ink shadow-sm"
                    : "text-muted hover:text-ink"
                }`}
              >
                <span>{cat.label}</span>
                <span
                  className={`text-[10.5px] font-mono ${
                    isSelected ? "text-ink font-semibold" : "text-faint"
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Grid of Interactive Figures */}
      <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {filteredItems.map((item) => (
          <GalleryCard key={item.id} item={item} />
        ))}
      </div>

      {/* Bottom Callout to Full Catalog */}
      <div className="mt-10 flex flex-col sm:flex-row items-center justify-between rounded-xl border border-line bg-stone/30 p-5 gap-4">
        <div>
          <h4 className="text-[14px] font-medium text-ink">
            Looking for domain-specific figures and company mark tributes?
          </h4>
          <p className="mt-0.5 text-[12.5px] text-muted">
            The full catalog includes 50+ figures organized across 9 domain shelves, including mechanical kinematics and data visualization.
          </p>
        </div>
        <a
          href="/figures"
          className="btn btn-primary press shrink-0 text-[13px] px-4 py-2"
        >
          Explore All 50+ Figures →
        </a>
      </div>
    </section>
  );
}
