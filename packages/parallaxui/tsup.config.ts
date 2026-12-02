import { writeFileSync } from "node:fs";
import { defineConfig, type Options } from "tsup";
import { css } from "./src/core/styles";

const shared = { format: ["esm"], target: "es2020", dts: true, sourcemap: true } satisfies Options;

/**
 * The React entry imports the figures from "./index" in source, so types and
 * tests need no build. In the bundle that import becomes the package's own
 * name and stays external: both entries then run on one copy of the core, and
 * so on one frame loop.
 */
const self: NonNullable<Options["esbuildPlugins"]>[number] = {
  name: "core-by-package-name",
  setup(build) {
    build.onResolve({ filter: /^\.\/index$/ }, () => ({ path: "parallax-ui", external: true }));
  },
};

const DARK_VARS = "--hl-plate:var(--hairline-plate,#08090a);--hl-hi:var(--hairline-hi,#d0d6e0);--hl-edge:var(--hairline-edge,#5b5d64);--hl-mid:var(--hairline-mid,#3e3e44);--hl-lo:var(--hairline-lo,#29292d);";

export default defineConfig([
  {
    ...shared,
    entry: ["src/index.ts"],
    onSuccess: async () => {
      const staticCss = css(false).replace(
        ":where(.dark",
        `@media (prefers-color-scheme:dark){:where([data-hairline]){${DARK_VARS}}}:where(.dark`,
      );
      writeFileSync("dist/styles.css", `:where(:root,:host){--hl-css:1}${staticCss}\n`);
    },
  },
  { ...shared, entry: ["src/react.tsx"], external: ["react"], esbuildPlugins: [self], banner: { js: '"use client";' } },
]);
