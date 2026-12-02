import type { MetadataRoute } from "next";
import { PAGES } from "@/lib/share";
import { ADOPTED, EXAMPLES, MARKS } from "@/lib/skill";

const SITE = process.env.NEXT_PUBLIC_SITE_URL || "https://parallaxui.vercel.app";

const CONFIG: Record<string, { priority: number; changeFrequency: "daily" | "weekly" | "monthly" }> = {
  "/": { priority: 1.0, changeFrequency: "daily" },
  "/figures": { priority: 0.9, changeFrequency: "weekly" },
  "/docs": { priority: 0.8, changeFrequency: "weekly" },
  "/skills": { priority: 0.7, changeFrequency: "monthly" },
  "/inspo": { priority: 0.6, changeFrequency: "monthly" },
};

const STANDALONE: { path: string; changeFrequency: "weekly" | "monthly"; priority: number }[] = [
  { path: "/llms.txt", changeFrequency: "weekly", priority: 0.7 },
  ...[...EXAMPLES, ...MARKS, ...ADOPTED].map((e) => ({ path: `/skill/${e.file}`, changeFrequency: "monthly" as const, priority: 0.5 })),
];

const LAST_MODIFIED = "2026-12-02";

/** The pages and standalone endpoints a reader or crawler can load at their canonical address. */
export default function sitemap(): MetadataRoute.Sitemap {
  return [
    ...PAGES.map((path) => ({
      url: path === "/" ? SITE : `${SITE}${path}`,
      lastModified: LAST_MODIFIED,
      changeFrequency: CONFIG[path]?.changeFrequency ?? "weekly",
      priority: CONFIG[path]?.priority ?? 0.7,
    })),
    ...STANDALONE.map(({ path, changeFrequency, priority }) => ({
      url: `${SITE}${path}`,
      lastModified: LAST_MODIFIED,
      changeFrequency,
      priority,
    })),
  ];
}
