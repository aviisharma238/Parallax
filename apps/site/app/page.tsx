import type { CSSProperties } from "react";
import { Assembly } from "@/components/assembly";
import { Footer, Topbar } from "@/components/chrome";
import { Comparison } from "@/components/comparison";
import { PreFooterCTA } from "@/components/cta";
import { FAQ } from "@/components/faq";
import { FeaturedBento } from "@/components/featured-bento";
import { HeroMetrics } from "@/components/hero-metrics";
import { Install } from "@/components/install";
import { LivePlayground } from "@/components/live-playground";
import { Pillars } from "@/components/pillars";
import { ShelvesPreview } from "@/components/shelves-preview";
import { SkillLink } from "@/components/skill-link";
import { ENTRIES } from "@/lib/catalogue";
import { COUNT } from "@/lib/figures";
import { tiny } from "@/lib/size";
import { install } from "@/lib/snippets";
import { cap } from "@/lib/words";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://parallaxui.vercel.app";

/** Where a block falls in the hero's stagger. */
const at = (i: number) => ({ "--i": i }) as CSSProperties;

export default function Page() {
  const bundleSize = tiny();
  const commands = install(SITE);

  return (
    <>
      <Topbar />
      <main className="mx-auto max-w-[1080px] px-[clamp(18px,5vw,28px)] pb-24 pt-[clamp(44px,8vh,84px)]">
        <section aria-labelledby="parallax-hero" className="hero-rise grid grid-cols-[minmax(0,1fr)] justify-items-center text-center">
          <h1 id="parallax-hero" className="hero-title" style={at(0)}>
            Line drawings that <em>answer</em> the pointer.
          </h1>
          <p className="hero-sub" style={at(1)}>
            {cap(COUNT)} isometric figures for the modern web. Interactive Components. Motion. Depth.
          </p>

          <div className="hero-get" style={at(2)}>
            <Install commands={commands} />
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

        <HeroMetrics bundleSize={bundleSize} />
        <FeaturedBento />
        <LivePlayground />
        <Pillars bundleSize={bundleSize} />
        <ShelvesPreview />
        <Comparison bundleSize={bundleSize} />
        <FAQ bundleSize={bundleSize} totalCount={ENTRIES.length} />
        <PreFooterCTA commands={commands} />
      </main>
      <Footer />
    </>
  );
}
