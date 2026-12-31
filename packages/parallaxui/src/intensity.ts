/**
 * One option, `intensity`, for every figure. Each figure turns it into the
 * one number its engine takes: two straight lines that meet at 0.5, where the
 * number is the figure's default, with the figure's limits at 0 and 1.
 *
 * Internal: neither entry exports this. The site keeps a copy of TABLE for its
 * copy and its tests hold the two together.
 */

export type FigureId = "riffle" | "terrain" | "exploded" | "phosphor" | "slow" | "turntable" | "keyboard" | "elevator" | "phone" | "laptop" | "terminal" | "cabinet" | "branches" | "vault" | "lockers" | "padlock" | "patch" | "dish" | "router" | "loupe" | "sieve" | "rail" | "plug" | "query" | "drawer" | "basket" | "plot" | "hub" | "relay" | "settle" | "format" | "rebuild" | "stack" | "modal" | "dropdown" | "segmented" | "sheet" | "histogram" | "terrainV2" | "sparkline" | "funnel" | "storm" | "geneva" | "pipeline" | "cluster" | "sidings" | "deployLiftoff" | "clearance" | "hopper" | "inbox" | "diskette" | "burger" | "cassette" | "macropad" | "watch" | "lens" | "cartridge" | "espresso" | "sneaker" | "accordion" | "toast" | "breadcrumbs" | "gauge" | "heatmap" | "compass" | "diff" | "cache" | "cron" | "keycard" | "firewall" | "prism" | "switchboard" | "mailbox" | "bookcase" | "filing" | "scheduler" | "migration" | "ingest";

/** Each figure's number at intensity 0, 0.5 and 1. Slow's falls: a slower clock is a stronger answer. */
export const TABLE: Record<FigureId, readonly [number, number, number]> = {
  riffle: [0, 40, 90], // stagger, ms
  terrain: [1.5, 3, 5], // radius, cells
  exploded: [12, 28, 40], // gap, viewBox units
  phosphor: [150, 520, 1500], // afterglow, ms
  slow: [0.6, 0.2, 0.05], // rate, × normal speed
  turntable: [200, 650, 1500], // coast, ms
  keyboard: [1, 2, 3.5], // radius, keys
  elevator: [40, 100, 220], // stiffness, spring units
  phone: [16, 28, 40], // gap, viewBox units
  laptop: [100, 125, 150], // lid, degrees
  terminal: [1, 2, 3.5], // spread, lines
  cabinet: [1.5, 3, 5], // reach, blades
  branches: [1, 3, 6], // reach, commits
  vault: [250, 600, 1500], // coast, ms
  lockers: [55, 90, 120], // opening, degrees
  padlock: [45, 90, 100], // swing, degrees
  patch: [1, 2.5, 5], // radius, ports
  dish: [30, 50, 70], // reach, degrees
  router: [0.5, 1.5, 3], // spread, antennas
  loupe: [1.3, 1.8, 2.6], // magnification, ×
  sieve: [6, 14, 24], // gap, viewBox units
  rail: [1, 2, 3.5], // radius, hangers
  plug: [0.35, 0.6, 0.9], // pull, fraction of the way to the socket
  query: [20, 40, 55], // turn, degrees; past 55 the hook folds over itself and stops reading as one
  drawer: [12, 22, 34], // pull, viewBox units
  basket: [8, 16, 28], // tilt, degrees
  plot: [3, 6, 12], // lift, viewBox units
  hub: [10, 16, 24], // rise, viewBox units
  relay: [40, 120, 220], // delay, ms per hop
  settle: [90, 120, 150], // reach, viewBox units from the hub
  format: [9, 12, 14], // disorder, degrees of the worst skew
  rebuild: [8, 14, 20], // rise, viewBox units
  stack: [22, 34, 46], // lift, viewBox units
  modal: [12, 20, 32], // elevation, viewBox units
  dropdown: [8, 14, 22], // gap, viewBox units
  segmented: [0.8, 1.2, 1.8], // bounce, ×
  sheet: [20, 32, 44], // travel, viewBox units
  histogram: [20, 45, 80], // spread, viewBox units
  terrainV2: [2.0, 3.8, 6.0], // radius, cells
  sparkline: [0.6, 1.0, 1.6], // stretch, ×
  funnel: [0, 45, 90], // stagger, ms
  storm: [14, 19, 24], // tilt, °
  geneva: [0.4, 1.0, 2.2], // speed, ×
  pipeline: [15, 45, 90], // stagger, ms
  cluster: [20, 50, 100], // stagger, ms
  sidings: [10, 16, 22], // excursion, viewBox units
  deployLiftoff: [20, 30, 40], // altitude, viewBox units
  clearance: [1.5, 3, 5], // lift, viewBox units
  hopper: [12, 28, 45], // amplitude, viewBox units
  inbox: [14, 24, 36], // lift, viewBox units
  diskette: [10, 18, 26], // gap, viewBox units
  burger: [6, 11, 15], // gap, viewBox units
  cassette: [9, 16, 24], // gap, viewBox units
  macropad: [8, 14, 20], // gap, viewBox units
  watch: [7, 12, 18], // gap, viewBox units
  lens: [8, 15, 22], // gap, viewBox units
  cartridge: [8, 15, 22], // gap, viewBox units
  espresso: [8, 14, 20], // gap, viewBox units
  sneaker: [7, 12, 18], // gap, viewBox units
  accordion: [0, 40, 85], // stagger, ms
  toast: [10, 18, 28], // slide, viewBox units
  breadcrumbs: [8, 15, 24], // lift, viewBox units
  gauge: [150, 210, 240], // sweep, degrees
  heatmap: [1.2, 2.2, 3.6], // radius, cells
  compass: [50, 100, 180], // stiffness, spring units
  diff: [8, 14, 22], // lift, viewBox units
  cache: [20, 45, 90], // stagger, ms
  cron: [0.5, 1.0, 2.0], // rate, × normal speed
  keycard: [0.55, 0.85, 1.0], // depth, fraction of slot
  firewall: [10, 16, 24], // lift, viewBox units
  prism: [12, 22, 32], // spread, degrees
  switchboard: [0, 40, 85], // stagger, ms
  mailbox: [55, 80, 105], // opening, degrees
  bookcase: [8, 16, 26], // rock, degrees
  filing: [14, 24, 34], // pull, viewBox units
  scheduler: [0.5, 1.0, 2.0], // speed, × normal speed
  migration: [10, 18, 28], // lift, viewBox units
  ingest: [10, 18, 28], // altitude, viewBox units
};

export const DEFAULT = 0.5;

/** An intensity from anything: numeric strings are read, what is not a finite number is the default, the rest is clamped to 0…1. */
export function intensity(value: unknown): number {
  const n = typeof value === "string" && value.trim() !== "" ? Number(value) : value;
  if (typeof n !== "number" || !Number.isFinite(n)) return DEFAULT;
  return Math.min(1, Math.max(0, n));
}

/** The figure's own number for an intensity, rounded to three decimals so 0.7 gives Riffle 60 and not 59.99999999999999. */
export function parameter(figure: FigureId, value: unknown): number {
  const [lo, mid, hi] = TABLE[figure];
  const i = intensity(value);
  const v = i <= 0.5 ? lo + (i / 0.5) * (mid - lo) : mid + ((i - 0.5) / 0.5) * (hi - mid);
  return Math.round(v * 1000) / 1000;
}
