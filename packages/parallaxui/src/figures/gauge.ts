import { Cam, circ, clamp, facing, fit, lerp, poly, prism, proj, rad, rings, seg, unproj, type Vec2, type Vec3 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Gauge: a machined circular desk dial with twelve radial tick pips and a
 * balanced pointer needle pivoting on a spring. Sweeping around the dial aims
 * the needle and lights the nearest tick pip. The slider sets the needle's
 * angular sweep range, in degrees.
 */

const R_BASE = 44, R_DIAL = 38, BH = 5, DH = 3.5, TICKS = 12, REST_PCT = 0.27, S = 2.15;

export const TOUR: Tour = [[138, 178], [200, 118], [262, 178], null];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let spanDeg = value, over = false, aimPct = REST_PCT;

  const C = Cam(45, 0.5, S);
  const ext: Vec3[] = [[-R_BASE, -R_BASE, 0], [R_BASE, R_BASE, 0], [-R_BASE, R_BASE, BH + DH + 5], [R_BASE, -R_BASE, BH + DH + 5]];
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const flat = (pts: readonly Vec2[], z: number) => poly(pts.map(([x, y]) => P(x, y, z)));

  const [bR, bI] = rings(-R_BASE, -R_BASE, R_BASE, R_BASE, 10, 1.8);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, BH));

  const bezel = solid(g), dR = circ(R_DIAL, 64), dI = circ(R_DIAL - 2.6, 64);
  put(bezel, prism(P, front, dR, dI, BH, BH + DH));

  const zTop = BH + DH;
  const arcTrack = mk("path", { class: "nf lo" }, g);
  const tickSegs = mk("path", { class: "nf lo" }, g);
  const pips = Array.from({ length: TICKS }, () => flatDot(g, C, 1.5, "dot off"));

  const angFor = (pct: number) => rad(-210 + pct * spanDeg);

  function drawTicks() {
    const start = rad(-210), end = rad(-210 + spanDeg);
    arcTrack.setAttribute("d", poly(Array.from({ length: 29 }, (_, k) => {
      const a = lerp(start, end, k / 28);
      return P(25 * Math.cos(a), 25 * Math.sin(a), zTop + 0.05);
    })).replace(/Z$/, ""));
    let td = "";
    for (let i = 0; i < TICKS; i++) {
      const a = lerp(start, end, i / (TICKS - 1));
      td += seg(P(27 * Math.cos(a), 27 * Math.sin(a), zTop + 0.05), P(31 * Math.cos(a), 31 * Math.sin(a), zTop + 0.05));
      place(pips[i], P(33.5 * Math.cos(a), 33.5 * Math.sin(a), zTop + 0.15));
    }
    tickSegs.setAttribute("d", td);
  }
  drawTicks();

  const needle = mk("path", { class: "sil" }, g);
  const hub = solid(g), [hR, hI] = [circ(5.5, 24), circ(4.4, 24)];
  put(hub, prism(P, front, hR, hI, zTop, zTop + 3.2));
  const capPip = flatDot(g, C, 1.6, "dot");
  place(capPip, P(0, 0, zTop + 3.3));

  const sp = spring(REST_PCT, { k: 110, c: 18, eps: 0.002 });
  let drawn = NaN;

  function drawNeedle(pct: number) {
    if (pct === drawn) return;
    drawn = pct;
    const a = angFor(pct), ca = Math.cos(a), sa = Math.sin(a), nx = -sa * 2.1, ny = ca * 2.1;
    const pts: Vec2[] = [[-ca * 6 + nx, -sa * 6 + ny], [ca * 26 + nx * 0.35, sa * 26 + ny * 0.35], [ca * 26 - nx * 0.35, sa * 26 - ny * 0.35], [-ca * 6 - nx, -sa * 6 - ny]];
    needle.setAttribute("d", flat(pts, zTop + 1.8));
    const nearest = clamp(Math.round(pct * (TICKS - 1)), 0, TICKS - 1);
    pips.forEach((p, i) => { p.classList.toggle("dot", i === nearest); p.classList.toggle("off", i !== nearest); });
  }

  const B = register(stage, (dt) => {
    const m = stepS(sp, dt);
    drawNeedle(sp.x);
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    sp.t = over ? aimPct : REST_PCT;
    needle.classList.toggle("hi", true);
    hub.sil.classList.toggle("hi", over);
    read.textContent = over ? `${Math.round(aimPct * 100)}%` : "rest";
    B.wake();
  }
  drawNeedle(REST_PCT);
  retarget();

  bag.add(pointer(stage, {
    move: (p) => {
      const [ux, uy] = unproj(C, p[0], p[1], zTop);
      if (Math.hypot(ux, uy) > R_BASE + 12) { over = false; retarget(); return; }
      over = true;
      let deg = (Math.atan2(uy, ux) * 180) / Math.PI;
      if (deg > 90) deg -= 360;
      aimPct = clamp((deg + 210) / spanDeg, 0, 1);
      retarget();
    },
    leave: () => { over = false; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { spanDeg = clamp(v, 120, 260); drawTicks(); drawn = NaN; drawNeedle(sp.x); if (over) retarget(); },
    destroy: bag.dispose,
  };
};
