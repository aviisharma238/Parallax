"use client";

import { useState } from "react";
import {
  Branches,
  Drawer,
  Elevator,
  Exploded,
  Keyboard,
  Laptop,
  Phone,
  Phosphor,
  Terrain,
  Terminal,
  Turntable,
  Vault,
} from "parallax-ui/react";
import { CopyIcon } from "./copy";

type FrameworkTab = "react" | "vanilla" | "cli";
type FigureCategory = "all" | "interfaces" | "hardware" | "machines" | "data";
type FigureKey =
  | "exploded"
  | "keyboard"
  | "terrain"
  | "terminal"
  | "turntable"
  | "phosphor"
  | "phone"
  | "laptop"
  | "vault"
  | "elevator"
  | "branches"
  | "drawer";

interface FigureConfig {
  id: FigureKey;
  name: string;
  category: FigureCategory;
  categoryLabel: string;
  defaultIntensity: number;
  component: React.ComponentType<{
    className?: string;
    intensity?: number;
    play?: boolean;
    onRead?: (s: string) => void;
  }>;
  reactSnippet: (intensity: number) => string;
  vanillaSnippet: (intensity: number) => string;
}

const FIGURES_DATA: Record<FigureKey, FigureConfig> = {
  exploded: {
    id: "exploded",
    name: "Exploded",
    category: "interfaces",
    categoryLabel: "Interfaces",
    defaultIntensity: 0.65,
    component: Exploded,
    reactSnippet: (intensity) => `import { Exploded } from "parallax-ui/react";

export function InterfaceLayers() {
  return (
    <div className="aspect-[5/4] w-full max-w-[480px]">
      <Exploded
        intensity={${intensity.toFixed(2)}}
        play={true}
        onRead={(state) => console.log("Exploded:", state)}
      />
    </div>
  );
}`,
    vanillaSnippet: (intensity) => `import { exploded } from "parallax-ui";

const container = document.getElementById("figure-stage");

const figure = exploded(container, {
  intensity: ${intensity.toFixed(2)},
  play: true,
  onRead: (state) => {
    document.getElementById("caption").textContent = state;
  },
});`,
  },
  keyboard: {
    id: "keyboard",
    name: "Keyboard",
    category: "hardware",
    categoryLabel: "Hardware",
    defaultIntensity: 0.6,
    component: Keyboard,
    reactSnippet: (intensity) => `import { Keyboard } from "parallax-ui/react";

export function MechanicalBoard() {
  return (
    <div className="aspect-[5/4] w-full max-w-[480px]">
      <Keyboard
        intensity={${intensity.toFixed(2)}}
        play={true}
        onRead={(key) => console.log("Key pressed:", key)}
      />
    </div>
  );
}`,
    vanillaSnippet: (intensity) => `import { keyboard } from "parallax-ui";

const container = document.getElementById("figure-stage");

const figure = keyboard(container, {
  intensity: ${intensity.toFixed(2)},
  play: true,
  onRead: (key) => console.log("Key:", key),
});`,
  },
  terrain: {
    id: "terrain",
    name: "Terrain",
    category: "data",
    categoryLabel: "Data",
    defaultIntensity: 0.75,
    component: Terrain,
    reactSnippet: (intensity) => `import { Terrain } from "parallax-ui/react";

export function DataLandscape() {
  return (
    <div className="aspect-[5/4] w-full max-w-[480px]">
      <Terrain
        intensity={${intensity.toFixed(2)}}
        play={true}
        onRead={(state) => console.log("Terrain elevation:", state)}
      />
    </div>
  );
}`,
    vanillaSnippet: (intensity) => `import { terrain } from "parallax-ui";

const container = document.getElementById("figure-stage");

const figure = terrain(container, {
  intensity: ${intensity.toFixed(2)},
  play: true,
  onRead: (state) => console.log(state),
});`,
  },
  terminal: {
    id: "terminal",
    name: "Terminal",
    category: "data",
    categoryLabel: "Devtools",
    defaultIntensity: 0.7,
    component: Terminal,
    reactSnippet: (intensity) => `import { Terminal } from "parallax-ui/react";

export function ConsoleWindow() {
  return (
    <div className="aspect-[5/4] w-full max-w-[480px]">
      <Terminal
        intensity={${intensity.toFixed(2)}}
        play={true}
        onRead={(line) => console.log("Active line:", line)}
      />
    </div>
  );
}`,
    vanillaSnippet: (intensity) => `import { terminal } from "parallax-ui";

const container = document.getElementById("figure-stage");

const figure = terminal(container, {
  intensity: ${intensity.toFixed(2)},
  play: true,
  onRead: (line) => console.log(line),
});`,
  },
  turntable: {
    id: "turntable",
    name: "Turntable",
    category: "machines",
    categoryLabel: "Machines",
    defaultIntensity: 0.5,
    component: Turntable,
    reactSnippet: (intensity) => `import { Turntable } from "parallax-ui/react";

export function VinylPlayer() {
  return (
    <div className="aspect-[5/4] w-full max-w-[480px]">
      <Turntable
        intensity={${intensity.toFixed(2)}}
        play={true}
        onRead={(state) => console.log("RPM / Groove:", state)}
      />
    </div>
  );
}`,
    vanillaSnippet: (intensity) => `import { turntable } from "parallax-ui";

const container = document.getElementById("figure-stage");

const figure = turntable(container, {
  intensity: ${intensity.toFixed(2)},
  play: true,
  onRead: (state) => console.log(state),
});`,
  },
  phosphor: {
    id: "phosphor",
    name: "Phosphor",
    category: "hardware",
    categoryLabel: "Retro",
    defaultIntensity: 0.8,
    component: Phosphor,
    reactSnippet: (intensity) => `import { Phosphor } from "parallax-ui/react";

export function RetroDisplay() {
  return (
    <div className="aspect-[5/4] w-full max-w-[480px]">
      <Phosphor
        intensity={${intensity.toFixed(2)}}
        play={true}
        onRead={(state) => console.log("CRT Beam:", state)}
      />
    </div>
  );
}`,
    vanillaSnippet: (intensity) => `import { phosphor } from "parallax-ui";

const container = document.getElementById("figure-stage");

const figure = phosphor(container, {
  intensity: ${intensity.toFixed(2)},
  play: true,
  onRead: (state) => console.log(state),
});`,
  },
  phone: {
    id: "phone",
    name: "Phone",
    category: "hardware",
    categoryLabel: "Hardware",
    defaultIntensity: 0.65,
    component: Phone,
    reactSnippet: (intensity) => `import { Phone } from "parallax-ui/react";

export function ExplodedMobile() {
  return (
    <div className="aspect-[5/4] w-full max-w-[480px]">
      <Phone
        intensity={${intensity.toFixed(2)}}
        play={true}
        onRead={(layer) => console.log("Layer:", layer)}
      />
    </div>
  );
}`,
    vanillaSnippet: (intensity) => `import { phone } from "parallax-ui";

const container = document.getElementById("figure-stage");

const figure = phone(container, {
  intensity: ${intensity.toFixed(2)},
  play: true,
  onRead: (layer) => console.log(layer),
});`,
  },
  laptop: {
    id: "laptop",
    name: "Laptop",
    category: "hardware",
    categoryLabel: "Hardware",
    defaultIntensity: 0.55,
    component: Laptop,
    reactSnippet: (intensity) => `import { Laptop } from "parallax-ui/react";

export function UnibodyLaptop() {
  return (
    <div className="aspect-[5/4] w-full max-w-[480px]">
      <Laptop
        intensity={${intensity.toFixed(2)}}
        play={true}
        onRead={(angle) => console.log("Hinge angle:", angle)}
      />
    </div>
  );
}`,
    vanillaSnippet: (intensity) => `import { laptop } from "parallax-ui";

const container = document.getElementById("figure-stage");

const figure = laptop(container, {
  intensity: ${intensity.toFixed(2)},
  play: true,
  onRead: (angle) => console.log(angle),
});`,
  },
  vault: {
    id: "vault",
    name: "Vault",
    category: "machines",
    categoryLabel: "Security",
    defaultIntensity: 0.6,
    component: Vault,
    reactSnippet: (intensity) => `import { Vault } from "parallax-ui/react";

export function SecurityVault() {
  return (
    <div className="aspect-[5/4] w-full max-w-[480px]">
      <Vault
        intensity={${intensity.toFixed(2)}}
        play={true}
        onRead={(dial) => console.log("Dial position:", dial)}
      />
    </div>
  );
}`,
    vanillaSnippet: (intensity) => `import { vault } from "parallax-ui";

const container = document.getElementById("figure-stage");

const figure = vault(container, {
  intensity: ${intensity.toFixed(2)},
  play: true,
  onRead: (dial) => console.log(dial),
});`,
  },
  elevator: {
    id: "elevator",
    name: "Elevator",
    category: "machines",
    categoryLabel: "Machines",
    defaultIntensity: 0.7,
    component: Elevator,
    reactSnippet: (intensity) => `import { Elevator } from "parallax-ui/react";

export function HoistwayShaft() {
  return (
    <div className="aspect-[5/4] w-full max-w-[480px]">
      <Elevator
        intensity={${intensity.toFixed(2)}}
        play={true}
        onRead={(floor) => console.log("Floor:", floor)}
      />
    </div>
  );
}`,
    vanillaSnippet: (intensity) => `import { elevator } from "parallax-ui";

const container = document.getElementById("figure-stage");

const figure = elevator(container, {
  intensity: ${intensity.toFixed(2)},
  play: true,
  onRead: (floor) => console.log(floor),
});`,
  },
  branches: {
    id: "branches",
    name: "Branches",
    category: "data",
    categoryLabel: "Devtools",
    defaultIntensity: 0.6,
    component: Branches,
    reactSnippet: (intensity) => `import { Branches } from "parallax-ui/react";

export function GitGraph() {
  return (
    <div className="aspect-[5/4] w-full max-w-[480px]">
      <Branches
        intensity={${intensity.toFixed(2)}}
        play={true}
        onRead={(state) => console.log("Branch head:", state)}
      />
    </div>
  );
}`,
    vanillaSnippet: (intensity) => `import { branches } from "parallax-ui";

const container = document.getElementById("figure-stage");

const figure = branches(container, {
  intensity: ${intensity.toFixed(2)},
  play: true,
  onRead: (state) => console.log(state),
});`,
  },
  drawer: {
    id: "drawer",
    name: "Drawer",
    category: "interfaces",
    categoryLabel: "Interfaces",
    defaultIntensity: 0.65,
    component: Drawer,
    reactSnippet: (intensity) => `import { Drawer } from "parallax-ui/react";

export function SlidingDrawer() {
  return (
    <div className="aspect-[5/4] w-full max-w-[480px]">
      <Drawer
        intensity={${intensity.toFixed(2)}}
        play={true}
        onRead={(open) => console.log("Drawer pull:", open)}
      />
    </div>
  );
}`,
    vanillaSnippet: (intensity) => `import { drawer } from "parallax-ui";

const container = document.getElementById("figure-stage");

const figure = drawer(container, {
  intensity: ${intensity.toFixed(2)},
  play: true,
  onRead: (open) => console.log(open),
});`,
  },
};

const CATEGORIES: { key: FigureCategory; label: string }[] = [
  { key: "all", label: "All Sandbox" },
  { key: "interfaces", label: "Interfaces" },
  { key: "hardware", label: "Hardware" },
  { key: "machines", label: "Machines" },
  { key: "data", label: "Data & Code" },
];

const CLI_SNIPPET = `# Install core package
pnpm add parallax-ui

# Or npm / yarn / bun
npm install parallax-ui
yarn add parallax-ui
bun add parallax-ui

# Zero-config ESM & TypeScript imports
import { Exploded, Keyboard, Terrain, Phosphor } from "parallax-ui/react";`;

export function LivePlayground() {
  const [selectedFigure, setSelectedFigure] = useState<FigureKey>("exploded");
  const [activeCategory, setActiveCategory] = useState<FigureCategory>("all");
  const [frameworkTab, setFrameworkTab] = useState<FrameworkTab>("react");
  const [intensity, setIntensity] = useState(0.65);
  const [play, setPlay] = useState(true);
  const [reads, setReads] = useState("");

  const activeConfig = FIGURES_DATA[selectedFigure];
  const ActiveComponent = activeConfig.component;

  const currentSnippet =
    frameworkTab === "cli"
      ? CLI_SNIPPET
      : frameworkTab === "react"
        ? activeConfig.reactSnippet(intensity)
        : activeConfig.vanillaSnippet(intensity);

  const handleSelectFigure = (key: FigureKey) => {
    setSelectedFigure(key);
    setIntensity(FIGURES_DATA[key].defaultIntensity);
    setReads("");
  };

  const visibleKeys = (Object.keys(FIGURES_DATA) as FigureKey[]).filter((key) => {
    if (activeCategory === "all") return true;
    return FIGURES_DATA[key].category === activeCategory;
  });

  return (
    <section className="section-deferred mt-32" aria-labelledby="playground-heading">
      <div className="flex flex-col items-center text-center">
        <span className="font-mono text-[11.5px] uppercase tracking-wider text-muted">
          Hands-On Sandbox
        </span>
        <h2
          id="playground-heading"
          className="mt-2 text-[28px] md:text-[34px] font-normal tracking-tight text-ink"
        >
          Inspect, tune, and <em className="font-serif italic text-[1.15em]">integrate</em>.
        </h2>
        <p className="mt-3 max-w-[620px] text-[14.5px] leading-relaxed text-muted">
          Switch between 12 interactive figures, test responsiveness across varying spring intensities,
          and copy ready-to-paste TypeScript or Vanilla JS code.
        </p>

        {/* Category Filter Tabs */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-1.5 p-1 rounded-full bg-stone/60 border border-line">
          {CATEGORIES.map((cat) => (
            <button
              key={cat.key}
              type="button"
              onClick={() => setActiveCategory(cat.key)}
              className={`rounded-full px-3.5 py-1 text-[12.5px] font-medium transition-all ${
                activeCategory === cat.key
                  ? "bg-white text-ink shadow-sm"
                  : "text-muted hover:text-ink"
              }`}
            >
              {cat.label}
            </button>
          ))}
        </div>

        {/* Figure Selector Pills */}
        <div className="mt-4 flex flex-wrap items-center justify-center gap-2 max-w-[820px]">
          {visibleKeys.map((key) => {
            const fig = FIGURES_DATA[key];
            const isSelected = selectedFigure === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectFigure(key)}
                className={`flex items-center gap-2 rounded-full px-3.5 py-1.5 text-[12.5px] font-medium transition-all ${
                  isSelected
                    ? "bg-ink text-white shadow-sm"
                    : "bg-white text-muted border border-line hover:border-ink hover:text-ink"
                }`}
              >
                <span>{fig.name}</span>
                <span
                  className={`text-[10.5px] font-mono ${
                    isSelected ? "text-stone/70" : "text-faint"
                  }`}
                >
                  {fig.categoryLabel}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="mt-10 overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--lift-lg)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-line">
          {/* Left: Code Viewer */}
          <div className="flex flex-col justify-between bg-[#fafafa]">
            {/* Header Tabs */}
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setFrameworkTab("react")}
                  className={`rounded-md px-3 py-1.5 text-[12.5px] font-mono transition-colors ${
                    frameworkTab === "react"
                      ? "bg-white font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.05)] border border-line"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  React (TSX)
                </button>
                <button
                  type="button"
                  onClick={() => setFrameworkTab("vanilla")}
                  className={`rounded-md px-3 py-1.5 text-[12.5px] font-mono transition-colors ${
                    frameworkTab === "vanilla"
                      ? "bg-white font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.05)] border border-line"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  Vanilla JS
                </button>
                <button
                  type="button"
                  onClick={() => setFrameworkTab("cli")}
                  className={`rounded-md px-3 py-1.5 text-[12.5px] font-mono transition-colors ${
                    frameworkTab === "cli"
                      ? "bg-white font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.05)] border border-line"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  Package Install
                </button>
              </div>
              <CopyIcon text={currentSnippet} label="Copy snippet" />
            </div>

            {/* Code Body */}
            <div className="p-5 font-mono text-[13px] leading-relaxed text-[#262626] overflow-x-auto min-h-[260px]">
              <pre className="m-0">
                <code>{currentSnippet}</code>
              </pre>
            </div>

            {/* Code Footer Info */}
            <div className="border-t border-line px-5 py-3 text-[12px] font-mono text-muted flex items-center justify-between">
              <span>TypeScript Included · ESM & CJS</span>
              <span className="text-faint">{activeConfig.name} Props</span>
            </div>
          </div>

          {/* Right: Live Interactive Stage */}
          <div className="flex flex-col justify-between p-6 bg-white">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[13.5px] font-medium text-ink">
                  {activeConfig.name} Live Stage
                </span>
                <span className="text-[11px] font-mono text-muted border border-line px-2 py-0.5 rounded">
                  {activeConfig.categoryLabel}
                </span>
              </div>
              <button
                type="button"
                onClick={() => setPlay(!play)}
                className="font-mono text-[11.5px] text-muted hover:text-ink transition-colors border border-line px-2.5 py-0.5 rounded-full"
              >
                {play ? "Pause Motion" : "Resume Auto-Play"}
              </button>
            </div>

            {/* Live Interactive Figure Component */}
            <div className="fig-stage my-6 aspect-[5/4] w-full max-w-[420px] mx-auto rounded-xl bg-stone/30 border border-line/60 overflow-hidden">
              <ActiveComponent
                key={selectedFigure}
                className="w-full h-full"
                intensity={intensity}
                play={play}
                onRead={setReads}
              />
            </div>

            {/* Interactive Live Controls & Readout */}
            <div className="space-y-4 pt-2 border-t border-line">
              <div className="flex items-center justify-between">
                <label
                  htmlFor="intensity-slider"
                  className="font-mono text-[12px] text-muted flex items-center gap-2"
                >
                  <span>Spring Intensity</span>
                  <span className="font-semibold text-ink">
                    {Math.round(intensity * 100)}%
                  </span>
                </label>
                <button
                  type="button"
                  onClick={() => setIntensity(activeConfig.defaultIntensity)}
                  className="font-mono text-[11px] text-faint hover:text-ink transition-colors"
                >
                  Reset ({Math.round(activeConfig.defaultIntensity * 100)}%)
                </button>
              </div>

              <input
                id="intensity-slider"
                type="range"
                min="0.1"
                max="1.0"
                step="0.05"
                value={intensity}
                onChange={(e) => setIntensity(parseFloat(e.target.value))}
                className="w-full accent-ink cursor-pointer"
              />

              <div className="flex items-center justify-between text-[12px] font-mono bg-stone/50 px-3 py-2 rounded-lg border border-line">
                <span className="text-muted">Kinematic Readout:</span>
                <span className="text-ink font-medium truncate max-w-[220px]">
                  {reads || "ambient idle"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
