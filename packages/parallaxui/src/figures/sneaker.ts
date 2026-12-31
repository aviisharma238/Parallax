import { Cam, clamp, extremes, facing, fillet, fit, hull, lerp, open, poly, prism, proj, ringAt, rings, rrect, run, seg, type Ring, type Sample, type Vec2 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, mk, pointer, put, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Sneaker: an exploded athletic shoe in five sculpted 3D layers — lugged
 * outsole, wedged midsole with heel air pod, contoured insole, quarter upper
 * with ankle collar and mudguard, and laced tongue. Pointer x scrubs the gap;
 * pointer y picks a layer.
 */

const THICK = [3.2, 7.5, 2.2, 11, 3.2];
const NAMES = ["outsole", "midsole", "insole", "upper", "tongue"];
const REST = [0.42, 0.52, 0.52, 0.42], MIN = 0.14, PIVOT = 1, GMAX = 18, S = 1.48;

export const TOUR: Tour = [[200, 96], [200, 166], [200, 232], null];

const LAST_PTS: Vec2[] = [
  [-42, -13], [-16, -15], [14, -17], [38, -12], [45, 0], [38, 12], [14, 16], [-16, 14], [-42, 12],
];
const LAST_RAD = [12, 10, 10, 12, 10, 12, 10, 10, 12];
const SOLE = fillet(LAST_PTS, LAST_RAD, 3);
const INSOLE = fillet(LAST_PTS.map(([x, y]): Vec2 => [x * 0.9, y * 0.84]), LAST_RAD.map((r) => r * 0.85), 3);
const TONGUE = fillet([[-8, -11], [24, -9], [26, 0], [24, 9], [-8, 11]], [6, 6, 8, 6, 6], 3);

function asRing(pts: readonly Vec2[]): Ring {
  const n = pts.length;
  return pts.map((p, i) => {
    const q = pts[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
    return { u: p[0], v: p[1], nu: dy / l, nv: -dx / l };
  });
}
const SOLE_R = asRing(SOLE), SOLE_IN = asRing(fillet(LAST_PTS.map(([x, y]): Vec2 => [x * 0.95, y * 0.9]), LAST_RAD.map((r) => r * 0.9), 3));
const INS_R = asRing(INSOLE), INS_IN = asRing(fillet(LAST_PTS.map(([x, y]): Vec2 => [x * 0.84, y * 0.76]), LAST_RAD.map((r) => r * 0.8), 3));
const TON_R = asRing(TONGUE), TON_IN = asRing(fillet([[-6, -9], [22, -7.5], [24, 0], [22, 7.5], [-6, 9]], [5, 5, 7, 5, 5], 3));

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
  fit(C, [[-46, -18, -halfH], [46, 18, -halfH], [-46, 18, halfH], [46, -18, halfH]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const ext: Sample[] = extremes(P, rrect(-42, -14, 42, 14, 10, 3)).slice(0, 2);
  const guide = mk("path", { class: "nf dash" }, g);

  const outsole = solid(g), treads = mk("path", { class: "nf lo" }, g);
  const midsole = solid(g), midPod = solid(g), [podR, podI] = rings(-32, -8, -14, 8, 3, 0.8);
  const insole = solid(g), insCrease = mk("path", { class: "nf lo" }, g);
  const upper = solid(g), collar = solid(g), [colR, colI] = rings(-40, -11, -6, 11, 8, 1.2);
  const mudguard = mk("path", { class: "nf lo" }, g);
  const tongue = solid(g), laces = mk("path", { class: "nf lo" }, g);

  const draw: Array<(z: number) => void> = [
    (z) => {
      put(outsole, prism(P, front, SOLE_R, SOLE_IN, z, z + THICK[0]));
      treads.setAttribute("d", [-28, -14, 0, 14, 28].map((x) => seg(P(x, -9, z + THICK[0]), P(x, 9, z + THICK[0]))).join(""));
    },
    (z) => {
      // Wedged midsole: thicker at heel (-x), tapered toward toe (+x)
      const zTop = (x: number) => z + THICK[1] - ((x + 45) / 90) * 3.2;
      const top = SOLE_R.map((q) => P(q.u, q.v, zTop(q.u))), bot = SOLE_R.map((q) => P(q.u, q.v, z));
      put(midsole, {
        sil: poly(hull(top.concat(bot))),
        crease: open(run(SOLE_IN, front).map((q) => P(q.u, q.v, zTop(q.u)))),
      });
      put(midPod, prism(P, front, podR, podI, z + 1.5, z + THICK[1] - 0.5));
    },
    (z) => {
      put(insole, prism(P, front, INS_R, INS_IN, z, z + THICK[2]));
      insCrease.setAttribute("d", seg(P(-28, 0, z + THICK[2]), P(26, 0, z + THICK[2])));
    },
    (z) => {
      put(upper, prism(P, front, SOLE_R, SOLE_IN, z, z + 5.5));
      put(collar, prism(P, front, colR, colI, z + 5.5, z + THICK[3]));
      mudguard.setAttribute("d", poly(ringAt(P, INS_R, z + 5.5)));
    },
    (z) => {
      put(tongue, prism(P, front, TON_R, TON_IN, z, z + THICK[4]));
      const zt = z + THICK[4];
      laces.setAttribute("d", [-2, 5, 12, 19].map((x) => seg(P(x - 2, -7, zt), P(x + 2, 7, zt)) + seg(P(x - 2, 7, zt), P(x + 2, -7, zt))).join(""));
    },
  ];

  const sils = [outsole.sil, midsole.sil, insole.sil, upper.sil, tongue.sil];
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
    if (changed) guide.setAttribute("d", ext.map((q) => seg(P(q.u, q.v, b[3] + 5.5), P(q.u, q.v, b[0] + THICK[0]))).join(""));
    return m;
  });
  bag.add(B.unregister);

  const feet = [SOLE, SOLE, INSOLE, SOLE, TONGUE];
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
    collar.sil.classList.toggle("hi", lit === 3);
    midPod.sil.classList.toggle("hi", lit === 1);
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
