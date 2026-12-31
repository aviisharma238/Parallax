import { Cam, circ, clamp, facing, fit, hull, lerp, open, poly, prism, proj, ringAt, rrect, run, type Ring, type Vec2 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Burger: an exploded seven-layer burger — bottom bun with sauce ribbon,
 * patty, two 3D rotated cheese slices, onion rings and pickle chips, ruffled
 * lettuce, tomato slices, and seeded dome top bun. Exploding lifts layers up
 * and fans them along an oblique angle. Pointer x scrubs; pointer y picks.
 */

const THICK = [7, 7.5, 2.2, 2.8, 2.6, 2.6, 13.5];
const NAMES = ["bottom bun", "patty", "cheese", "onion & pickles", "lettuce", "tomato", "top bun"];
const REST = [0.42, 0.48, 0.56, 0.56, 0.56, 0.48], MIN = 0.14, PIVOT = 1, GMAX = 15, S = 1.56;

export const TOUR: Tour = [[200, 90], [200, 166], [200, 236], null];

const bases = (g: readonly number[]) => {
  const b = [0];
  for (let j = 0; j < 6; j++) b.push(b[j] + THICK[j] + g[j]);
  const mid = (b[6] + THICK[6]) / 2;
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

const at = (r: Ring, cx: number, cy: number): Ring => r.map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }));
const rotRing = (r: Ring, deg: number): Ring => {
  const a = (deg * Math.PI) / 180, c = Math.cos(a), s = Math.sin(a);
  return r.map((q) => ({ u: q.u * c - q.v * s, v: q.u * s + q.v * c, nu: q.nu * c - q.nv * s, nv: q.nu * s + q.nv * c }));
};
const wavyRing = (r: number, amp: number, lobes: number, n = 64): Ring =>
  Array.from({ length: n }, (_, k) => {
    const a = (k / n) * Math.PI * 2, rad = r + amp * Math.sin(a * lobes);
    return { u: rad * Math.cos(a), v: rad * Math.sin(a), nu: Math.cos(a), nv: Math.sin(a) };
  });

const SAUCE_PTS: Vec2[] = Array.from({ length: 33 }, (_, k) => {
  const t = k / 32, x = lerp(-24, 24, t), y = 16 * Math.sin(t * Math.PI * 5);
  return [x, clamp(y, -20, 20)];
});
const SEEDS: Vec2[] = [[-13, -11], [-4, -14], [7, -12], [15, -5], [-16, 1], [-6, -3], [5, -1], [14, 7], [-11, 12], [1, 11], [9, 14]];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let GAP = value, share: number | null = null, origin = PIVOT, lastP: Vec2 | null = null;

  const C = Cam(45, 0.5, S);
  const halfH = (THICK.reduce((a, b) => a + b, 0) + 6 * GMAX) / 2;
  fit(C, [[-52, -44, -halfH], [52, 44, -halfH], [-52, 44, halfH], [52, -44, halfH]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  // Angled explosion offset for layer i: sweeps up and gracefully along an oblique diagonal!
  const off = (i: number, z: number): [number, number] => {
    const t = z / (3 * GMAX);
    return [(i - 3) * 2.8 * (0.4 + 0.6 * Math.abs(t)), -(i - 3) * 2.2 * (0.4 + 0.6 * Math.abs(t))];
  };

  const g0 = mk("g", {}, g), botBun = solid(g0), bbR = circ(35, 48), bbI = circ(33, 48), sauce = mk("path", { class: "nf lo" }, g0);
  const g1 = mk("g", {}, g), patty = solid(g1), patR = wavyRing(35, 1.2, 16, 48), patI = circ(32.5, 48), sear = mk("path", { class: "nf lo" }, g1);

  const g2 = mk("g", {}, g), chBase = rrect(-25, -25, 25, 25, 2.5, 4), chIn = rrect(-23.5, -23.5, 23.5, 23.5, 2, 4);
  const ch1 = solid(g2), ch2 = solid(g2), chR1 = rotRing(chBase, 34), chI1 = rotRing(chIn, 34);

  const g3 = mk("g", {}, g), onion1 = solid(g3), onion2 = solid(g3), oR = circ(17, 32), oI = circ(13, 32), oH = circ(8, 24);
  const oMarks = mk("path", { class: "nf lo" }, g3);
  const pickles = [[-19, 13], [4, 21], [21, 9]].map(([x, y]) => ({ el: solid(g3), r: at(circ(9, 24), x, y), i: at(circ(7.4, 24), x, y) }));

  const g4 = mk("g", {}, g), lettuce = solid(g4), letR = wavyRing(38, 3.8, 12, 64), letI = wavyRing(34, 2.5, 12, 64), letVeins = mk("path", { class: "nf lo" }, g4);

  const g5 = mk("g", {}, g), tom1 = solid(g5), tom2 = solid(g5), tMarks = mk("path", { class: "nf lo" }, g5);
  const tR1 = at(circ(20, 32), -11, -7), tI1 = at(circ(18, 32), -11, -7), tR2 = at(circ(20, 32), 11, 7), tI2 = at(circ(18, 32), 11, 7);

  const g6 = mk("g", {}, g), topBun = solid(g6);
  const domeRings = [circ(36, 48), circ(33.5, 48), circ(26, 48), circ(15, 48)];
  const seeds = SEEDS.map(() => flatDot(g6, C, 1.4, "dot off"));

  const draw: Array<(z: number) => void> = [
    (z) => {
      const [ox, oy] = off(0, z);
      put(botBun, prism(P, front, at(bbR, ox, oy), at(bbI, ox, oy), z, z + THICK[0]));
      sauce.setAttribute("d", open(SAUCE_PTS.map(([x, y]) => P(ox + x, oy + y, z + THICK[0] + 0.1))));
    },
    (z) => {
      const [ox, oy] = off(1, z);
      put(patty, prism(P, front, at(patR, ox, oy), at(patI, ox, oy), z, z + THICK[1]));
      const zt = z + THICK[1];
      sear.setAttribute("d", open([[-18, -8], [-6, -12], [10, -7]].map(([x, y]) => P(ox + x, oy + y, zt))) + open([[-12, 9], [4, 13], [19, 6]].map(([x, y]) => P(ox + x, oy + y, zt))));
    },
    (z) => {
      const [ox, oy] = off(2, z);
      put(ch1, prism(P, front, at(chR1, ox, oy), at(chI1, ox, oy), z, z + 1.1));
      put(ch2, prism(P, front, at(chBase, ox, oy), at(chIn, ox, oy), z + 1.1, z + THICK[2]));
    },
    (z) => {
      const [ox, oy] = off(3, z), zt = z + THICK[3];
      put(onion1, prism(P, front, at(oR, ox - 12, oy - 10), at(oI, ox - 12, oy - 10), z, zt));
      put(onion2, prism(P, front, at(oR, ox + 14, oy - 9), at(oI, ox + 14, oy - 9), z, zt));
      oMarks.setAttribute("d", poly(ringAt(P, at(oH, ox - 12, oy - 10), zt)) + poly(ringAt(P, at(oH, ox + 14, oy - 9), zt)));
      for (const pk of pickles) put(pk.el, prism(P, front, at(pk.r, ox, oy), at(pk.i, ox, oy), z + 0.6, zt + 0.4));
    },
    (z) => {
      const [ox, oy] = off(4, z);
      put(lettuce, prism(P, front, at(letR, ox, oy), at(letI, ox, oy), z, z + THICK[4]));
      letVeins.setAttribute("d", poly(ringAt(P, at(letI, ox, oy), z + THICK[4])));
    },
    (z) => {
      const [ox, oy] = off(5, z), zt = z + THICK[5];
      put(tom1, prism(P, front, at(tR1, ox, oy), at(tI1, ox, oy), z, zt));
      put(tom2, prism(P, front, at(tR2, ox, oy), at(tI2, ox, oy), z + 0.5, zt + 0.5));
      tMarks.setAttribute("d", poly(ringAt(P, at(circ(12, 24), ox - 11, oy - 7), zt)) + poly(ringAt(P, at(circ(12, 24), ox + 11, oy + 7), zt + 0.5)));
    },
    (z) => {
      const [ox, oy] = off(6, z), zs = [z, z + 4.5, z + 9.5, z + THICK[6]];
      const pts = domeRings.flatMap((r, k) => ringAt(P, at(r, ox, oy), zs[k]));
      put(topBun, { sil: poly(hull(pts)), crease: open(ringAt(P, run(at(domeRings[1], ox, oy), front), zs[1])) });
      SEEDS.forEach(([sx, sy], k) => place(seeds[k], P(ox + sx, oy + sy, z + THICK[6] - 0.008 * (sx * sx + sy * sy))));
    },
  ];

  const sils = [botBun.sil, patty.sil, ch2.sil, onion1.sil, lettuce.sil, tom2.sil, topBun.sil];
  const targets = () => [0, 1, 2, 3, 4, 5].map((j) => GAP * (share === null ? REST[j] : share));
  const gs = targets().map((t) => spring(t, { eps: 0.01 }));
  const drawn = Array(7).fill(NaN);

  const B = register(stage, (dt) => {
    const T = targets(), order = [0, 1, 2, 3, 4, 5].sort((a, b) => Math.abs(a + 0.5 - origin) - Math.abs(b + 0.5 - origin));
    let m = false;
    for (const j of order) {
      const d = j + 0.5 - origin, k = d > 0 ? j - 1 : j + 1;
      gs[j].t = Math.abs(d) < 1 ? T[j] : T[j] + gs[k].x - T[k];
      if (stepS(gs[j], dt)) m = true;
    }
    const b = bases(gs.map((s) => s.x));
    b.forEach((z, i) => { if (z !== drawn[i]) { drawn[i] = z; draw[i](z); } });
    return m;
  });
  bag.add(B.unregister);

  const foot = circ(36, 24).map((q): Vec2 => [q.u, q.v]);
  const screenHull = (i: number, z0: number, z1: number) => {
    const [ox, oy] = off(i, z0);
    return hull(foot.map(([x, y]) => P(ox + x, oy + y, z1)).concat(foot.map(([x, y]) => P(ox + x, oy + y, z0))));
  };

  function pick(p: Vec2): number {
    const b = bases(targets());
    for (let i = 6; i >= 0; i--) if (inside(p, screenHull(i, b[i], b[i] + THICK[i]))) return i;
    let best = 0, bd = Infinity;
    b.forEach((z, i) => { const [ox, oy] = off(i, z); const dy = Math.abs(P(ox, oy, z + THICK[i] / 2)[1] - p[1]); if (dy < bd) { bd = dy; best = i; } });
    return best;
  }

  function setAct(a: number) {
    if (a >= 0) origin = a;
    const lit = a >= 0 ? a : PIVOT;
    sils.forEach((s, i) => s.classList.toggle("hi", i === lit));
    ch1.sil.classList.toggle("hi", lit === 2);
    onion2.sil.classList.toggle("hi", lit === 3);
    tom1.sil.classList.toggle("hi", lit === 5);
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
