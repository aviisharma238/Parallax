"use client";

import { useState } from "react";
import {
  Branches,
  Exploded,
  Phosphor,
  Terrain,
  Turntable,
} from "parallax-ui/react";
import { CopyIcon } from "./copy";

type FrameworkTab = "react" | "vanilla" | "cli";
type FigureKey = "exploded" | "terrain" | "turntable" | "phosphor" | "branches";

interface FigureConfig {
  id: FigureKey;
  name: string;
  category: string;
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
    category: "Interfaces",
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
  terrain: {
    id: "terrain",
    name: "Terrain",
    category: "Data & Metrics",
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
  turntable: {
    id: "turntable",
    name: "Turntable",
    category: "Machines",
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
    category: "Devices",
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
  branches: {
    id: "branches",
    name: "Branches",
    category: "Coding",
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
};

const CLI_SNIPPET = `# Install core package
pnpm add parallax-ui

# Or npm / yarn / bun
npm install parallax-ui
yarn add parallax-ui
bun add parallax-ui

# Zero-config ESM & TypeScript imports
import { Exploded, Terrain, Phosphor } from "parallax-ui/react";`;

export function LivePlayground() {
  const [selectedFigure, setSelectedFigure] = useState<FigureKey>("exploded");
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

  return (
    <section className="mt-32" aria-labelledby="playground-heading">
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
          Switch between figures, test responsiveness across varying spring intensities, and copy
          ready-to-paste TypeScript or Vanilla JS code.
        </p>

        {/* Figure Selector Pills */}
        <div className="mt-8 flex flex-wrap items-center justify-center gap-2">
          {(Object.keys(FIGURES_DATA) as FigureKey[]).map((key) => {
            const fig = FIGURES_DATA[key];
            const isSelected = selectedFigure === key;
            return (
              <button
                key={key}
                type="button"
                onClick={() => handleSelectFigure(key)}
                className={`flex items-center gap-2 rounded-full px-4 py-1.5 text-[13px] font-medium transition-all ${
                  isSelected
                    ? "bg-ink text-white shadow-sm"
                    : "bg-white text-muted border border-line hover:border-ink hover:text-ink"
                }`}
              >
                <span>{fig.name}</span>
                <span
                  className={`text-[11px] font-mono ${
                    isSelected ? "text-stone/70" : "text-faint"
                  }`}
                >
                  {fig.category}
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

            {/* Interactive Controls & Readout */}
            <div className="space-y-4 pt-2 border-t border-line">
              <div className="flex items-center justify-between gap-4">
                <label
                  htmlFor="intensity-slider"
                  className="flex items-center gap-2 text-[13px] font-medium text-ink"
                >
                  <span>Intensity</span>
                  <span className="font-mono text-[12px] text-muted tabular-nums">
                    {intensity.toFixed(2)}
                  </span>
                </label>
                <input
                  id="intensity-slider"
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={intensity}
                  onChange={(e) => setIntensity(Number(e.target.value))}
                  className="w-48 accent-ink cursor-pointer"
                />
              </div>

              <div className="flex items-center justify-between text-[12.5px] text-muted font-mono bg-stone/50 px-3 py-2 rounded-lg border border-line">
                <span>Active Readout:</span>
                <span className="text-ink font-semibold truncate max-w-[240px]">
                  {reads || "hovering canvas"}
                </span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
