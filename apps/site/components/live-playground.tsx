"use client";

import { useState, type ComponentType } from "react";
import { Branches, Drawer, Elevator, Exploded, Keyboard, Phosphor, Terrain, Terminal, Turntable, Vault } from "parallax-ui/react";
import { SHELVES, type ShelfId } from "@/lib/catalogue";
import { reactFor, vanillaFor } from "@/lib/snippets";
import { CopyIcon } from "./copy";

type FrameworkTab = "react" | "vanilla";
type SandboxShelf = "all" | Extract<ShelfId, "interfaces" | "data" | "machines" | "devices" | "coding" | "security">;
type FigureKey = "exploded" | "terrain" | "phosphor" | "turntable" | "elevator" | "keyboard" | "terminal" | "branches" | "vault" | "drawer";

interface SandboxItem {
  id: FigureKey;
  name: string;
  shelf: Exclude<SandboxShelf, "all">;
  shelfLabel: string;
  color: string;
  defaultIntensity: number;
  component: ComponentType<{ className?: string; intensity?: number; play?: boolean; onRead?: (s: string) => void }>;
}

const shelfMeta = (id: ShelfId) => {
  const s = SHELVES.find((item) => item.id === id)!;
  return { title: s.title, color: s.color };
};

const SANDBOX_ITEMS: SandboxItem[] = [
  { id: "exploded", name: "Exploded", shelf: "interfaces", shelfLabel: shelfMeta("interfaces").title, color: shelfMeta("interfaces").color, defaultIntensity: 0.65, component: Exploded },
  { id: "terrain", name: "Terrain", shelf: "data", shelfLabel: shelfMeta("data").title, color: shelfMeta("data").color, defaultIntensity: 0.75, component: Terrain },
  { id: "phosphor", name: "Phosphor", shelf: "data", shelfLabel: shelfMeta("data").title, color: shelfMeta("data").color, defaultIntensity: 0.7, component: Phosphor },
  { id: "turntable", name: "Turntable", shelf: "machines", shelfLabel: shelfMeta("machines").title, color: shelfMeta("machines").color, defaultIntensity: 0.55, component: Turntable },
  { id: "elevator", name: "Elevator", shelf: "machines", shelfLabel: shelfMeta("machines").title, color: shelfMeta("machines").color, defaultIntensity: 0.65, component: Elevator },
  { id: "keyboard", name: "Keyboard", shelf: "devices", shelfLabel: shelfMeta("devices").title, color: shelfMeta("devices").color, defaultIntensity: 0.6, component: Keyboard },
  { id: "terminal", name: "Terminal", shelf: "coding", shelfLabel: shelfMeta("coding").title, color: shelfMeta("coding").color, defaultIntensity: 0.65, component: Terminal },
  { id: "branches", name: "Branches", shelf: "coding", shelfLabel: shelfMeta("coding").title, color: shelfMeta("coding").color, defaultIntensity: 0.6, component: Branches },
  { id: "vault", name: "Vault", shelf: "security", shelfLabel: shelfMeta("security").title, color: shelfMeta("security").color, defaultIntensity: 0.6, component: Vault },
  { id: "drawer", name: "Drawer", shelf: "interfaces", shelfLabel: "Empty", color: shelfMeta("empty").color, defaultIntensity: 0.65, component: Drawer },
];

const SHELF_FILTERS: { key: SandboxShelf; label: string }[] = [
  { key: "all", label: "All" },
  { key: "interfaces", label: "Interfaces" },
  { key: "data", label: "Data" },
  { key: "machines", label: "Machines" },
  { key: "devices", label: "Devices" },
  { key: "coding", label: "Coding" },
  { key: "security", label: "Security" },
];

function snippetFor(item: SandboxItem, tab: FrameworkTab, intensity: number): string {
  const v = intensity.toFixed(2);
  if (tab === "react") {
    return reactFor(item.name).replace(`<${item.name} />`, `<${item.name} intensity={${v}} play />`);
  }
  return vanillaFor(item.id).replace("intensity: 0.8", `intensity: ${v}`);
}

/** Interactive split-pane playground using the site's .code frame and .slider primitives. */
export function LivePlayground() {
  const [selectedId, setSelectedId] = useState<FigureKey>("exploded");
  const [activeShelf, setActiveShelf] = useState<SandboxShelf>("all");
  const [frameworkTab, setFrameworkTab] = useState<FrameworkTab>("react");
  const [intensity, setIntensity] = useState(0.65);
  const [play, setPlay] = useState(true);
  const [reads, setReads] = useState("");

  const visibleItems = activeShelf === "all" ? SANDBOX_ITEMS : SANDBOX_ITEMS.filter((item) => item.shelf === activeShelf);
  const activeItem = SANDBOX_ITEMS.find((item) => item.id === selectedId)!;
  const ActiveComponent = activeItem.component;
  const snippet = snippetFor(activeItem, frameworkTab, intensity);

  const selectFigure = (item: SandboxItem) => {
    setSelectedId(item.id);
    setIntensity(item.defaultIntensity);
    setReads("");
  };

  return (
    <section className="section-deferred land-section" aria-labelledby="playground-heading">
      <div className="land-head">
        <span className="land-eyebrow">Interactive Sandbox</span>
        <h2 id="playground-heading" className="land-h2">
          Inspect, tune, and integrate.
        </h2>
        <p className="land-sub">
          Switch across figures, adjust spring intensity with the same slider as the catalogue, and copy the React or Vanilla snippet.
        </p>

        <div className="land-tab-group mt-3" role="group" aria-label="Filter sandbox figures">
          {SHELF_FILTERS.map((cat) => (
            <button
              key={cat.key}
              type="button"
              aria-pressed={activeShelf === cat.key}
              onClick={() => setActiveShelf(cat.key)}
              className="land-tab"
            >
              {cat.label}
            </button>
          ))}
        </div>

        <div className="mt-2 flex max-w-[780px] flex-wrap items-center justify-center gap-1.5">
          {visibleItems.map((item) => {
            const isSelected = selectedId === item.id;
            return (
              <button
                key={item.id}
                type="button"
                aria-pressed={isSelected}
                onClick={() => selectFigure(item)}
                className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[12.5px] font-medium transition-colors cursor-pointer ${
                  isSelected
                    ? "bg-ink text-white"
                    : "bg-white text-muted shadow-[inset_0_0_0_1px_var(--color-stone)] hover:text-ink"
                }`}
              >
                <span
                  className="inline-block h-1.5 w-1.5 rounded-full"
                  style={{ backgroundColor: isSelected ? "#fff" : item.color }}
                  aria-hidden="true"
                />
                <span>{item.name}</span>
              </button>
            );
          })}
        </div>
      </div>

      <div className="land-card mt-8 overflow-hidden">
        <div className="grid grid-cols-1 divide-y divide-[var(--color-line)] lg:grid-cols-2 lg:divide-x lg:divide-y-0">
          {/* Left: .code-aligned viewer */}
          <div className="flex flex-col justify-between bg-[#fafafa]">
            <div className="code-bar">
              <div className="code-tabs" role="tablist" aria-label="Code format">
                <button
                  type="button"
                  role="tab"
                  aria-selected={frameworkTab === "react"}
                  onClick={() => setFrameworkTab("react")}
                  className="code-tab"
                >
                  React
                </button>
                <button
                  type="button"
                  role="tab"
                  aria-selected={frameworkTab === "vanilla"}
                  onClick={() => setFrameworkTab("vanilla")}
                  className="code-tab"
                >
                  Vanilla
                </button>
              </div>
              <span className="code-title">{frameworkTab === "react" ? "app/page.tsx" : "main.ts"}</span>
              <CopyIcon text={snippet} label="Copy code" />
            </div>

            <div className="code-body flex-1" tabIndex={0}>
              <pre>
                <code>
                  {snippet.trimEnd().split("\n").map((line, i) => (
                    <span key={i} className="line block">
                      {line}
                    </span>
                  ))}
                </code>
              </pre>
            </div>

            <div className="flex items-center justify-between border-t border-[var(--color-line)] px-4 py-2.5 text-[12px] text-muted">
              <span>ESM &amp; TypeScript included</span>
              <a href="/docs" className="doc-more text-[12px]">
                API options →
              </a>
            </div>
          </div>

          {/* Right: Live Stage + .slider */}
          <div className="flex flex-col justify-between bg-white p-5">
            <div className="flex items-center justify-between border-b border-[var(--color-line)] pb-3">
              <div className="flex items-center gap-2">
                <span className="inline-block h-2 w-2 rounded-full" style={{ backgroundColor: activeItem.color }} aria-hidden="true" />
                <span className="text-[13.5px] font-medium text-ink">{activeItem.name}</span>
                <span className="text-[12px] text-muted">{activeItem.shelfLabel}</span>
              </div>
              <button
                type="button"
                onClick={() => setPlay((p) => !p)}
                aria-pressed={play}
                className="land-tab shadow-[inset_0_0_0_1px_var(--color-stone)]"
              >
                {play ? "Pause" : "Auto-play"}
              </button>
            </div>

            <div className="tile my-5 mx-auto w-full max-w-[380px] shadow-none">
              <div className="fig-stage">
                <ActiveComponent key={selectedId} className="w-full h-full" intensity={intensity} play={play} onRead={setReads} />
              </div>
            </div>

            <div className="grid gap-3 border-t border-[var(--color-line)] pt-3.5">
              <label className="slider">
                <code>intensity</code>
                <input
                  type="range"
                  min="0"
                  max="1"
                  step="0.01"
                  value={intensity}
                  onChange={(e) => setIntensity(Number(e.target.value))}
                />
                <code className="tabular-nums" aria-hidden="true">
                  {intensity.toFixed(2)}
                </code>
              </label>

              <div className="flex items-center justify-between text-[12.5px] text-muted">
                <span>
                  reads <code className="doc-code font-medium">{reads || "rest"}</code>
                </span>
                <button
                  type="button"
                  onClick={() => setIntensity(activeItem.defaultIntensity)}
                  className="text-[12px] text-muted hover:text-ink cursor-pointer"
                >
                  Reset
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
