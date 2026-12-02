import { readFileSync } from "node:fs";
import { join } from "node:path";
import { COUNT } from "./figures";

/**
 * The skills, as the site tells them: the commands, the examples, and the
 * page's copy as plain text, so /skills and /llms.txt say the same thing.
 * Server only: it reads the generated pages from public/skill.
 */

export const INSTALL = "npx skills add aviisharma238/Parallax";
export const COMMAND = "/parallax-create";
export const ADOPT = "/parallax-adopt";

/**
 * `followUp` is a change asked for after the first prompt, when the page shown is the one that came out of it.
 * `sha256` is the page's hash as the skill wrote it: any change to the page is a change to this line.
 */
export type Example = {
  idea: string;
  file: string;
  sha256: string;
  followUp?: string;
};

/** What was typed after the command, and the page the skill wrote for it, as /skills shows them. Only their kernel is ever changed, swapped whole for the skill's current one. */
export const EXAMPLES: Example[] = [
  {
    idea: "a sales funnel",
    file: "parallax-funnel.html",
    sha256: "9438af82ed3903ae784f33c444e8e1002c035dcb7643d37c877f40cfd3a2aa17",
  },
  {
    idea: "a rate limiter",
    file: "parallax-clearance.html",
    sha256: "b0b27f373c2d5a51d7da7e1283f5ae2c250372fab98095c61970ca5b77a6718c",
  },
  {
    idea: "git branches",
    file: "parallax-sidings.html",
    sha256: "0b256b755ddc04ac2395655f0e6432550420cb6cb40116d4d943ec3e642c438a",
    followUp:
      "The rails almost disappear and the trains read as loose blocks. Make it read as a railway at a glance.",
  },
  {
    idea: "weather over a city",
    file: "parallax-storm.html",
    sha256: "269a10407e8745f5ecd9795ad2b738dea4f5df269fb30422477632206d808166",
    followUp:
      "The cloud looks like a stack of cylinders. Make it read as a cloud at a glance.",
  },
];

/**
 * Three more pages parallax-create wrote, each from a company's mark. They are the Figures page's marks shelf, not
 * examples on /skills, and are pinned and checked as the examples are.
 */
export const MARKS: Example[] = [
  {
    idea: 'an empty state for "No deployments yet", from Vercel\'s mark: the triangle as an upright slab hovering over a pad with its slot marked dim; the nearer the pointer, the lower it settles, until it seats. Name it vercel.',
    file: "parallax-vercel.html",
    sha256: "c64e2a131ba36f6706ecc6488aca164e29ca0d6a272eafae5ba5ec29876cf234",
  },
  {
    idea: 'an empty state for "No agents connected", from Mastra\'s mark: the spheres of the M joined by necks on a board, the lone sphere standing apart; the pointer draws it toward the others, a neck forms, stretches and lets go. Name it mastra.',
    file: "parallax-mastra.html",
    sha256: "83ed2577f68329dfccd4af55c16eddc4e3e9f522e2760e41c631b2af79d2d725",
  },
  {
    idea: "an empty state for \"No pages inside\", from Notion's mark: the cube as a box with a lid, the N a relief on its front face; the pointer's height opens the lid on a spring, and the box is empty. Name it notion.",
    file: "parallax-notion.html",
    sha256: "7eed01c81bdfedb5e3d6a7922f61550d3657723646f6d19d7acc464514c11f87",
  },
];

/**
 * What was typed after /parallax-adopt: the SVG, then what the pointer does. Each page came out of a few rounds of
 * changes after that line, so none carries a single follow-up. Firecrawl's was renamed once on the site, so its
 * name is in English.
 */
export const ADOPTED: Example[] = [
  {
    idea: "deploy.svg the pointer's height is the thrust; raised high enough, the rocket lifts off",
    file: "parallax-deploy-liftoff.html",
    sha256: "87a11d19068cef09108790365090836c4a38fc5b12f34ba51b27a92926fbe6dd",
  },
  {
    idea: "firecrawl.svg the flame reads a page: point down it, and each part peels off onto a sheet of markdown",
    file: "parallax-firecrawl-reader.html",
    sha256: "abbb1bbfcf9c6cae335a113b97b36ea701517327866ff12c9780af7f1168b388",
  },
  {
    idea: "resend.svg the R is the sender: while the pointer is over it, a belt runs out of its block and each letter rides it into a tray",
    file: "parallax-resend-belt.html",
    sha256: "2cbba15f1e3a8208e30920a24201e573147483609ae480c4c92e20f8f6dfc8c7",
  },
  {
    idea: "linear.svg the stripes are lanes: point up across them, and the issues move lane to lane until they are done",
    file: "parallax-linear-cycle.html",
    sha256: "ff6f7a75d2caf99aa598000564ed392d0312bf2651f00ee9dd57ef7ee81b3ae6",
  },
  {
    idea: "cursor.svg the mark is the caret over code: point down the page, and each suggested line is accepted",
    file: "parallax-cursor-tab.html",
    sha256: "c0767e1838487de016cb638b278d45b5f5b78add7bcb7f32dd35b5c359f77ed5",
  },
];

export type Shown = Example & {
  name: string;
  means: string;
  prompt: string;
  href: string;
};

const FIGURE = /<script type="module" id="px-figure">([\s\S]*?)<\/script>/;
const NAME = /\bname:\s*["'`]([a-z][a-z0-9-]*)["'`]/;
const MEANS = /\bmeans:\s*(["'`])((?:\\.|(?!\1)[^\\])*)\1/;

/** The name and the meaning a generated page declares for its figure. */
export function declared(
  html: string,
  file: string,
): { name: string; means: string } {
  const figure = FIGURE.exec(html)?.[1] ?? "";
  // the declaration is the page's last call; a `name:` earlier in the figure's own code is not it
  const call = figure.slice(Math.max(0, figure.lastIndexOf("parallax({")));
  const name = NAME.exec(call)?.[1];
  const means = MEANS.exec(call)?.[2];
  if (!name || !means)
    throw new Error(
      `skill: ${file} is not a page made by the skill's build.mjs.`,
    );
  return { name, means: means.replace(/\\(.)/g, "$1") };
}

/** A skill's examples with what their pages declare. `next build` and vitest both run from apps/site. */
export function examples(list = EXAMPLES, command = COMMAND): Shown[] {
  return list.map((e) => {
    const html = readFileSync(
      join(process.cwd(), "public", "skill", e.file),
      "utf8",
    );
    return {
      ...e,
      ...declared(html, e.file),
      prompt: `${command} ${e.idea}`,
      href: `/skill/${e.file}`,
    };
  });
}

export const SUMMARY = `Two skills for coding agents. parallax-create draws a new figure from an idea, and parallax-adopt starts from an SVG you already have. Both draw to Parallax's ten rules, on the same engine as the ${COUNT} in the docs, as one HTML file.`;

export const STEPS: { title: string; text: string }[] = [
  {
    title: "Concepts",
    text: "It offers two or three concepts, one line each: the object, what the pointer does, what the read-out says. You pick one.",
  },
  {
    title: "Build",
    text: "It writes only the figure. The engine and the page around it are pasted in as they are.",
  },
  {
    title: "Check",
    text: "A script checks the file against the rules, then the agent looks at it in a browser.",
  },
  {
    title: "Hand over",
    text: "You get the page, the metaphor it used, the rules it leans on, and anything it could not check.",
  },
  {
    title: "Adjust",
    text: "Ask for changes while you use it. It edits the figure and checks again.",
  },
];

export const FOLDER =
  "One command installs both skills. Each is a folder of small text files. There is no npm install, and Node is only needed to run the checks.";

export const USE: string[] = [
  "Type the command with an idea. If you already have the metaphor, say it, and the concepts step is skipped.",
  "Out comes parallax-<name>.html: one file with no dependencies that opens from disk, holding the figure, an intensity slider, a theme switch and a play button that walks its tour.",
  "It runs on any agent that reads skills: Claude Code, Cursor, Codex and others.",
];

export const ADOPT_STEPS: { title: string; text: string }[] = [
  {
    title: "Read",
    text: "It measures the SVG's shapes and says what it read the drawing as and which parts it kept. If the reading is wrong, say so and it reads again.",
  },
  {
    title: "Concepts",
    text: "It offers two or three gestures for that object, one line each. You pick one.",
  },
  {
    title: "Build",
    text: "It builds the object new, as solids on Parallax's engine. It never traces the SVG and never animates it.",
  },
  {
    title: "Check",
    text: "The same checks as parallax-create, with your SVG beside the figure, so the agent can see it still reads as yours.",
  },
  {
    title: "Hand over",
    text: "You get the page. If the mark belongs to someone else, it tells you so.",
  },
];

export const ADOPT_USE: string[] = [
  "Give it one SVG: an icon, a logo or an illustration. Say what the pointer should do, or leave that to the concepts.",
  "Out comes parallax-<name>.html, the same kind of file parallax-create writes. It hands the drawing to parallax-create, so the build and the checks are that skill's.",
];
