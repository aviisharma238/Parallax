import { Cam, circ, clamp, extremes, facing, fillet, fit, lerp, open, poly, prism, proj, ringAt, rings, rrect, seg, type Ring, type Sample, type Vec2 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, mk, pointer, put, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Cassette: an exploded compact audio cassette in five layers — bottom shell,
 * lower slip sheet, dual tape reels with guide rollers and magnetic tape loop,
 * upper slip sheet with pressure pad, and top shell. Pointer x scrubs the gap;
 * pointer y picks a layer. No brand marks or text appear inside the drawing.
 */

const W = 48, D = 31, TB = 3.2, TS_H = 0.8, TR = 4.2, TS = 3.2;
const THICK = [TB, TS_H, TR, TS_H, TS];
const NAMES = ["bottom shell", "lower liner", "tape reels", "upper liner", "top shell"];
const REST = [0.42, 0.54, 0.54, 0.42], MIN = 0.14, PIVOT = 2, GMAX = 24;
const S = 1.42;

export const TOUR: Tour = [[200, 102], [200, 166], [200, 228], null];

/** Cassette housing footprint with the front (+y) trapezoidal head bridge. */
const SHELL_PTS: Vec2[] = [
  [-W, -D], [W, -D], [W, D - 6],
  [36, D - 6], [33, D], [-33, D], [-36, D - 6],
  [-W, D - 6],
];
const SHELL_RAD = [3.5, 3.5, 2, 1.4, 2, 2, 1.4, 2];
const SHELL_OUTER = fillet(SHELL_PTS, SHELL_RAD, 3);
const SHELL_INNER = fillet(
  SHELL_PTS.map(([x, y]): Vec2 => [x - Math.sign(x || 1) * 1.6, y - Math.sign(y || 1) * 1.6]),
  SHELL_RAD.map((r) => Math.max(0.5, r - 0.8)),
  3,
);
const SLIP_PTS = fillet([[-42, -25], [42, -25], [42, 18], [-42, 18]], [2, 2, 2, 2], 2);

const REEL_X = [-20, 20] as const;
const REEL_Y = -4;
const TAPE_LOOP: Vec2[] = [
  [-38, -4], [-35, -16], [-20, -22], [20, -17], [33, -10], [38, 17], [34, 23], [-34, 23], [-39, 17],
];
const TAPE_PATH = fillet(TAPE_LOOP, [10, 8, 8, 7, 7, 5, 3, 3, 5], 4);

const at = (r: Ring, cx: number, cy: number): Ring => r.map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }));
const bases = (g: readonly number[]) => {
  const b = [0];
  for (let j = 0; j < 4; j++) b.push(b[j] + THICK[j] + g[j]);
  const mid = (b[4] + TS) / 2;
  return b.map((z) => z - mid);
};

function inside(pt: Vec2, pg: readonly Vec2[]) {
  let c = false;
  for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) {
    const [xi, yi] = pg[i], [xj, yj] = pg[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let GAP = value, share: number | null = null, origin = PIVOT, lastP: Vec2 | null = null;

  const C = Cam(45, 0.5, S);
  const halfH = (THICK.reduce((a, b) => a + b, 0) + 4 * GMAX) / 2;
  fit(C, [[-W, -D, -halfH], [W, D, -halfH], [-W, D, halfH], [W, -D, halfH]], 200, 166);
  const P = proj(C), front = facing(C);
  const flat = (pts: readonly Vec2[], z: number) => poly(pts.map(([x, y]) => P(x, y, z)));
  const g = mk("g", {}, svg);

  const ext: Sample[] = extremes(P, rrect(-W + 3, -D + 3, W - 3, D - 9, 2, 3)).slice(0, 2);
  const guide = mk("path", { class: "nf dash" }, g);

  // Layer 0: Bottom shell + bridge recesses + hub rings
  const g0 = mk("g", {}, g), botBack = mk("path", { class: "lo" }, g0), botFace = mk("path", { class: "sil" }, g0);
  const botMarks = mk("path", { class: "nf lo" }, g0);
  const hubCuts = REEL_X.map((rx) => at(circ(7.5, 24), rx, REEL_Y));

  // Layer 1: Lower slip sheet
  const g1 = mk("g", {}, g), slip1B = mk("path", { class: "lo" }, g1), slip1F = mk("path", { class: "sil" }, g1);
  const slip1Holes = mk("path", { class: "nf lo" }, g1);

  // Layer 2: Tape loop + dual reels + front guide rollers
  const g2 = mk("g", {}, g);
  const tapeBack = mk("path", { class: "lo" }, g2), tapeFront = mk("path", { class: "nf" }, g2);
  const rollerL = solid(g2), rollerR = solid(g2);
  const [rolLR, rolLI] = rings(-39, 17, -33, 23, 2.8, 0.7);
  const [rolRR, rolRI] = rings(33, 17, 39, 23, 2.8, 0.7);
  const reelL = solid(g2), reelR = solid(g2), reelMarks = mk("path", { class: "nf lo" }, g2);
  const [rLR, rLI] = [at(circ(18, 40), REEL_X[0], REEL_Y), at(circ(16.5, 40), REEL_X[0], REEL_Y)];
  const [rRR, rRI] = [at(circ(13, 36), REEL_X[1], REEL_Y), at(circ(11.5, 36), REEL_X[1], REEL_Y)];
  const hubTeeth = (cx: number, cy: number, z: number) =>
    Array.from({ length: 6 }, (_, k) => {
      const a = (k / 6) * Math.PI * 2;
      return seg(P(cx + 4.5 * Math.cos(a), cy + 4.5 * Math.sin(a), z), P(cx + 7.2 * Math.cos(a), cy + 7.2 * Math.sin(a), z));
    }).join("");

  // Layer 3: Upper slip sheet + pressure pad block
  const g3 = mk("g", {}, g), slip2B = mk("path", { class: "lo" }, g3), slip2F = mk("path", { class: "sil" }, g3);
  const slip2Holes = mk("path", { class: "nf lo" }, g3), pad = solid(g3);
  const [padR, padI] = rings(-5, 22, 5, 26, 0.9, 0.4);

  // Layer 4: Top shell + label well + central window + bridge slots
  const g4 = mk("g", {}, g), topBack = mk("path", { class: "lo" }, g4), topFace = mk("path", { class: "sil" }, g4);
  const topMarks = mk("path", { class: "nf lo" }, g4), topWin = mk("path", { class: "nf" }, g4);
  const labelWell = rrect(-38, -24, 38, 13, 3, 4), centerWin = rrect(-14, -9, 14, 1, 2, 3);
  const bridgePockets = [[-22, 23, -15, 28], [-4, 23, 4, 28], [15, 23, 22, 28]].map(([x0, y0, x1, y1]) => rrect(x0, y0, x1, y1, 1, 2));

  const draw: Array<(z: number) => void> = [
    (z) => {
      botBack.setAttribute("d", flat(SHELL_OUTER, z));
      botFace.setAttribute("d", flat(SHELL_OUTER, z + TB));
      const zt = z + TB;
      botMarks.setAttribute("d", flat(SHELL_INNER, zt) + hubCuts.map((c) => poly(ringAt(P, c, zt))).join("") + bridgePockets.map((r) => poly(ringAt(P, r, zt))).join(""));
    },
    (z) => {
      slip1B.setAttribute("d", flat(SLIP_PTS, z));
      slip1F.setAttribute("d", flat(SLIP_PTS, z + TS_H));
      slip1Holes.setAttribute("d", hubCuts.map((c) => poly(ringAt(P, c, z + TS_H))).join(""));
    },
    (z) => {
      tapeBack.setAttribute("d", flat(TAPE_PATH, z + 0.6));
      tapeFront.setAttribute("d", open(TAPE_PATH.map(([x, y]) => P(x, y, z + 3.2))));
      put(rollerL, prism(P, front, rolLR, rolLI, z + 0.6, z + 3.2));
      put(rollerR, prism(P, front, rolRR, rolRI, z + 0.6, z + 3.2));
      put(reelL, prism(P, front, rLR, rLI, z, z + TR));
      put(reelR, prism(P, front, rRR, rRI, z, z + TR));
      const zt = z + TR;
      reelMarks.setAttribute(
        "d",
        poly(ringAt(P, at(circ(7.5, 24), REEL_X[0], REEL_Y), zt)) +
        poly(ringAt(P, at(circ(7.5, 24), REEL_X[1], REEL_Y), zt)) +
        hubTeeth(REEL_X[0], REEL_Y, zt) + hubTeeth(REEL_X[1], REEL_Y, zt),
      );
    },
    (z) => {
      slip2B.setAttribute("d", flat(SLIP_PTS, z));
      slip2F.setAttribute("d", flat(SLIP_PTS, z + TS_H));
      slip2Holes.setAttribute("d", hubCuts.map((c) => poly(ringAt(P, c, z + TS_H))).join(""));
      put(pad, prism(P, front, padR, padI, z + 0.4, z + 2.6));
    },
    (z) => {
      topBack.setAttribute("d", flat(SHELL_OUTER, z));
      topFace.setAttribute("d", flat(SHELL_OUTER, z + TS));
      const zt = z + TS;
      topMarks.setAttribute("d", flat(SHELL_INNER, zt) + poly(ringAt(P, labelWell, zt)) + bridgePockets.map((r) => poly(ringAt(P, r, zt))).join(""));
      topWin.setAttribute("d", poly(ringAt(P, centerWin, zt)) + hubCuts.map((c) => poly(ringAt(P, c, zt))).join(""));
    },
  ];

  const sils = [botFace, slip1F, reelL.sil, slip2F, topFace];
  const targets = () => [0, 1, 2, 3].map((j) => GAP * (share === null ? REST[j] : share));
  const gs = targets().map((t) => spring(t, { eps: 0.01 }));
  const drawn = Array(5).fill(NaN);

  const B = register(stage, (dt) => {
    const T = targets(), order = [0, 1, 2, 3].sort((a, b) => Math.abs(a + 0.5 - origin) - Math.abs(b + 0.5 - origin));
    let m = false;
    for (const j of order) {
      const d = j + 0.5 - origin, k = d > 0 ? j - 1 : j + 1;
      gs[j].t = Math.abs(d) < 1 ? T[j] : T[j] + gs[k].x - T[k];
      if (stepS(gs[j], dt)) m = true;
    }
    const b = bases(gs.map((s) => s.x));
    let changed = false;
    b.forEach((z, i) => { if (z !== drawn[i]) { drawn[i] = z; draw[i](z); changed = true; } });
    if (changed) guide.setAttribute("d", ext.map((q) => seg(P(q.u, q.v, b[4]), P(q.u, q.v, b[0] + TB))).join(""));
    return m;
  });
  bag.add(B.unregister);

  const layerFoot = [SHELL_OUTER, SLIP_PTS, TAPE_PATH, SLIP_PTS, SHELL_OUTER];
  function pick(p: Vec2): number {
    const b = bases(targets());
    for (let i = 4; i >= 0; i--) if (inside(p, layerFoot[i].map(([x, y]) => P(x, y, b[i] + THICK[i])))) return i;
    let best = 0, bd = Infinity;
    b.forEach((z, i) => { const dy = Math.abs(P(0, 0, z + THICK[i] / 2)[1] - p[1]); if (dy < bd) { bd = dy; best = i; } });
    return best;
  }

  function setAct(a: number) {
    if (a >= 0) origin = a;
    const lit = a >= 0 ? a : PIVOT;
    sils.forEach((s, i) => s.classList.toggle("hi", i === lit));
    reelR.sil.classList.toggle("hi", lit === 2);
    read.textContent = a >= 0 ? NAMES[a] : "rest";
    B.wake();
  }
  setAct(-1);

  bag.add(pointer(stage, {
    move: (p) => { lastP = p; share = lerp(MIN, 1, clamp((p[0] - 60) / 280, 0, 1)); setAct(pick(p)); },
    leave: () => { lastP = null; share = null; setAct(-1); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { GAP = v; if (lastP) setAct(pick(lastP)); B.wake(); },
    destroy: bag.dispose,
  };
};
