import { FIGURES, type FigureId } from "./figures";
import { cap, spell } from "./words";

export { spell };

/**
 * /figures: every figure on its shelf, by what it draws. A drawn figure takes
 * its copy from FIGURES, the list the docs and /llms.txt read, so the three
 * never disagree. A planned one carries its own: it is a promise of a figure,
 * with no component behind it yet. A made one (`made(...)`) carries its own
 * too: a page the skill drew from a company's mark, kept in public/skill and
 * shown in a frame, with the line that asked for it and no component behind it.
 */

export type ShelfId =
  | "interfaces"
  | "data"
  | "machines"
  | "devices"
  | "coding"
  | "security"
  | "connectivity"
  | "empty"
  | "marks";

export type Made = { file: string; prompt: string };

export type Entry = {
  id: string;
  name: string;
  summary: string;
  stronger: string;
} & ({ drawn: true; id: FigureId } | { drawn: false; made?: Made });

export const NOTICE =
  "Brands I like, drawn as a tribute. The marks belong to their owners; Parallax is not affiliated with them.";

export type Shelf = {
  id: ShelfId;
  title: string;
  color: string;
  figures: Entry[];
};

const drawn = (id: FigureId): Entry => {
  const { name, summary, stronger } = FIGURES.find((f) => f.id === id)!;
  return { id, name, summary, stronger, drawn: true };
};
const planned = (
  id: string,
  name: string,
  summary: string,
  stronger: string,
): Entry => ({ id, name, summary, stronger, drawn: false });

const COMMAND = "/hairline-create";
const ADOPT = "/hairline-adopt";
/** A figure the skill drew: its page in public/skill and the line that asked for it. test/catalogue.test.ts holds both to lib/skill.ts, which a client module cannot import. */
const made = (
  id: string,
  name: string,
  summary: string,
  stronger: string,
  idea: string,
  command = COMMAND,
): Entry => ({
  id,
  name,
  summary,
  stronger,
  drawn: false,
  made: { file: `hairline-${id}.html`, prompt: `${command} ${idea}` },
});

export const SHELVES: Shelf[] = [
  {
    id: "interfaces",
    title: "Interfaces",
    color: "#3b82f6",
    figures: [
      drawn("exploded"),
      made(
        "modal",
        "Modal",
        "A viewport sheet hovering over a docked backdrop: the pointer tilts the sheet and hovers its controls, or bounces it on the backdrop.",
        "The sheet lifts higher.",
        "a viewport sheet hovering over a docked backdrop. The pointer across tilts the sheet and hovers its controls; pointing outside bounces the sheet on its spring. Name it modal.",
      ),
      made(
        "dropdown",
        "Dropdown",
        "Four cascading menu plates on a post: vertical motion unrolls the tiers, and hovering tilts a plate with detent pips.",
        "The tiers space further apart.",
        "four cascading menu plates on an elevator post. Moving vertically unrolls the tiers along the spine; hovering a plate tilts it forward on its spring and lights its detent pip. Name it dropdown.",
      ),
      made(
        "segmented",
        "Segmented",
        "A three-position rocker rail in a machined chassis: scrubbing snaps between detents with acoustic chassis vibration.",
        "The latch bounce rings longer.",
        "a three-position rocker rail in a machined channel. Moving horizontally snaps the shuttle between detents with mechanical detent clicks and chassis rebound. Name it segmented.",
      ),
      made(
        "sheet",
        "Sheet",
        "A precision drawer tray sliding out from under a docked plinth: pointer drag extends the sheet on ball-bearing slides.",
        "The tray extends further.",
        "a precision drawer tray sliding out from under a docked plinth. The pointer drag pulls the tray outward along ball-bearing slides, revealing internal partition compartments. Name it sheet.",
      ),
    ],
  },
  {
    id: "data",
    title: "Data",
    color: "#8b5cf6",
    figures: [
      drawn("terrain"),
      drawn("phosphor"),
      drawn("riffle"),
      made(
        "histogram",
        "Histogram",
        "Twelve density bars in a terraced tray: the pointer scrubs the bins, lifting the chosen bar with its illuminated crest line.",
        "The ripple spreads further to neighbours.",
        "twelve density bars in a terraced tray. The pointer scrubs the bins, lifting the chosen bar with its illuminated crest line. Name it histogram.",
      ),
      made(
        "terrain-v2",
        "Terrain v2",
        "Seventy pillars in a five by fourteen ribbon: they rise around the pointer and settle back into an undulating ridge wave.",
        "A wider area rises.",
        "seventy pillars in a five by fourteen ribbon. The pointer projects onto the ground; pillars rise around it and settle into an undulating ridge wave. Name it terrain-v2.",
      ),
      made(
        "sparkline",
        "Sparkline",
        "A 24-station trend wire between tension posts: horizontal scrubbing moves a read caliper that deflects the wire with dynamic drop pips.",
        "The wire deflects further.",
        "a 24-station trend wire suspended between tension posts. Horizontal scrubbing moves a read caliper that deflects the wire span with dynamic drop pips. Name it sparkline.",
      ),
      made(
        "funnel",
        "Funnel",
        "Four trays step down, each narrower with fewer beads: the stage under the pointer lifts, its neighbours rising less in turn.",
        "Neighbours rise higher.",
        "a sales funnel",
      ),
      made(
        "storm",
        "Storm",
        "A cloud you steer over a district rains on the roofs under it; only the rain from its middle reaches them.",
        "The cloud reaches wider.",
        "weather over a city",
      ),
    ],
  },
  {
    id: "machines",
    title: "Machines",
    color: "#f59e0b",
    figures: [
      drawn("slow"),
      drawn("turntable"),
      drawn("elevator"),
      made(
        "geneva",
        "Geneva",
        "A Geneva drive indexer: the pointer spins the rotor, advancing the star wheel one slotted notch with tactile detents.",
        "The rotor spins with less resistance.",
        "a six-slotted star wheel and drive rotor. Moving across spins the rotor; each complete revolution indexes the star wheel one step with a mechanical detent. Name it geneva.",
      ),
    ],
  },
  {
    id: "devices",
    title: "Devices",
    color: "#10b981",
    figures: [drawn("keyboard"), drawn("phone"), drawn("laptop")],
  },
  {
    id: "coding",
    title: "Coding",
    color: "#0ea5e9",
    figures: [
      drawn("terminal"),
      drawn("cabinet"),
      drawn("branches"),
      drawn("format"),
      drawn("rebuild"),
      drawn("stack"),
      made(
        "pipeline",
        "Pipeline",
        "Four canal locks stepping down: the one under the pointer opens its gate, and its pool steps down to the next.",
        "The cascade spreads faster.",
        "a flight of canal locks stepping down, each a basin. The pointer picks a lock; its gates open and its water drops to the next, staggered from the pointer. Name it pipeline.",
      ),
      made(
        "cluster",
        "Cluster",
        "Seven container pods in a hexagonal rack: the pointer targets a node, routing network traffic outward along bus tracks.",
        "Traffic pulses propagate faster.",
        "seven container pods in a hexagonal rack. The pointer targets a node, routing network traffic outward along bus tracks. Name it cluster.",
      ),
      made(
        "sidings",
        "Sidings",
        "A trunk line and three sidings: the track under the pointer is checked out, its wagons rising in turn to a bright head.",
        "Wagons rise faster.",
        "git branches",
      ),
      made(
        "deploy-liftoff",
        "Deploy",
        "A rocket on its pad: the pointer's height is the thrust, and raised high enough it lifts off on a flame and settles back.",
        "The rocket lifts higher.",
        "deploy.svg the pointer's height is the thrust; raised high enough, the rocket lifts off",
        ADOPT,
      ),
    ],
  },
  {
    id: "security",
    title: "Security",
    color: "#ef4444",
    figures: [
      drawn("vault"),
      drawn("lockers"),
      drawn("padlock"),
      made(
        "clearance",
        "Clearance",
        "Each second is a column of requests: a burst lifts the ones near the pointer, and none of them gets past the bar.",
        "A burst reaches wider.",
        "a rate limiter",
      ),
    ],
  },
  {
    id: "connectivity",
    title: "Connectivity",
    color: "#ec4899",
    figures: [
      drawn("patch"),
      drawn("dish"),
      drawn("router"),
      drawn("hub"),
      drawn("relay"),
      drawn("settle"),
    ],
  },
  {
    id: "empty",
    title: "Empty",
    color: "#64748b",
    figures: [
      drawn("loupe"),
      drawn("sieve"),
      drawn("rail"),
      drawn("plug"),
      drawn("query"),
      drawn("drawer"),
      drawn("basket"),
      drawn("plot"),
      made(
        "hopper",
        "Hopper",
        "An industrial intake hopper over a bare conveyor runway: the pointer lifts the hopper and stirs the intake baffles, but the runway stays empty.",
        "The baffles swing further.",
        "an industrial intake hopper over a bare conveyor runway. The pointer lifts the hopper and stirs the intake baffles, but the belt runway below stays empty. Name it hopper.",
      ),
    ],
  },
  {
    id: "marks",
    title: "Marks",
    color: "#f97316",
    figures: [
      made(
        "vercel",
        "Vercel",
        '"No deployments yet." The triangle hovers over its pad. The nearer the pointer, the lower it settles, until it seats.',
        "It answers from further away.",
        'an empty state for "No deployments yet", from Vercel\'s mark: the triangle as an upright slab hovering over a pad with its slot marked dim; the nearer the pointer, the lower it settles, until it seats. Name it vercel.',
      ),
      made(
        "mastra",
        "Mastra",
        '"No agents connected." The spheres of the mark, joined, and one apart. The pointer draws it in; a neck forms, stretches and lets go.',
        "The neck holds further before it lets go.",
        'an empty state for "No agents connected", from Mastra\'s mark: the spheres of the M joined by necks on a board, the lone sphere standing apart; the pointer draws it toward the others, a neck forms, stretches and lets go. Name it mastra.',
      ),
      made(
        "notion",
        "Notion",
        '"No pages inside." The cube as a box. The pointer\'s height opens its lid, and the box is empty.',
        "The lid opens wider.",
        "an empty state for \"No pages inside\", from Notion's mark: the cube as a box with a lid, the N a relief on its front face; the pointer's height opens the lid on a spring, and the box is empty. Name it notion.",
      ),
      made(
        "cursor-tab",
        "Cursor",
        "The mark is the caret over code: point down the page, and each suggested line down to the pointer is accepted, in order.",
        "Suggestions accept faster.",
        "cursor.svg the mark is the caret over code: point down the page, and each suggested line is accepted",
        ADOPT,
      ),
      made(
        "linear-cycle",
        "Linear",
        "The mark's stripes are lanes: point up across them, the way it moves, and the issues glide lane to lane until they stack, done, on the disc.",
        "Issues glide faster.",
        "linear.svg the stripes are lanes: point up across them, the way it moves, and the issues glide lane to lane until they stack, done, on the disc",
        ADOPT,
      ),
      made(
        "resend-belt",
        "Resend",
        "The R on its block: while the pointer is over it, the belt runs and the letters come out from under it into the tray.",
        "The belt runs faster.",
        "resend.svg the R is the sender: while the pointer is over it, a belt runs out of its block and each letter rides it into a tray",
        ADOPT,
      ),
      made(
        "firecrawl-reader",
        "Firecrawl",
        "The flame reads a page: point down the page, and every part it passes peels off and settles, in order, on a sheet of markdown.",
        "Markdown sheets peel faster.",
        "firecrawl.svg the flame reads a page: point down it, and each part peels off onto a sheet of markdown",
        ADOPT,
      ),
    ],
  },
];

export const ENTRIES: Entry[] = SHELVES.flatMap((s) => s.figures);

/** "Eight shelves, thirty-three figures": the package's. The marks are the skill's, and are counted apart. */
export function tally(): string {
  const own = SHELVES.filter((s) => s.id !== "marks");
  return `${cap(spell(own.length))} shelves, ${spell(own.flatMap((s) => s.figures).length)} figures`;
}
