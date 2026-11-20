"use client";

import { CopyIcon } from "./copy";
import { LINKS } from "@/lib/figures";

export function PreFooterCTA() {
  const installCmd = "npm i parallax-ui";

  return (
    <section className="mt-32 mb-12" aria-labelledby="cta-heading">
      <div className="relative overflow-hidden rounded-3xl border border-line bg-gradient-to-b from-white via-white to-stone/30 p-8 sm:p-12 text-center shadow-[var(--lift-lg)]">
        <div className="mx-auto max-w-[640px]">
          <span className="font-mono text-[11.5px] uppercase tracking-wider text-muted">
            Get Started
          </span>
          <h2
            id="cta-heading"
            className="mt-3 text-[30px] sm:text-[38px] font-normal tracking-tight text-ink"
          >
            Bring <em className="font-serif italic text-[1.18em]">motion & depth</em> to your web applications.
          </h2>
          <p className="mt-4 text-[15px] leading-relaxed text-muted">
            Fifty isometric SVG line drawings that answer the pointer with damped harmonic springs.
            Zero heavy graphics runtimes, pure lightweight mathematical precision.
          </p>

          {/* Quick Terminal Bar */}
          <div className="mt-8 mx-auto flex max-w-[380px] items-center justify-between rounded-xl border border-line bg-white px-4 py-2.5 shadow-[var(--card)]">
            <div className="flex items-center gap-2 font-mono text-[13.5px] text-ink">
              <span className="text-faint">$</span>
              <span>{installCmd}</span>
            </div>
            <CopyIcon text={installCmd} label="Copy install command" />
          </div>

          {/* Action Links */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-3">
            <a href="/figures" className="btn btn-primary press text-[14px]">
              Explore Figures →
            </a>
            <a href="/docs" className="btn press text-[14px]">
              Documentation & Guides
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
