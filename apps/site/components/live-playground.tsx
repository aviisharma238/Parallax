"use client";

import { useState } from "react";
import { Exploded } from "parallax-ui/react";
import { CopyIcon } from "./copy";

type FrameworkTab = "react" | "vanilla" | "cli";

const CODE_SNIPPETS: Record<FrameworkTab, string> = {
  react: `import { Exploded } from "parallax-ui/react";

export default function HeroVisual() {
  return (
    <div className="aspect-[5/4] w-full max-w-[480px]">
      <Exploded
        intensity={0.65}
        play={true}
        onRead={(state) => console.log(state)}
      />
    </div>
  );
}`,
  vanilla: `import { exploded } from "parallax-ui";

const container = document.getElementById("figure-stage");

const figure = exploded(container, {
  intensity: 0.65,
  play: true,
  onRead: (state) => {
    document.getElementById("caption").textContent = state;
  },
});

// Programmatic update
figure.setIntensity(0.9);`,
  cli: `# Install full package
pnpm add parallax-ui

# Or npm / yarn / bun
npm install parallax-ui
yarn add parallax-ui
bun add parallax-ui

# Instant zero-config import
import { Exploded, Terrain, Phosphor } from "parallax-ui/react";`,
};

export function LivePlayground() {
  const [activeTab, setActiveTab] = useState<FrameworkTab>("react");
  const [intensity, setIntensity] = useState(0.65);
  const [reads, setReads] = useState("layer 2: workspace");

  return (
    <section className="mt-28" aria-labelledby="playground-heading">
      <div className="flex flex-col items-center text-center">
        <span className="font-mono text-[11.5px] uppercase tracking-wider text-muted">
          Hands-On Sandbox
        </span>
        <h2
          id="playground-heading"
          className="mt-2 text-[26px] md:text-[32px] font-normal tracking-tight text-ink"
        >
          Inspect, tune, and <em className="font-serif italic text-[1.15em]">integrate</em>.
        </h2>
        <p className="mt-3 max-w-[620px] text-[14.5px] leading-relaxed text-muted">
          Experience the tactile response in real time. Adjust physics intensity, view the active state readouts,
          and copy the code snippet directly into your project.
        </p>
      </div>

      <div className="mt-12 overflow-hidden rounded-2xl border border-line bg-white shadow-[var(--lift)]">
        <div className="grid grid-cols-1 lg:grid-cols-2 divide-y lg:divide-y-0 lg:divide-x divide-line">
          {/* Left: Code Viewer */}
          <div className="flex flex-col justify-between bg-[#fafafa]">
            {/* Header Tabs */}
            <div className="flex items-center justify-between border-b border-line px-4 py-2.5">
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => setActiveTab("react")}
                  className={`rounded-md px-3 py-1.5 text-[12.5px] font-mono transition-colors ${
                    activeTab === "react"
                      ? "bg-white font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.05)] border border-line"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  React (TSX)
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("vanilla")}
                  className={`rounded-md px-3 py-1.5 text-[12.5px] font-mono transition-colors ${
                    activeTab === "vanilla"
                      ? "bg-white font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.05)] border border-line"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  Vanilla JS
                </button>
                <button
                  type="button"
                  onClick={() => setActiveTab("cli")}
                  className={`rounded-md px-3 py-1.5 text-[12.5px] font-mono transition-colors ${
                    activeTab === "cli"
                      ? "bg-white font-medium text-ink shadow-[0_1px_2px_rgba(0,0,0,0.05)] border border-line"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  CLI / Install
                </button>
              </div>
              <CopyIcon text={CODE_SNIPPETS[activeTab]} label="Copy snippet" />
            </div>

            {/* Code Body */}
            <div className="p-5 font-mono text-[13px] leading-relaxed text-[#262626] overflow-x-auto">
              <pre className="m-0">
                <code>{CODE_SNIPPETS[activeTab]}</code>
              </pre>
            </div>

            {/* Code Footer Info */}
            <div className="border-t border-line px-5 py-3 text-[12px] font-mono text-muted flex items-center justify-between">
              <span>TypeScript Definitions Included</span>
              <span className="text-faint">ESM + CJS</span>
            </div>
          </div>

          {/* Right: Live Interactive Stage */}
          <div className="flex flex-col justify-between p-6 bg-white">
            <div className="flex items-center justify-between border-b border-line pb-3">
              <div className="flex items-center gap-2">
                <span className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[13px] font-medium text-ink">Exploded (Live Stage)</span>
              </div>
              <span className="font-mono text-[11px] text-faint">Move pointer over canvas</span>
            </div>

            {/* Live Component */}
            <div className="my-6 aspect-[5/4] w-full max-w-[420px] mx-auto flex items-center justify-center rounded-xl bg-stone/30 border border-line/60">
              <Exploded intensity={intensity} onRead={setReads} />
            </div>

            {/* Interactive Controls & Readout */}
            <div className="space-y-4 pt-2 border-t border-line">
              <div className="flex items-center justify-between gap-4">
                <label htmlFor="intensity-range" className="flex items-center gap-2 text-[13px] font-medium text-ink">
                  <span>Intensity</span>
                  <span className="font-mono text-[12px] text-muted tabular-nums">
                    {intensity.toFixed(2)}
                  </span>
                </label>
                <input
                  id="intensity-range"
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
                <span className="text-ink font-semibold">{reads || "hovering canvas"}</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
