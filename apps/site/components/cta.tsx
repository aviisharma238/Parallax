import { ENTRIES } from "@/lib/catalogue";
import { COUNT, LINKS } from "@/lib/figures";
import { cap } from "@/lib/words";
import { Install } from "./install";

/** Pre-footer CTA reusing the shared <Install> pill and .btn primitives. */
export function PreFooterCTA({ commands }: { commands: { label: string; code: string }[] }) {
  return (
    <section className="section-deferred land-section mb-6" aria-labelledby="cta-heading">
      <div className="land-card px-6 py-10 text-center sm:px-12 sm:py-14">
        <div className="mx-auto flex max-w-[540px] flex-col items-center">
          <span className="land-eyebrow">Get Started</span>
          <h2 id="cta-heading" className="land-h2 mt-2.5">
            Add tactile depth in one import.
          </h2>
          <p className="land-sub mt-3">
            {cap(COUNT)} package figures with spring physics, zero runtime dependencies, and React 19 or Vanilla DOM support.
          </p>

          <div className="mt-7 w-full max-w-[420px]">
            <Install commands={commands} />
          </div>

          <div className="mt-6 flex flex-wrap items-center justify-center gap-2.5">
            <a href="/figures" className="btn btn-primary press">
              Explore {ENTRIES.length} figures
            </a>
            <a href="/docs" className="btn press">
              Read the docs
            </a>
            <a href={LINKS.github} target="_blank" rel="noopener noreferrer" className="btn press">
              GitHub
            </a>
          </div>
        </div>
      </div>
    </section>
  );
}
