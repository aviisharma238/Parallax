import { Cam, circ, clamp, extremes, facing, fit, hull, lerp, open, poly, prism, proj, ringAt, seg, type Sample, type Vec2 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Lens: an exploded prime camera lens in five layers — bayonet mount with
 * contact pins, rear glass element, six overlapping iris aperture blades,
 * knurled focus barrel, and front element with tulip hood. Pointer x scrubs
 * the gap and stops down the iris; pointer y picks a layer.
 */

const THICK = [4, 2.6, 2.4, 9, 6.5];
const NAMES = ["mount", "rear element", "aperture", "focus barrel", "front hood"];
const REST = [0.42, 0.52, 0.52, 0.42], MIN = 0.14, PIVOT = 2, GMAX = 22, S = 1.54;

export const TOUR: Tour = [[200, 94], [200, 166], [200, 234], null];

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

const CONTACT_ANGLES = [-0.4, -0.2, 0, 0.2, 0.4];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let GAP = value, share: number | null = null, origin = PIVOT, lastP: Vec2 | null = null;
  const C = Cam(45, 0.5, S);
  const halfH = (THICK.reduce((a, b) => a + b, 0) + 4 * GMAX) / 2;
  fit(C, [[-34, -34, -halfH], [34, 34, -halfH], [-34, 34, halfH], [34, -34, halfH]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const bR = circ(29, 48), ext: Sample[] = extremes(P, bR).slice(0, 2);
  const guide = mk("path", { class: "nf dash" }, g);

  const g0 = mk("g", {}, g), bay = solid(g0), mR = circ(26, 48), mI = circ(24, 48), mInner = circ(18, 36);
  const bayMarks = mk("path", { class: "nf lo" }, g0);
  const pins = CONTACT_ANGLES.map(() => flatDot(g0, C, 1.0, "dot off"));

  const g1 = mk("g", {}, g), rear = solid(g1), rR = circ(20, 40), rI = circ(18.5, 40), rearArc = mk("path", { class: "nf lo" }, g1);

  const g2 = mk("g", {}, g), iris = solid(g2), iR = circ(25, 48), iI = circ(23, 48);
  const blades = Array.from({ length: 6 }, () => mk("path", { class: "lo" }, g2));

  const g3 = mk("g", {}, g), barrel = solid(g3), barI = circ(26.5, 48), barHole = circ(21, 36);
  const knurls = mk("path", { class: "nf lo" }, g3);

  const g4 = mk("g", {}, g), hood = solid(g4), hFoot = circ(29, 48), hTop = circ(34, 48), hIn = circ(31.5, 48);
  const frontGlass = mk("path", { class: "nf lo" }, g4), fGlassR = circ(23, 40), frontArc = mk("path", { class: "nf lo" }, g4);

  const draw: Array<(z: number, openAmt: number) => void> = [
    (z) => {
      put(bay, prism(P, front, mR, mI, z, z + THICK[0]));
      const zt = z + THICK[0];
      bayMarks.setAttribute("d", poly(ringAt(P, mInner, zt)));
      CONTACT_ANGLES.forEach((a, k) => place(pins[k], P(21.5 * Math.cos(a + 0.8), 21.5 * Math.sin(a + 0.8), zt)));
    },
    (z) => {
      put(rear, prism(P, front, rR, rI, z, z + THICK[1]));
      rearArc.setAttribute("d", open(Array.from({ length: 13 }, (_, k) => { const a = lerp(0.5, 1.9, k / 12); return P(13 * Math.cos(a), 13 * Math.sin(a), z + THICK[1]); })));
    },
    (z, openAmt) => {
      put(iris, prism(P, front, iR, iI, z, z + THICK[2]));
      const zt = z + THICK[2], rHole = lerp(15, 6.5, openAmt);
      for (let k = 0; k < 6; k++) {
        const a0 = (k / 6) * Math.PI * 2, a1 = a0 + Math.PI / 3, a2 = a0 + 0.72;
        const pts: Vec2[] = [[22.5 * Math.cos(a0), 22.5 * Math.sin(a0)], [22.5 * Math.cos(a1), 22.5 * Math.sin(a1)], [rHole * Math.cos(a2 + 0.35), rHole * Math.sin(a2 + 0.35)], [rHole * Math.cos(a2), rHole * Math.sin(a2)]];
        blades[k].setAttribute("d", poly(pts.map(([x, y]) => P(x, y, zt))));
      }
    },
    (z) => {
      put(barrel, prism(P, front, bR, barI, z, z + THICK[3]));
      const zt = z + THICK[3];
      let d = poly(ringAt(P, barHole, zt));
      for (let k = 0; k < 24; k++) {
        const a = (k / 24) * Math.PI * 2, q = { u: Math.cos(a), v: Math.sin(a), nu: Math.cos(a), nv: Math.sin(a) };
        if (front(q)) d += seg(P(29 * q.u, 29 * q.v, z + 1.5), P(29 * q.u, 29 * q.v, z + THICK[3] - 1.5));
      }
      knurls.setAttribute("d", d);
    },
    (z) => {
      put(hood, { sil: poly(hull(ringAt(P, hFoot, z).concat(ringAt(P, hTop, z + THICK[4])))), crease: open(ringAt(P, hIn, z + THICK[4])) });
      const zt = z + THICK[4] - 1.2;
      frontGlass.setAttribute("d", poly(ringAt(P, fGlassR, zt)));
      frontArc.setAttribute("d", open(Array.from({ length: 13 }, (_, k) => { const a = lerp(0.4, 1.8, k / 12); return P(16 * Math.cos(a), 16 * Math.sin(a), zt); })));
    },
  ];

  const sils = [bay.sil, rear.sil, iris.sil, barrel.sil, hood.sil];
  const targets = () => [0, 1, 2, 3].map((j) => GAP * (share === null ? REST[j] : share));
  const gs = targets().map((t) => spring(t, { eps: 0.01 }));
  const drawn = Array(5).fill(NaN);
  let drawnOpen = NaN;

  const B = register(stage, (dt) => {
    const T = targets(), order = [0, 1, 2, 3].sort((a, b) => Math.abs(a + 0.5 - origin) - Math.abs(b + 0.5 - origin));
    let m = false;
    for (const j of order) {
      const d = j + 0.5 - origin, k = d > 0 ? j - 1 : j + 1;
      gs[j].t = Math.abs(d) < 1 ? T[j] : T[j] + gs[k].x - T[k];
      if (stepS(gs[j], dt)) m = true;
    }
    const b = bases(gs.map((s) => s.x)), openAmt = clamp(gs[1].x / GMAX, 0, 1);
    let changed = openAmt !== drawnOpen;
    drawnOpen = openAmt;
    b.forEach((z, i) => { if (z !== drawn[i] || (i === 2 && changed)) { drawn[i] = z; draw[i](z, openAmt); changed = true; } });
    if (changed) guide.setAttribute("d", ext.map((q) => seg(P(q.u, q.v, b[4]), P(q.u, q.v, b[0] + THICK[0]))).join(""));
    return m;
  });
  bag.add(B.unregister);

  const radii = [26, 20, 25, 29, 34];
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
    pins.forEach((p) => { p.classList.toggle("dot", lit === 0); p.classList.toggle("off", lit !== 0); });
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
