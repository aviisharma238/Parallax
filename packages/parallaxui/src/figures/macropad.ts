import { Cam, circ, clamp, extremes, facing, fit, hull, lerp, poly, prism, proj, ringAt, rings, rrect, seg, type Ring, type Sample, type Vec2 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Macropad: an exploded single-key hardware module — machined bottom
 * enclosure with standoffs, LiPo battery cell, mid switch plate with tactile
 * keyswitch and bottom screws, controller PCB with USB port and header pads,
 * and top cover plate with hex screws. Pointer x scrubs the gap; pointer y
 * picks a layer. No silkscreen text appears inside the drawing.
 */

const W = 29, L = 44, R = 10, TE = 12, TBAT = 5.5, TP = 2, TPCB = 1.6, TLID = 2.4;
const THICK = [TE, TBAT, TP + 8, TPCB + 3, TLID + 7];
const NAMES = ["enclosure", "battery", "switch plate", "board", "top plate"];
const REST = [0.42, 0.54, 0.54, 0.42], MIN = 0.14, PIVOT = 2, GMAX = 20;
const S = 1.48;

export const TOUR: Tour = [[200, 92], [200, 164], [200, 232], null];

const at = (r: Ring, cx: number, cy: number): Ring => r.map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }));
const bases = (g: readonly number[]) => {
  const b = [0];
  for (let j = 0; j < 4; j++) b.push(b[j] + THICK[j] + g[j]);
  const mid = (b[4] + THICK[4]) / 2;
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

const PIN_POS: Vec2[] = Array.from({ length: 7 }, (_, k) => [-17, -28 + k * 4.2]);
const TOP_SCREWS: Vec2[] = [[-21, -35], [21, -35]];
const BOT_SCREWS: Vec2[] = [[-21, 35], [21, 35]];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let GAP = value, share: number | null = null, origin = PIVOT, lastP: Vec2 | null = null;

  const C = Cam(45, 0.5, S);
  const halfH = (THICK.reduce((a, b) => a + b, 0) + 4 * GMAX) / 2 + 5;
  fit(C, [[-W, -L - 4, -halfH], [W, L, -halfH], [-W, L, halfH], [W, -L - 4, halfH]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const [outer, oIn] = rings(-W, -L, W, L, R, 1.5);
  const ext: Sample[] = extremes(P, outer).slice(0, 2);
  const guide = mk("path", { class: "nf dash" }, g);

  // Layer 0: Bottom enclosure + interior wall + corner standoff boss
  const g0 = mk("g", {}, g), caseEl = solid(g0), wallMarks = mk("path", { class: "nf lo" }, g0);
  const cavOuter = rrect(-W + 4, -L + 4, W - 4, L - 4, R - 3, 6), cavWell = rrect(-W + 7, 10, W - 7, L - 7, 4, 4);
  const standoff = solid(g0), [stR, stI] = [at(circ(3.6, 20), -20, -33), at(circ(2.6, 20), -20, -33)];

  // Layer 1: LiPo battery pack
  const g1 = mk("g", {}, g), bat = solid(g1), [batR, batI] = rings(-20, -34, 20, -6, 3, 1.1);
  const batTerm = solid(g1), [btR, btI] = rings(-7, -6, 7, -2, 1, 0.5);

  // Layer 2: Bottom mounting screws + mid switch plate + square tactile keyswitch
  const g2 = mk("g", {}, g);
  const botScrews = BOT_SCREWS.map(([sx, sy]) => ({
    shank: solid(g2), head: solid(g2),
    sr: at(circ(1.3, 14), sx, sy), si: at(circ(0.9, 14), sx, sy),
    hr: at(circ(2.7, 18), sx, sy), hi: at(circ(1.8, 18), sx, sy),
  }));
  const plate = solid(g2), [plR, plI] = rings(-24, -39, 24, 39, 7, 1.2);
  const plateCut = mk("path", { class: "nf lo" }, g2), winCut = rrect(-15, -31, 15, -1, 2.5, 3);
  const swBase = solid(g2), [swR, swI] = rings(-13, 6, 13, 32, 2.4, 0.9);
  const swCap = solid(g2), [capR, capI] = rings(-4.5, 14.5, 4.5, 23.5, 1.2, 0.5);
  const swPin = flatDot(g2, C, 1.2, "nf lo");

  // Layer 3: Controller PCB + USB port + MCU chip + pin header pads
  const g3 = mk("g", {}, g), pcb = solid(g3), [pcbR, pcbI] = rings(-21, -36, 21, 1, 3.5, 1.1);
  const usb = solid(g3), [usbR, usbI] = rings(-8, -40, 8, -31, 1.5, 0.6);
  const mcu = solid(g3), [mcuR, mcuI] = rings(-7, -24, 11, -8, 1.2, 0.5);
  const pins = PIN_POS.map(() => flatDot(g3, C, 1.1, "nf lo"));

  // Layer 4: Top cover plate + top cap screws
  const g4 = mk("g", {}, g), lid = solid(g4), lidHoles = mk("path", { class: "nf lo" }, g4);
  const holeRings = TOP_SCREWS.map(([sx, sy]) => at(circ(2, 16), sx, sy));
  const topScrews = TOP_SCREWS.map(([sx, sy]) => ({
    shank: solid(g4), head: solid(g4),
    sr: at(circ(1.3, 14), sx, sy), si: at(circ(0.9, 14), sx, sy),
    hr: at(circ(2.7, 18), sx, sy), hi: at(circ(1.8, 18), sx, sy),
  }));

  const draw: Array<(z: number) => void> = [
    (z) => {
      put(caseEl, prism(P, front, outer, oIn, z, z + TE));
      const zt = z + TE;
      wallMarks.setAttribute("d", poly(ringAt(P, cavOuter, zt)) + poly(ringAt(P, cavWell, zt)));
      put(standoff, prism(P, front, stR, stI, zt, zt + 3));
    },
    (z) => {
      put(bat, prism(P, front, batR, batI, z, z + TBAT));
      put(batTerm, prism(P, front, btR, btI, z + 1.2, z + 3.4));
    },
    (z) => {
      const zp = z + 5;
      for (const sc of botScrews) {
        put(sc.head, prism(P, front, sc.hr, sc.hi, z - 4, z - 1.5));
        put(sc.shank, prism(P, front, sc.sr, sc.si, z - 1.5, z + 3));
      }
      put(plate, prism(P, front, plR, plI, zp, zp + TP));
      plateCut.setAttribute("d", poly(ringAt(P, winCut, zp + TP)));
      put(swBase, prism(P, front, swR, swI, zp + TP, zp + TP + 4));
      put(swCap, prism(P, front, capR, capI, zp + TP + 4, zp + TP + 7.5));
      place(swPin, P(0, 19, zp + TP + 7.5));
    },
    (z) => {
      put(pcb, prism(P, front, pcbR, pcbI, z, z + TPCB));
      const zt = z + TPCB;
      put(usb, prism(P, front, usbR, usbI, zt, zt + 2.8));
      put(mcu, prism(P, front, mcuR, mcuI, zt, zt + 1.8));
      PIN_POS.forEach(([px, py], k) => place(pins[k], P(px, py, zt)));
    },
    (z) => {
      put(lid, prism(P, front, outer, oIn, z, z + TLID));
      lidHoles.setAttribute("d", holeRings.map((hr) => poly(ringAt(P, hr, z + TLID))).join(""));
      const zs = z + TLID + 4;
      for (const sc of topScrews) {
        put(sc.shank, prism(P, front, sc.sr, sc.si, zs, zs + 4.5));
        put(sc.head, prism(P, front, sc.hr, sc.hi, zs + 4.5, zs + 7));
      }
    },
  ];

  const sils = [caseEl.sil, bat.sil, plate.sil, pcb.sil, lid.sil];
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
    if (changed) guide.setAttribute("d", ext.map((q) => seg(P(q.u, q.v, b[4]), P(q.u, q.v, b[0] + TE))).join(""));
    return m;
  });
  bag.add(B.unregister);

  const layerFoot = [
    outer.map((q): Vec2 => [q.u, q.v]),
    batR.map((q): Vec2 => [q.u, q.v]),
    plR.map((q): Vec2 => [q.u, q.v]),
    pcbR.map((q): Vec2 => [q.u, q.v]),
    outer.map((q): Vec2 => [q.u, q.v]),
  ];
  const screenHull = (pts: readonly Vec2[], z0: number, z1: number) => hull(pts.map(([x, y]) => P(x, y, z1)).concat(pts.map(([x, y]) => P(x, y, z0))));

  function pick(p: Vec2): number {
    const b = bases(targets());
    for (let i = 4; i >= 0; i--) if (inside(p, screenHull(layerFoot[i], b[i], b[i] + THICK[i]))) return i;
    let best = 0, bd = Infinity;
    b.forEach((z, i) => { const dy = Math.abs(P(0, 0, z + THICK[i] / 2)[1] - p[1]); if (dy < bd) { bd = dy; best = i; } });
    return best;
  }

  function setAct(a: number) {
    if (a >= 0) origin = a;
    const lit = a >= 0 ? a : PIVOT;
    sils.forEach((s, i) => s.classList.toggle("hi", i === lit));
    swBase.sil.classList.toggle("hi", lit === 2);
    swCap.sil.classList.toggle("hi", lit === 2);
    usb.sil.classList.toggle("hi", lit === 3);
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
