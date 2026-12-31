import { Cam, clamp, extremes, facing, fit, hull, lerp, poly, prism, proj, ringAt, rings, rrect, seg, type Sample, type Vec2 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Cartridge: an exploded game cartridge in five layers — back shell with
 * retainer bosses, PCB with edge connector fingers and ROM chips, inner spacer
 * frame, front shell with label recess, and ribbed top grip bar. Pointer x
 * scrubs the gap; pointer y picks a layer.
 */

const W = 38, H = 44, THICK = [4, 2.2, 2.2, 4, 3];
const NAMES = ["back shell", "board", "retainer", "front shell", "grip bar"];
const REST = [0.42, 0.52, 0.52, 0.42], MIN = 0.14, PIVOT = 1, GMAX = 22, S = 1.38;

export const TOUR: Tour = [[200, 96], [200, 166], [200, 232], null];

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

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let GAP = value, share: number | null = null, origin = PIVOT, lastP: Vec2 | null = null;
  const C = Cam(45, 0.5, S);
  const halfH = (THICK.reduce((a, b) => a + b, 0) + 4 * GMAX) / 2;
  fit(C, [[-W, -H, -halfH], [W, H, -halfH], [-W, H, halfH], [W, -H, halfH]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [shR, shI] = rings(-W, -H, W, H, 4, 1.5);
  const ext: Sample[] = extremes(P, shR).slice(0, 2);
  const guide = mk("path", { class: "nf dash" }, g);

  // 0: Back shell + internal cavity
  const g0 = mk("g", {}, g), back = solid(g0), backCav = mk("path", { class: "nf lo" }, g0);
  const cavR = rrect(-W + 4, -H + 4, W - 4, H - 5, 2.5, 4), screwPos: Vec2[] = [[-28, -34], [28, -34], [0, 32]];
  const bosses = screwPos.map(() => flatDot(g0, C, 1.8, "nf lo"));

  // 1: PCB + gold edge fingers + ROM/save chips
  const g1 = mk("g", {}, g), pcb = solid(g1), [pcbR, pcbI] = rings(-32, -8, 32, 41, 2.2, 1.1);
  const fingers = mk("path", { class: "nf lo" }, g1);
  const rom = solid(g1), [romR, romI] = rings(-19, 2, 7, 22, 1.4, 0.6);
  const sram = solid(g1), [srR, srI] = rings(12, 4, 26, 20, 1.2, 0.5);

  // 2: Inner spacer / retainer bridge
  const g2 = mk("g", {}, g), ret = solid(g2), [retR, retI] = rings(-33, -36, 33, -10, 2.5, 1.2);
  const retHole = mk("path", { class: "nf lo" }, g2), retCut = rrect(-22, -30, 22, -16, 1.5, 3);

  // 3: Front shell + label well + grip slots
  const g3 = mk("g", {}, g), frontSh = solid(g3), frontMarks = mk("path", { class: "nf lo" }, g3);
  const labelWell = rrect(-28, -18, 28, 32, 2.5, 4), slotWell = rrect(-30, -39, 30, -24, 1.5, 3);

  // 4: Top grip bar + ridges
  const g4 = mk("g", {}, g), grip = solid(g4), [grR, grI] = rings(-30, -44, 30, -30, 2.4, 1.0);
  const ridges = mk("path", { class: "nf lo" }, g4);

  const draw: Array<(z: number) => void> = [
    (z) => {
      put(back, prism(P, front, shR, shI, z, z + THICK[0]));
      const zt = z + THICK[0];
      backCav.setAttribute("d", poly(ringAt(P, cavR, zt)));
      screwPos.forEach(([sx, sy], k) => place(bosses[k], P(sx, sy, zt)));
    },
    (z) => {
      put(pcb, prism(P, front, pcbR, pcbI, z, z + THICK[1]));
      const zt = z + THICK[1];
      let d = "";
      for (let k = -5; k <= 5; k++) d += seg(P(k * 4.5, 33, zt), P(k * 4.5, 40, zt));
      fingers.setAttribute("d", d);
      put(rom, prism(P, front, romR, romI, zt, zt + 2.4));
      put(sram, prism(P, front, srR, srI, zt, zt + 1.8));
    },
    (z) => {
      put(ret, prism(P, front, retR, retI, z, z + THICK[2]));
      retHole.setAttribute("d", poly(ringAt(P, retCut, z + THICK[2])));
    },
    (z) => {
      put(frontSh, prism(P, front, shR, shI, z, z + THICK[3]));
      const zt = z + THICK[3];
      frontMarks.setAttribute("d", poly(ringAt(P, labelWell, zt)) + poly(ringAt(P, slotWell, zt)));
    },
    (z) => {
      put(grip, prism(P, front, grR, grI, z, z + THICK[4]));
      const zt = z + THICK[4];
      ridges.setAttribute("d", [-40, -37, -34].map((ry) => seg(P(-25, ry, zt), P(25, ry, zt))).join(""));
    },
  ];

  const sils = [back.sil, pcb.sil, ret.sil, frontSh.sil, grip.sil];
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
    if (changed) guide.setAttribute("d", ext.map((q) => seg(P(q.u, q.v, b[3] + THICK[3]), P(q.u, q.v, b[0] + THICK[0]))).join(""));
    return m;
  });
  bag.add(B.unregister);

  const feet = [shR, pcbR, retR, shR, grR].map((r) => r.map((q): Vec2 => [q.u, q.v]));
  const screenHull = (pts: readonly Vec2[], z0: number, z1: number) => hull(pts.map(([x, y]) => P(x, y, z1)).concat(pts.map(([x, y]) => P(x, y, z0))));
  function pick(p: Vec2): number {
    const b = bases(targets());
    for (let i = 4; i >= 0; i--) if (inside(p, screenHull(feet[i], b[i], b[i] + THICK[i]))) return i;
    let best = 0, bd = Infinity;
    b.forEach((z, i) => { const dy = Math.abs(P(0, 0, z + THICK[i] / 2)[1] - p[1]); if (dy < bd) { bd = dy; best = i; } });
    return best;
  }

  function setAct(a: number) {
    if (a >= 0) origin = a;
    const lit = a >= 0 ? a : PIVOT;
    sils.forEach((s, i) => s.classList.toggle("hi", i === lit));
    rom.sil.classList.toggle("hi", lit === 1);
    sram.sil.classList.toggle("hi", lit === 1);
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
