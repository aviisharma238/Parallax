import { Cam, clamp, facing, fit, hull, open, poly, prism, proj, rad, rings, run, seg, type Ring, type Sample, type Vec2, type Vec3 } from "../core/iso";
import { tdone, tset, tval, tween } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";

/**
 * Bookcase: a three-shelf open cabinet built back-to-front with bare shelves
 * and L-shaped angled metal bookends. Pointer height picks a shelf; its
 * bookends rock outward to confirm the shelf is empty. The slider sets rock angle.
 */

const W = 68, D = 26, WT = 3, SH = 2.6, PITCH = 24, N = 3, BH = 4, H = BH + N * PITCH + SH, S = 1.95;
const REST_IDX = 1, REST_ROCK = 10;

export const TOUR: Tour = [[200, 122], [200, 166], [200, 212], null];

type Pair = { zBase: number; left: Solid; leftFoot: Solid; right: Solid; rightFoot: Solid; tw: ReturnType<typeof tween>; drawn: number };

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let maxRock = value, picked = -2;

  const C = Cam(45, 0.5, S);
  fit(C, [[-W / 2, -D / 2, 0], [W / 2, D / 2, 0], [-W / 2, D / 2, H + 4], [W / 2, -D / 2, H + 4]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const sw = Math.sqrt(1 - C.k * C.k), cam: Vec3 = [Math.sin(C.az) * sw, Math.cos(C.az) * sw, C.k];

  const [bR, bI] = rings(-W / 2, -D / 2, W / 2, D / 2, 3, 1.1);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, BH));

  // Back wall + left cheek
  const [bkR, bkI] = rings(-W / 2, -D / 2, W / 2, -D / 2 + WT, 1.2, 0.5);
  put(solid(g), prism(P, front, bkR, bkI, BH, H));
  const [lcR, lcI] = rings(-W / 2, -D / 2 + WT + 0.4, -W / 2 + WT, D / 2, 1.2, 0.5);
  put(solid(g), prism(P, front, lcR, lcI, BH, H));

  const [shR, shI] = rings(-W / 2 + WT + 0.4, -D / 2 + WT + 0.4, W / 2 - WT - 0.4, D / 2, 1.2, 0.5);
  const [beR, beI]: [Ring, Ring] = rings(-1.3, -7.5, 1.3, 7.5, 0.8, 0.35);
  const [ftR, ftI]: [Ring, Ring] = rings(-4, -7.5, 4, 7.5, 0.8, 0.35);

  const shelves: Solid[] = [];
  const pips: SVGEllipseElement[] = [];
  const pairs: Pair[] = [];

  for (let i = 0; i < N; i++) {
    const z = BH + i * PITCH;
    const sh = solid(g);
    put(sh, prism(P, front, shR, shI, z, z + SH));
    shelves.push(sh);
    mk("path", { class: "nf lo", d: seg(P(-W / 2 + 8, 0, z + SH + 0.05), P(W / 2 - 8, 0, z + SH + 0.05)) }, g);
    const pip = flatDot(g, C, 1.1, "dot off");
    place(pip, P(0, D / 2 - 3, z + SH + 0.25));
    pips.push(pip);
    pairs.push({ zBase: z + SH, left: solid(g), leftFoot: solid(g), right: solid(g), rightFoot: solid(g), tw: tween(0), drawn: NaN });
  }

  // Right cheek & top cornice cap drawn AFTER shelves & bookends so bookends sit honestly inside!
  const [rcR, rcI] = rings(W / 2 - WT, -D / 2 + WT + 0.4, W / 2, D / 2, 1.2, 0.5);
  put(solid(g), prism(P, front, rcR, rcI, BH, H));
  const [topR, topI] = rings(-W / 2, -D / 2, W / 2, D / 2, 2.5, 1);
  put(solid(g), prism(P, front, topR, topI, H - SH, H));

  function drawPair(pr: Pair, deg: number) {
    if (deg === pr.drawn) return;
    pr.drawn = deg;
    const th = rad(deg), gap = 8 + deg * 0.38;
    for (const [side, el, ft] of [[-1, pr.left, pr.leftFoot], [1, pr.right, pr.rightFoot]] as const) {
      const a = side * th, ca = Math.cos(a), sa = Math.sin(a), cx = side * gap;
      const at = (lx: number, ly: number, lz: number): Vec2 => P(cx + lx * ca + lz * sa, ly, pr.zBase + (-lx * sa + lz * ca));
      const vis = (q: Sample) => (q.nu * ca) * cam[0] + q.nv * cam[1] + (-q.nu * sa) * cam[2] >= -1e-6;
      put(ft, prism(P, front, ftR.map((q) => ({ ...q, u: q.u + cx - side * 2.5 })), ftI.map((q) => ({ ...q, u: q.u + cx - side * 2.5 })), pr.zBase, pr.zBase + 1.4));
      put(el, {
        sil: poly(hull(beR.map((q) => at(q.u, q.v, 14)).concat(beR.map((q) => at(q.u, q.v, 0))))),
        crease: open(run(beI, vis).map((q) => at(q.u, q.v, 14))),
      });
    }
  }

  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const pr of pairs) { drawPair(pr, tval(pr.tw, now)); if (!tdone(pr.tw, now)) m = true; }
    return m;
  });
  bag.add(B.unregister);

  function choose(f: number, now: number) {
    if (f === picked) return;
    picked = f;
    const a = f < 0 ? REST_IDX : f;
    pairs.forEach((pr, i) => {
      tset(pr.tw, i === a ? (f < 0 ? REST_ROCK : maxRock) : 2, now, Math.abs(i - a) * 35);
      const active = i === a;
      pr.left.sil.classList.toggle("hi", active);
      pr.right.sil.classList.toggle("hi", active);
      shelves[i].sil.classList.toggle("hi", active);
      pips[i].classList.toggle("dot", active);
      pips[i].classList.toggle("off", !active);
    });
    read.textContent = f < 0 ? "rest" : `shelf 0${N - f} · 0`;
    B.wake();
  }

  pairs.forEach((pr, i) => { const d0 = i === REST_IDX ? REST_ROCK : 2; pr.tw = tween(d0); drawPair(pr, d0); });
  choose(-1, -1e9);

  const mids = pairs.map((pr) => P(0, 0, pr.zBase + 10)[1]);
  function pick(p: Vec2): number {
    if (p[0] < 105 || p[0] > 295) return -1;
    let best = -1, bd = 34;
    mids.forEach((my, i) => { const d = Math.abs(p[1] - my); if (d < bd) { bd = d; best = i; } });
    return best;
  }

  bag.add(pointer(stage, { move: (p) => choose(pick(p), performance.now()), leave: () => choose(-1, performance.now()) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { maxRock = clamp(v, 6, 30); const f = picked; picked = -2; choose(f, performance.now()); }, destroy: bag.dispose };
};
