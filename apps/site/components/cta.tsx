"use client";

import { useState } from "react";
import { CopyIcon } from "./copy";
import { LINKS } from "@/lib/figures";

type PackageManager = "npm" | "pnpm" | "yarn" | "bun";

const COMMANDS: Record<PackageManager, string> = {
  pnpm: "pnpm add parallax-ui",
  npm: "npm install parallax-ui",
  yarn: "yarn add parallax-ui",
  bun: "bun add parallax-ui",
};

export function PreFooterCTA() {
  const [pm, setPm] = useState<PackageManager>("pnpm");
  const activeCommand = COMMANDS[pm];

  return (
    <section className="section-deferred mt-36 mb-16" aria-labelledby="cta-heading">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-white via-white to-stone/30 p-8 sm:p-14 text-center shadow-[var(--lift-lg)]">
        <div className="mx-auto max-w-[680px]">
          <span className="font-mono text-[11.5px] uppercase tracking-wider text-muted">
            Start Building
          </span>
          <h2
            id="cta-heading"
            className="mt-3 text-[30px] sm:text-[40px] font-normal tracking-tight text-ink"
          >
            Bring <em className="font-serif italic text-[1.18em]">motion & depth</em> to your next project.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Over fifty isometric line figures with organic spring physics, zero runtime dependencies,
            and immediate React 19 compatibility.
          </p>

          {/* Tabbed Package Manager Bar */}
          <div className="mt-8 mx-auto max-w-[420px] rounded-xl border border-line bg-white shadow-[var(--card)] overflow-hidden">
            <div className="flex border-b border-line bg-stone/40 px-2 pt-2 gap-1">
              {(["pnpm", "npm", "yarn", "bun"] as PackageManager[]).map((manager) => (
                <button
                  key={manager}
                  type="button"
                  onClick={() => setPm(manager)}
                  className={`rounded-t-lg px-3 py-1 font-mono text-[12px] transition-colors ${
                    pm === manager
                      ? "bg-white font-medium text-ink border-t border-x border-line shadow-sm"
                      : "text-muted hover:text-ink"
                  }`}
                >
                  {manager}
                </button>
              ))}
            </div>
            <div className="flex items-center justify-between px-4 py-3">
              <div className="flex items-center gap-2 font-mono text-[13.5px] text-ink overflow-x-auto">
                <span className="text-faint">$</span>
                <span>{activeCommand}</span>
              </div>
              <CopyIcon text={activeCommand} label={`Copy ${pm} install command`} />
            </div>
          </div>

          {/* Action Links */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href="/figures" className="btn btn-primary press text-[14px]">
              Explore 50+ Figures →
            </a>
            <a href="/docs" className="btn press text-[14px]">
              Documentation & API
            </a>
            <a
              href={LINKS.github}
              target="_blank"
              rel="noopener noreferrer"
              className="btn press text-[14px] inline-flex items-center gap-2"
            >
              <svg viewBox="0 0 16 16" width="15" height="15" fill="currentColor" aria-hidden="true">
                <path d="M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82.64-.18 1.32-.27 2-.27.68 0 1.36.09 2 .27 1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8.013 8.013 0 0016 8c0-4.42-3.58-8-8-8z" />
              </svg>
              <span>GitHub</span>
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
