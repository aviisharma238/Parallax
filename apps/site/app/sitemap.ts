import type { MetadataRoute } from "next";
import { PAGES } from "@/lib/share";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://parallaxui.vercel.app";

const CONFIG: Record<string, { priority: number; changeFrequency: "daily" | "weekly" | "monthly" }> = {
  "/": { priority: 1.0, changeFrequency: "daily" },
  "/figures": { priority: 0.9, changeFrequency: "weekly" },
  "/docs": { priority: 0.8, changeFrequency: "weekly" },
  "/skills": { priority: 0.7, changeFrequency: "monthly" },
  "/inspo": { priority: 0.6, changeFrequency: "monthly" },
};

/** The pages a reader can land on, each at its canonical address with calibrated SEO priorities. */
export default function sitemap(): MetadataRoute.Sitemap {
  return PAGES.map((path) => ({
    url: path === "/" ? SITE : `${SITE}${path}`,
    lastModified: new Date().toISOString(),
    changeFrequency: CONFIG[path]?.changeFrequency ?? "weekly",
    priority: CONFIG[path]?.priority ?? 0.7,
  }));
}
