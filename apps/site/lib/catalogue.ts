import { FIGURES, type FigureId } from "./figures";
import { cap, spell } from "./words";

export { spell };

/**
 * /figures: every figure on its shelf, by what it draws. A drawn figure takes
 * its copy from FIGURES, the list the docs and /llms.txt read, so the three
 * never disagree. A made one (`made(...)`) carries its own: a page the skill
 * drew from a company's mark, kept in public/skill and shown in a frame, with
 * the line that asked for it and no component behind it.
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

type Made = { file: string; prompt: string };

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

const COMMAND = "/parallax-create";
const ADOPT = "/parallax-adopt";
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
  made: { file: `parallax-${id}.html`, prompt: `${command} ${idea}` },
});

export const SHELVES: Shelf[] = [
  {
    id: "interfaces",
    title: "Interfaces",
    color: "#3b82f6",
    figures: [
      drawn("exploded"),
      drawn("modal"),
      drawn("dropdown"),
      drawn("segmented"),
      drawn("sheet"),
      drawn("burger"),
      drawn("sneaker"),
      drawn("accordion"),
      drawn("toast"),
      drawn("breadcrumbs"),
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
      drawn("histogram"),
      drawn("terrainV2"),
      drawn("sparkline"),
      drawn("funnel"),
      drawn("storm"),
      drawn("gauge"),
      drawn("heatmap"),
      drawn("compass"),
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
      drawn("geneva"),
      drawn("cassette"),
      drawn("espresso"),
    ],
  },
  {
    id: "devices",
    title: "Devices",
    color: "#10b981",
    figures: [
      drawn("keyboard"),
      drawn("phone"),
      drawn("laptop"),
      drawn("diskette"),
      drawn("macropad"),
      drawn("watch"),
      drawn("lens"),
      drawn("cartridge"),
    ],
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
      drawn("pipeline"),
      drawn("cluster"),
      drawn("sidings"),
      drawn("deployLiftoff"),
      drawn("diff"),
      drawn("cache"),
      drawn("cron"),
      drawn("scheduler"),
      drawn("migration"),
      drawn("ingest"),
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
      drawn("clearance"),
      drawn("keycard"),
      drawn("firewall"),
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
      drawn("prism"),
      drawn("switchboard"),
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
      drawn("hopper"),
      drawn("inbox"),
      drawn("mailbox"),
      drawn("bookcase"),
      drawn("filing"),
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

/** "Eight shelves, forty-nine figures": the package's. The marks are the skill's, and are counted apart. */
export function tally(): string {
  const own = SHELVES.filter((s) => s.id !== "marks");
  return `${cap(spell(own.length))} shelves, ${spell(own.flatMap((s) => s.figures).length)} figures`;
}
