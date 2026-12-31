import { Cam, facing, fit, open, poly, prism, proj, rings, rrect, seg, type Ring, type Vec2 } from "../core/iso";
import { tdone, tset, tval, tween } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";
import { TABLE } from "../intensity";
import { wallSlab } from "../slab";

/**
 * Filing: an upright two-drawer filing cabinet on four corner feet, each
 * front with a recessed label frame and arched wire pull. At rest the bottom
 * drawer stands wide open on its telescopic rail, showing a bare interior.
 * Pointer height picks a drawer. The slider sets how far it opens.
 */

const N = 2, W = 46, D = 50, Z0 = 6, M = 3, PITCH = 28, G = 1.8, FT = 2.4, T = 1.3, IN = 3.2, S = 2.05;
const ZB = Z0 + M, H = ZB + N * PITCH + M, REST = 0.78;

export const TOUR: Tour = [[200, 134], [200, 198], null];

type Drawer = { z0: number; z1: number; parts: SVGPathElement[]; rail: SVGPathElement; front: Solid; frame: SVGPathElement; pull: SVGPathElement; drawn: number };

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  const MAX = TABLE.filing[2];
  const C = Cam(45, 0.5, S);
  const out = D + MAX + FT;
  fit(C, [[0, 0, 0], [W, 0, H], [0, out, ZB], [W, out, H]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  // Corner feet under carcass
  const [footHull] = rings(2, 2, W - 2, D - 2, 2, 1);
  reflect(svg, g, P, front, footHull, 0, 7);
  for (const [fx, fy] of [[3, 3], [W - 9, 3], [3, D - 9], [W - 9, D - 9]]) {
    const [fr, fi] = rings(fx, fy, fx + 6, fy + 6, 1.2, 0.45);
    put(solid(g), prism(P, front, fr, fi, 0, Z0));
  }

  const [cr, ci] = rings(0, 0, W, D, 3, 1.4);
  put(solid(g), prism(P, front, cr, ci, Z0, H));
  const lockPip = flatDot(g, C, 1.2, "dot off");
  place(lockPip, P(W - 6, D + 0.2, H - 3));

  const x0 = M + IN, x1 = W - M - IN;
  const onFace = (r: Ring, y: number) => poly(r.map((q): Vec2 => P(q.u, y, q.v)));
  mk("path", { class: "nf lo", d: Array.from({ length: N }, (_, k) => {
    const z = ZB + k * PITCH + G / 2;
    return onFace(rrect(x0 - 0.6, z + 2, x1 + 0.6, z + PITCH - G - 2.5, 0.8, 2), D);
  }).join("") }, g);

  const drawers: Drawer[] = Array.from({ length: N }, (_, k) => {
    const z0 = ZB + k * PITCH + G / 2, z1 = z0 + PITCH - G, dg = mk("g", {}, g);
    const parts = [0, 1, 2].map(() => mk("path", { class: "lo" }, dg));
    parts.push(mk("path", { class: "nf sil" }, dg));
    return {
      z0, z1, parts,
      rail: mk("path", { class: "nf lo" }, dg),
      front: solid(dg),
      frame: mk("path", { class: "nf lo" }, dg),
      pull: mk("path", { class: "nf sil" }, dg),
      drawn: NaN,
    };
  });

  const box = (a: number, b: number, y0: number, y1: number, z0: number, z1: number, r: number) =>
    y1 - y0 < 0.05 ? "" : prism(P, front, rrect(a, y0, b, y1, r, 3), null, z0, z1).sil;

  function draw(d: Drawer, o: number) {
    if (o === d.drawn) return;
    d.drawn = o;
    const zb = d.z0 + 2.2, zt = d.z1 - 3.6, yb = D + o, yf = yb + FT;
    const [floor, left, right, outline] = d.parts;
    floor.setAttribute("d", box(x0, x1, D, yb, zb, zb + T, 0.6));
    left.setAttribute("d", box(x0, x0 + T, D, yb, zb + T, zt, 0.5));
    right.setAttribute("d", box(x1 - T, x1, D, yb, zb + T, zt, 0.5));
    outline.setAttribute("d", box(x0, x1, D, yb, zb, zt, 0.8));
    d.rail.setAttribute("d", o > 1 ? seg(P(x1 + 0.3, D, (zb + zt) / 2), P(x1 + 0.3, yb - 1, (zb + zt) / 2)) : "");
    put(d.front, wallSlab(P, rrect(M, d.z0, W - M, d.z1, 1.6, 4), rrect(M + 1, d.z0 + 1, W - M - 1, d.z1 - 1, 1, 4), yb, yf));
    const zm = (d.z0 + d.z1) / 2, xm = W / 2;
    d.frame.setAttribute("d", onFace(rrect(xm - 6, zm + 3, xm + 6, zm + 8, 0.8, 2), yf + 0.1));
    d.pull.setAttribute("d", open([P(xm - 7, yf + 0.1, zm - 1), P(xm - 7, yf + 3.2, zm - 1), P(xm + 7, yf + 3.2, zm - 1), P(xm + 7, yf + 0.1, zm - 1)]));
  }

  const tw = drawers.map(() => tween(0));
  const B = register(stage, (_dt, now) => {
    let m = false;
    drawers.forEach((d, k) => { draw(d, tval(tw[k], now)); if (!tdone(tw[k], now)) m = true; });
    return m;
  });
  bag.add(B.unregister);

  let pull = value, picked = -2;
  function choose(f: number, now: number) {
    if (f === picked) return;
    picked = f;
    const a = f < 0 ? 0 : f;
    tw.forEach((t, k) => tset(t, k === a ? (f < 0 ? pull * REST : pull) : 0, now, 0));
    drawers.forEach((d, k) => {
      d.front.sil.classList.toggle("hi", k === a);
      d.pull.classList.toggle("hi", k === a);
    });
    read.textContent = f < 0 ? "rest" : `drawer ${N - f} · 0`;
    B.wake();
  }
  tw[0] = tween(pull * REST);
  choose(-1, -1e9);
  drawers.forEach((d, k) => draw(d, tval(tw[k], 0)));

  const c = Math.cos(C.az), s = Math.sin(C.az), zf = Math.sqrt(1 - C.k * C.k);
  const onFront = (p: Vec2, yf: number): Vec2 => { const x = (p[0] - C.ox) / (C.S * c) + (yf * s) / c; return [x, ((x * s + yf * c) * C.k - (p[1] - C.oy) / C.S) / zf]; };
  function pick(p: Vec2) {
    for (let k = N - 1; k >= 0; k--) {
      const [x, z] = onFront(p, D + FT + (k === 0 ? pull * REST : 0)), d = drawers[k];
      if (x >= M && x <= W - M && z >= d.z0 && z <= d.z1) return k;
    }
    const z = onFront(p, D + FT)[1];
    return drawers.reduce((best, d, k) => (Math.abs(z - (d.z0 + d.z1) / 2) < Math.abs(z - (drawers[best].z0 + drawers[best].z1) / 2) ? k : best), 0);
  }

  bag.add(pointer(stage, { move: (p) => choose(pick(p), performance.now()), leave: () => choose(-1, performance.now()) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { pull = v; const f = picked; picked = -2; choose(f, performance.now()); }, destroy: bag.dispose };
};
