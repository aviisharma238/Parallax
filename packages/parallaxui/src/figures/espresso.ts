import { Cam, circ, clamp, extremes, facing, fit, hull, lerp, poly, prism, proj, ringAt, rings, seg, type Ring, type Sample, type Vec2 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Espresso: an exploded portafilter assembly in five layers — dual spout,
 * handled portafilter body, stainless basket, tamped coffee puck, and
 * perforated dispersion screen with group collar. Pointer x scrubs the gap;
 * pointer y picks a layer.
 */

const THICK = [4.5, 9, 8.5, 5, 4.5];
const NAMES = ["spout", "portafilter", "basket", "puck", "group screen"];
const REST = [0.42, 0.52, 0.52, 0.42], MIN = 0.14, PIVOT = 2, GMAX = 20, S = 1.48;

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

const at = (r: Ring, cx: number, cy: number): Ring => r.map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }));
const SCREEN_DOTS: Vec2[] = [[0, 0], ...Array.from({ length: 8 }, (_, k): Vec2 => { const a = (k / 8) * Math.PI * 2; return [11 * Math.cos(a), 11 * Math.sin(a)]; })];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let GAP = value, share: number | null = null, origin = PIVOT, lastP: Vec2 | null = null;
  const C = Cam(45, 0.5, S);
  const halfH = (THICK.reduce((a, b) => a + b, 0) + 4 * GMAX) / 2;
  fit(C, [[-34, -34, -halfH], [74, 34, -halfH], [-34, 34, halfH], [74, -34, halfH]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const cupR = circ(28, 48), cupI = circ(26, 48), ext: Sample[] = extremes(P, cupR).slice(0, 2);
  const guide = mk("path", { class: "nf dash" }, g);

  // 0: Dual spout base
  const g0 = mk("g", {}, g), spMid = solid(g0), [spMR, spMI] = rings(-16, -4, 16, 4, 3, 0.9);
  const spL = solid(g0), spR = solid(g0), spLR = at(circ(4, 18), -13, 0), spLI = at(circ(2.8, 18), -13, 0);
  const spRR = at(circ(4, 18), 13, 0), spRI = at(circ(2.8, 18), 13, 0);

  // 1: Portafilter cup + long handle
  const g1 = mk("g", {}, g), cup = solid(g1), cupInRim = mk("path", { class: "nf lo" }, g1), cupWell = circ(23, 40);
  const collar = solid(g1), [colR, colI] = rings(26, -5, 36, 5, 2, 0.7);
  const handle = solid(g1), [hanR, hanI] = rings(35, -5.5, 72, 5.5, 5.2, 1.4);

  // 2: Stainless basket
  const g2 = mk("g", {}, g), basket = solid(g2), bR = circ(24, 48), bI = circ(22, 48), bWell = mk("path", { class: "nf lo" }, g2);

  // 3: Tamped coffee puck
  const g3 = mk("g", {}, g), puck = solid(g3), pR = circ(21.5, 44), pI = circ(19.5, 44), pRing = mk("path", { class: "nf lo" }, g3);

  // 4: Dispersion screen + group collar
  const g4 = mk("g", {}, g), screen = solid(g4), scR = circ(25, 48), scI = circ(23.5, 48), scRim = mk("path", { class: "nf lo" }, g4);
  const dots = SCREEN_DOTS.map(() => flatDot(g4, C, 1.1, "dot off"));

  const draw: Array<(z: number) => void> = [
    (z) => {
      put(spL, prism(P, front, spLR, spLI, z, z + 2.6));
      put(spR, prism(P, front, spRR, spRI, z, z + 2.6));
      put(spMid, prism(P, front, spMR, spMI, z + 2.2, z + THICK[0]));
    },
    (z) => {
      put(cup, prism(P, front, cupR, cupI, z, z + THICK[1]));
      cupInRim.setAttribute("d", poly(ringAt(P, cupWell, z + THICK[1])));
      put(collar, prism(P, front, colR, colI, z + 2, z + 7));
      put(handle, prism(P, front, hanR, hanI, z + 1.5, z + 7.5));
    },
    (z) => {
      put(basket, prism(P, front, bR, bI, z, z + THICK[2]));
      bWell.setAttribute("d", poly(ringAt(P, circ(18, 36), z + THICK[2])));
    },
    (z) => {
      put(puck, prism(P, front, pR, pI, z, z + THICK[3]));
      pRing.setAttribute("d", poly(ringAt(P, circ(15, 32), z + THICK[3])));
    },
    (z) => {
      put(screen, prism(P, front, scR, scI, z, z + THICK[4]));
      const zt = z + THICK[4];
      scRim.setAttribute("d", poly(ringAt(P, circ(17, 36), zt)));
      SCREEN_DOTS.forEach(([dx, dy], k) => place(dots[k], P(dx, dy, zt)));
    },
  ];

  const sils = [spMid.sil, cup.sil, basket.sil, puck.sil, screen.sil];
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
    if (changed) guide.setAttribute("d", ext.map((q) => seg(P(q.u, q.v, b[4]), P(q.u, q.v, b[0] + THICK[0]))).join(""));
    return m;
  });
  bag.add(B.unregister);

  const radii = [18, 28, 24, 21.5, 25];
  const screenHull = (r: number, z0: number, z1: number) => {
    const pts = circ(r, 24).map((q): Vec2 => [q.u, q.v]);
    return hull(pts.map(([x, y]) => P(x, y, z1)).concat(pts.map(([x, y]) => P(x, y, z0))));
  };
  function pick(p: Vec2): number {
    const b = bases(targets());
    for (let i = 4; i >= 0; i--) if (inside(p, screenHull(radii[i], b[i], b[i] + THICK[i]))) return i;
    let best = 0, bd = Infinity;
    b.forEach((z, i) => { const dy = Math.abs(P(0, 0, z + THICK[i] / 2)[1] - p[1]); if (dy < bd) { bd = dy; best = i; } });
    return best;
  }

  function setAct(a: number) {
    if (a >= 0) origin = a;
    const lit = a >= 0 ? a : PIVOT;
    sils.forEach((s, i) => s.classList.toggle("hi", i === lit));
    handle.sil.classList.toggle("hi", lit === 1);
    collar.sil.classList.toggle("hi", lit === 1);
    dots.forEach((d) => { d.classList.toggle("dot", lit === 4); d.classList.toggle("off", lit !== 4); });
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
