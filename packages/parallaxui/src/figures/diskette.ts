import { Cam, circ, clamp, extremes, facing, fillet, fit, hull, lerp, open, poly, prism, proj, ringAt, rings, rrect, seg, type Sample, type Vec2 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, mk, pointer, put, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Diskette: an exploded 3.5-inch floppy disk in five stacked layers — bottom
 * shell with sliding shutter and write-protect tab, lower dust liner,
 * magnetic disk with center hub, upper dust liner, and top shell. Pointer x
 * scrubs the gap (and slides out shutter/tab); pointer y picks a layer.
 */

const H = 44, CH = 7, TB = 2.6, TL = 1.1, TD = 1.2, TH = 1.2, TS = 2.8;
const THICK = [TB, TL, TD + TH, TL, TS];
const NAMES = ["bottom shell", "lower liner", "magnetic disk", "upper liner", "top shell"];
const REST = [0.42, 0.52, 0.52, 0.42], MIN = 0.14, PIVOT = 2, GMAX = 26, S = 1.28;

export const TOUR: Tour = [[200, 96], [200, 166], [200, 232], null];

const SHELL_PTS: Vec2[] = [
  [-H, -H], [H - CH, -H], [H, -H + CH],
  [H, -28], [H - 2.6, -28], [H - 2.6, -20], [H, -20],
  [H, H], [-H, H], [-H, -18], [-H + 2.4, -18], [-H + 2.4, -26], [-H, -26],
];
const SHELL_RAD = [3.5, 1.8, 1.8, 0.6, 0.6, 0.6, 0.6, 3.5, 3.5, 0.6, 0.6, 0.6, 0.6];
const SHELL_OUTER = fillet(SHELL_PTS, SHELL_RAD, 3);
const SHELL_INNER = fillet(
  SHELL_PTS.map(([x, y]): Vec2 => [x - Math.sign(x || 1) * 1.3, y - Math.sign(y || 1) * 1.3]),
  SHELL_RAD.map((r) => Math.max(0.4, r - 0.8)), 3,
);

const LINER_PTS: Vec2[] = (() => {
  const a0 = Math.PI / 2 + 0.34, a1 = Math.PI * 2 + Math.PI / 2 - 0.34, n = 40, pts: Vec2[] = [];
  for (let i = 0; i <= n; i++) { const a = lerp(a0, a1, i / n); pts.push([34 * Math.cos(a), 34 * Math.sin(a)]); }
  for (let i = n; i >= 0; i--) { const a = lerp(a0, a1, i / n); pts.push([11 * Math.cos(a), 11 * Math.sin(a)]); }
  return pts;
})();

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
  fit(C, [[-H, -H, -halfH], [H + 14, H, -halfH], [-H, H + 48, -halfH], [-H, -H, halfH], [H, H, halfH]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const flat = (pts: readonly Vec2[], z: number) => poly(pts.map(([x, y]) => P(x, y, z)));

  const ext: Sample[] = extremes(P, rrect(-H + 3, -H + 3, H - 3, H - 3, 2, 3)).slice(0, 2);
  const guide = mk("path", { class: "nf dash" }, g);

  const bg = mk("g", {}, g);
  const botBack = mk("path", { class: "lo" }, bg), botFace = mk("path", { class: "sil" }, bg), botMarks = mk("path", { class: "nf lo" }, bg);
  const tabGuide = mk("path", { class: "nf dash" }, bg), tab = solid(bg);
  const shutGuide = mk("path", { class: "nf dash" }, bg), shutter = solid(bg), shutWin = mk("path", { class: "nf" }, bg);
  const wellOuter = circ(36, 48), wellInner = circ(11, 28), lifter = rrect(8, 12, 22, 27, 1.5, 3), botRecess = rrect(-22, 12, 16, 44, 2, 3);

  const mkLiner = () => { const lg = mk("g", {}, g); return { back: mk("path", { class: "lo" }, lg), face: mk("path", { class: "sil" }, lg) }; };
  const lowLiner = mkLiner();

  const dg = mk("g", {}, g), disk = solid(dg), [dRing, dIn] = [circ(35, 56), circ(33.5, 56)], diskGleam = mk("path", { class: "nf lo" }, dg);
  const hub = solid(dg), [hRing, hIn] = [circ(11.5, 32), circ(10.3, 32)], hubMarks = mk("path", { class: "nf lo" }, dg);
  const hubHole = circ(4, 20), hubSlot = rrect(2.5, -6, 5.8, -2.2, 0.8, 2);

  const highLiner = mkLiner();

  const tg = mk("g", {}, g), topBack = mk("path", { class: "lo" }, tg), topFace = mk("path", { class: "sil" }, tg);
  const topMarks = mk("path", { class: "nf lo" }, tg), topWin = mk("path", { class: "nf" }, tg);
  const labelWell = rrect(-30, -39, 30, -5, 3, 4), topTrack = rrect(-22, 11, 16, 44, 2, 3), topCut = rrect(-14, 18, 3, 38, 1.5, 3);

  const arcGleam = (r: number, a0: number, a1: number, z: number) =>
    open(Array.from({ length: 11 }, (_, k) => { const a = lerp(a0, a1, k / 10); return P(r * Math.cos(a), r * Math.sin(a), z); }));

  const draw: Array<(z: number, openAmt: number) => void> = [
    (z, openAmt) => {
      botBack.setAttribute("d", flat(SHELL_OUTER, z));
      botFace.setAttribute("d", flat(SHELL_OUTER, z + TB));
      const zt = z + TB;
      botMarks.setAttribute("d", poly(ringAt(P, wellOuter, zt)) + poly(ringAt(P, wellInner, zt)) + poly(ringAt(P, lifter, zt)) + poly(ringAt(P, botRecess, zt)));
      const slide = 8 + 16 * openAmt, [sr, si] = rings(-20, H + slide, 16, H + slide + 24, 2.2, 0.9);
      put(shutter, prism(P, front, sr, si, z, z + 2.2));
      shutWin.setAttribute("d", poly(ringAt(P, rrect(-13, H + slide + 6, 3, H + slide + 18, 1.2, 3), z + 2.2)));
      shutGuide.setAttribute("d", seg(P(-16, H, z + 1.1), P(-16, H + slide, z + 1.1)) + seg(P(12, H, z + 1.1), P(12, H + slide, z + 1.1)));
      const tabOut = 4 + 7 * openAmt, [tr, ti] = rings(H + tabOut, -27, H + tabOut + 4.5, -21, 0.9, 0.4);
      put(tab, prism(P, front, tr, ti, z + 0.3, z + 2.1));
      tabGuide.setAttribute("d", seg(P(H, -24, z + 1.2), P(H + tabOut, -24, z + 1.2)));
    },
    (z) => { lowLiner.back.setAttribute("d", flat(LINER_PTS, z)); lowLiner.face.setAttribute("d", flat(LINER_PTS, z + TL)); },
    (z) => {
      put(disk, prism(P, front, dRing, dIn, z, z + TD));
      const zt = z + TD;
      diskGleam.setAttribute("d", arcGleam(24, 0.3, 1.1, zt) + arcGleam(28, 3.3, 4.1, zt) + arcGleam(20, 4.8, 5.4, zt));
      put(hub, prism(P, front, hRing, hIn, zt, zt + TH));
      hubMarks.setAttribute("d", poly(ringAt(P, hubHole, zt + TH)) + poly(ringAt(P, hubSlot, zt + TH)));
    },
    (z) => { highLiner.back.setAttribute("d", flat(LINER_PTS, z)); highLiner.face.setAttribute("d", flat(LINER_PTS, z + TL)); },
    (z) => {
      topBack.setAttribute("d", flat(SHELL_OUTER, z));
      topFace.setAttribute("d", flat(SHELL_OUTER, z + TS));
      const zt = z + TS;
      topMarks.setAttribute("d", flat(SHELL_INNER, zt) + poly(ringAt(P, labelWell, zt)) + poly(ringAt(P, topTrack, zt)));
      topWin.setAttribute("d", poly(ringAt(P, topCut, zt)));
    },
  ];

  const sils = [botFace, lowLiner.face, disk.sil, highLiner.face, topFace];
  const targets = () => [0, 1, 2, 3].map((j) => GAP * (share === null ? REST[j] : share));
  const gs = targets().map((t) => spring(t, { eps: 0.01 }));
  const drawn = [NaN, NaN, NaN, NaN, NaN];
  let drawnOpen = NaN;

  const B = register(stage, (dt) => {
    const T = targets(), order = [0, 1, 2, 3].sort((a, b) => Math.abs(a + 0.5 - origin) - Math.abs(b + 0.5 - origin));
    let m = false;
    for (const j of order) {
      const d = j + 0.5 - origin, k = d > 0 ? j - 1 : j + 1;
      gs[j].t = Math.abs(d) < 1 ? T[j] : T[j] + gs[k].x - T[k];
      if (stepS(gs[j], dt)) m = true;
    }
    const b = bases(gs.map((s) => s.x)), openAmt = clamp(gs[0].x / GMAX, 0, 1);
    let changed = openAmt !== drawnOpen;
    drawnOpen = openAmt;
    b.forEach((z, i) => { if (z !== drawn[i] || (i === 0 && changed)) { drawn[i] = z; draw[i](z, openAmt); changed = true; } });
    if (changed) guide.setAttribute("d", ext.map((q) => seg(P(q.u, q.v, b[4]), P(q.u, q.v, b[0] + TB))).join(""));
    return m;
  });
  bag.add(B.unregister);

  const layerPts: Vec2[][] = [SHELL_OUTER, LINER_PTS, dRing.map((q): Vec2 => [q.u, q.v]), LINER_PTS, SHELL_OUTER];
  const screenHull = (pts: readonly Vec2[], z0: number, z1: number) => hull(pts.map(([x, y]) => P(x, y, z1)).concat(pts.map(([x, y]) => P(x, y, z0))));
  function pick(p: Vec2): number {
    const b = bases(targets());
    for (let i = 4; i >= 0; i--) {
      const shape = i === 2 ? screenHull(layerPts[i], b[i], b[i] + THICK[i]) : layerPts[i].map(([x, y]) => P(x, y, b[i] + THICK[i]));
      if (inside(p, shape)) return i;
    }
    let best = 0, bd = Infinity;
    b.forEach((z, i) => { const dy = Math.abs(P(0, 0, z + THICK[i])[1] - p[1]); if (dy < bd) { bd = dy; best = i; } });
    return best;
  }

  function setAct(a: number) {
    if (a >= 0) origin = a;
    const lit = a >= 0 ? a : PIVOT;
    sils.forEach((s, i) => s.classList.toggle("hi", i === lit));
    shutter.sil.classList.toggle("hi", lit === 0);
    hub.sil.classList.toggle("hi", lit === 2);
    read.textContent = a >= 0 ? NAMES[a] : "rest";
    B.wake();
  }
  setAct(-1);

  bag.add(pointer(stage, {
    move: (p) => { lastP = p; share = lerp(MIN, 1, clamp((p[0] - 60) / 280, 0, 1)); setAct(pick(p)); },
    leave: () => { lastP = null; share = null; setAct(-1); },
  }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { GAP = v; if (lastP) setAct(pick(lastP)); B.wake(); }, destroy: bag.dispose };
};
