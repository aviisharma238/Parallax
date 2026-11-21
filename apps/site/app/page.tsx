import type { CSSProperties } from "react";
import { Assembly } from "@/components/assembly";
import { Footer, Topbar } from "@/components/chrome";
import { Comparison } from "@/components/comparison";
import { ComponentGallery } from "@/components/component-gallery";
import { PreFooterCTA } from "@/components/cta";
import { FAQ } from "@/components/faq";
import { FeaturedBento } from "@/components/featured-bento";
import { HeroMetrics } from "@/components/hero-metrics";
import { Install } from "@/components/install";
import { LivePlayground } from "@/components/live-playground";
import { Pillars } from "@/components/pillars";
import { ShelvesPreview } from "@/components/shelves-preview";
import { SkillLink } from "@/components/skill-link";
import { UseCases } from "@/components/use-cases";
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
        {/* Eyebrow Release Badge */}
        <div className="mb-4 flex justify-center">
          <a
            href="/figures"
            className="inline-flex items-center gap-2 rounded-full border border-line bg-stone/60 px-3.5 py-1 text-[12px] text-muted transition-colors hover:bg-stone hover:text-ink"
          >
            <span className="h-1.5 w-1.5 rounded-full bg-ink" />
            <code>v{pkg.version}</code>
            <span className="text-faint">·</span>
            <span>50+ Isometric Figures</span>
            <span className="text-faint">·</span>
            <span>0 Dependencies</span>
          </a>
        </div>

        {/* 1. Hero Section */}
        <section aria-labelledby="parallax-hero" className="hero-rise grid grid-cols-[minmax(0,1fr)] justify-items-center text-center">
          <h1 id="parallax-hero" className="hero-title" style={at(0)}>
            Line drawings that <em>answer</em> the pointer.
          </h1>
          <p className="hero-sub" style={at(1)}>
            {cap(COUNT)} isometric figures for the modern web. Interactive Components. Motion. Depth.
          </p>

          <div className="hero-get" style={at(2)}>
            <Install commands={install(SITE)} />
            <a className="btn btn-primary press" href="/docs">
              Get started
            </a>
          </div>

          <p className="hero-skill" style={at(3)}>
            <SkillLink />
          </p>

          <div className="hero-art" style={at(4)}>
            <Assembly />
          </div>
        </section>

        {/* Hero Performance & Architecture Metrics */}
        <HeroMetrics />

        {/* 2. Curated Bento Grid Showcase */}
        <FeaturedBento />

        {/* 3. Architectural Pillars */}
        <Pillars />

        {/* 4. Multi-Component Interactive Live Playground */}
        <LivePlayground />

        {/* 5. Comprehensive Interactive Component Gallery */}
        <ComponentGallery />

        {/* 6. Production Use Cases */}
        <UseCases />

        {/* 6. Comparison Table */}
        <Comparison />

        {/* 7. Domain Shelves Preview */}
        <ShelvesPreview />

        {/* 8. Frequently Asked Questions */}
        <FAQ />

        {/* 9. Pre-Footer Call to Action */}
        <PreFooterCTA />
      </main>
      <Footer />
    </>
  );
}
