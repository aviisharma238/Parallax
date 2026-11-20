import type { CSSProperties } from "react";
import { Assembly } from "@/components/assembly";
import { Footer, Topbar } from "@/components/chrome";
import { FeaturedBento } from "@/components/featured-bento";
import { Install } from "@/components/install";
import { LivePlayground } from "@/components/live-playground";
import { Pillars } from "@/components/pillars";
import { ShelvesPreview } from "@/components/shelves-preview";
import { SkillLink } from "@/components/skill-link";
import { PreFooterCTA } from "@/components/cta";
import { COUNT } from "@/lib/figures";
import { install } from "@/lib/snippets";
import { cap } from "@/lib/words";
import pkg from "parallax-ui/package.json";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://parallaxui.vercel.app";

/** Where a block falls in the hero's stagger. */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

export default function Page() {
  return (
    <>
      <Topbar />
      <main className="mx-auto max-w-[1080px] px-[clamp(18px,5vw,28px)] pb-24 pt-[clamp(40px,7vh,80px)]">
        {/* Hero Section */}
        <section aria-labelledby="parallax-hero" className="hero-rise grid grid-cols-[minmax(0,1fr)] justify-items-center text-center">
          {/* Eyebrow Release Badge */}
          <div style={at(0)} className="mb-4">
            <a
              href="/figures"
              className="inline-flex items-center gap-2 rounded-full border border-line bg-stone/60 px-3.5 py-1 text-[12px] font-mono text-muted transition-colors hover:bg-stone hover:text-ink"
            >
              <span className="h-1.5 w-1.5 rounded-full bg-ink" />
              <span>v{pkg.version}</span>
              <span className="text-faint">·</span>
              <span>50+ Isometric Figures</span>
              <span className="text-faint">·</span>
              <span>0 Dependencies</span>
            </a>
          </div>

          <h1 id="parallax-hero" className="hero-title" style={at(1)}>
            Line drawings that <em>answer</em> the pointer.
          </h1>
          <p className="hero-sub" style={at(2)}>
            {cap(COUNT)} isometric figures for the modern web. Interactive Components. Motion. Depth.
          </p>

          <div className="hero-get" style={at(3)}>
            <Install commands={install(SITE)} />
            <a className="btn btn-primary press" href="/figures">
              Browse Figures →
            </a>
            <a className="btn press" href="/docs">
              Get Started
            </a>
          </div>

          <p className="hero-skill" style={at(4)}>
            <SkillLink />
          </p>

          <div className="hero-art" style={at(5)}>
            <Assembly />
          </div>
        </section>

        {/* 1. Bento Grid Showcase */}
        <FeaturedBento />

        {/* 2. Architectural Pillars */}
        <Pillars />

        {/* 3. Live Hands-On Code Playground */}
        <LivePlayground />

        {/* 4. Categorized Shelves Preview */}
        <ShelvesPreview />

        {/* 5. Pre-Footer Call to Action */}
        <PreFooterCTA />
      </main>
      <Footer />
    </>
  );
}
