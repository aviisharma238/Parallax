import { Cam, clamp, facing, fit, hull, open, poly, prism, proj, rad, ringAt, rings, rrect, run, seg, unproj, type Ring, type Sample, type Vec2, type Vec3 } from "../core/iso";
import { tdone, tset, tval, tween } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Mailbox: an empty barrel-vaulted desk postbox with a hinged front flap and
 * a pivoting pennant flag. At rest the flap sits slightly ajar with the flag
 * raised; hovering drops the flag and opens the flap wide onto a bare floor.
 */

const W = 44, D = 60, FT = 3, H = 28, WT = 2.6, S = 2.02;
const REST_FLAP = 18, REST_FLAG = 88;

export const TOUR: Tour = [[200, 174], [218, 206], null];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let maxFlap = value, over = false;

  const C = Cam(45, 0.5, S);
  fit(C, [[-W / 2 - 8, -D / 2 - 4, 0], [W / 2 + 12, D / 2 + 34, 0], [-W / 2, -D / 2, H + 18], [W / 2 + 12, D / 2, H + 18]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const sw = Math.sqrt(1 - C.k * C.k), cam: Vec3 = [Math.sin(C.az) * sw, Math.cos(C.az) * sw, C.k];

  const [fR, fI] = rings(-W / 2, -D / 2, W / 2, D / 2, 4, 1.3);
  reflect(svg, g, P, front, fR, 0, 8);
  put(solid(g), prism(P, front, fR, fI, 0, FT));

  const innerFloor = rrect(-W / 2 + WT + 3, -D / 2 + WT + 3, W / 2 - WT - 3, D / 2 - 4, 2, 4);
  mk("path", {
    class: "nf lo",
    d: poly(ringAt(P, innerFloor, FT + 0.05)) + seg(P(-8, -D / 2 + 8, FT + 0.05), P(-8, D / 2 - 6, FT + 0.05)) + seg(P(8, -D / 2 + 8, FT + 0.05), P(8, D / 2 - 6, FT + 0.05)),
  }, g);

  const [bkR, bkI] = rings(-W / 2, -D / 2, W / 2, -D / 2 + WT, 1.2, 0.5);
  put(solid(g), prism(P, front, bkR, bkI, FT, H));
  const [lwR, lwI] = rings(-W / 2, -D / 2 + WT + 0.5, -W / 2 + WT, D / 2 - 1, 1.2, 0.5);
  put(solid(g), prism(P, front, lwR, lwI, FT, H));
  const [rwR, rwI] = rings(W / 2 - WT, -D / 2 + WT + 0.5, W / 2, D / 2 - 1, 1.2, 0.5);
  put(solid(g), prism(P, front, rwR, rwI, FT, H));

  // Smooth barrel vault roof cap (half-cylinder arch profile along x-z)
  const archPts = (y: number): Vec2[] =>
    Array.from({ length: 13 }, (_, k) => {
      const a = (k / 12) * Math.PI;
      return P((W / 2) * Math.cos(a), y, H + 12 * Math.sin(a));
    });
  const roof = solid(g);
  put(roof, {
    sil: poly(hull(archPts(-D / 2).concat(archPts(D / 2)))),
    crease: open(archPts(D / 2).slice(2, 11)),
  });

  // Front hinged flap rotating around y = D/2, z = FT
  const flap = solid(g), flapHandle = mk("path", { class: "nf lo" }, g), flapPip = flatDot(g, C, 1.3, "dot off");
  const [flR, flI]: [Ring, Ring] = rings(-W / 2 + 2.5, -1.2, W / 2 - 2.5, 1.2, 1.1, 0.45);

  // Side flag arm + pennant head on +x flank
  const flag = solid(g), [fgR, fgI] = rings(0, -1.4, 19, 1.4, 1.1, 0.45);
  const pennant = solid(g), [pnR, pnI] = rings(14, -4, 21, 1.4, 1.0, 0.4);

  const twFlap = tween(REST_FLAP), twFlag = tween(REST_FLAG);
  let dFlap = NaN, dFlag = NaN;

  function drawFlap(deg: number) {
    if (deg === dFlap) return;
    dFlap = deg;
    const th = rad(deg), c = Math.cos(th), s = Math.sin(th);
    const at = (lx: number, ly: number, lz: number): Vec2 => P(lx, D / 2 + ly * c + lz * s, FT + (-ly * s + lz * c));
    const vis = (q: Sample) => q.nu * cam[0] + (q.nv * c) * cam[1] + (-q.nv * s) * cam[2] >= -1e-6;
    put(flap, {
      sil: poly(hull(flR.map((q) => at(q.u, q.v, H - FT)).concat(flR.map((q) => at(q.u, q.v, 0))))),
      crease: open(run(flI, vis).map((q) => at(q.u, q.v, H - FT))),
    });
    flapHandle.setAttribute("d", seg(at(-8, 1.3, H - FT - 5), at(8, 1.3, H - FT - 5)));
    place(flapPip, at(0, 1.4, H - FT - 9));
  }

  function drawFlag(deg: number) {
    if (deg === dFlag) return;
    dFlag = deg;
    const th = rad(deg), c = Math.cos(th), s = Math.sin(th);
    const at = (ly: number, lz: number): Vec2 => P(W / 2 + 1.5, 4 - ly * c, 18 + ly * s + lz);
    const drawBar = (el: typeof flag, r: Ring, i: Ring) =>
      put(el, { sil: poly(hull(r.map((q) => at(q.u, q.v + 1.4)).concat(r.map((q) => at(q.u, q.v - 1.4))))), crease: open(i.map((q) => at(q.u, q.v + 1.4))) });
    drawBar(flag, fgR, fgI);
    drawBar(pennant, pnR, pnI);
  }

  const B = register(stage, (_dt, now) => {
    drawFlap(tval(twFlap, now));
    drawFlag(tval(twFlag, now));
    return !tdone(twFlap, now) || !tdone(twFlag, now);
  });
  bag.add(B.unregister);

  function update(now: number) {
    tset(twFlap, over ? maxFlap : REST_FLAP, now, 0);
    tset(twFlag, over ? 0 : REST_FLAG, now, 40);
    flag.sil.classList.toggle("hi", !over);
    pennant.sil.classList.toggle("hi", !over);
    flap.sil.classList.toggle("hi", over);
    flapPip.classList.toggle("dot", over);
    flapPip.classList.toggle("off", !over);
    read.textContent = over ? "empty · 0" : "rest";
    B.wake();
  }

  drawFlap(REST_FLAP);
  drawFlag(REST_FLAG);
  update(-1e9);

  bag.add(pointer(stage, {
    move: (p) => {
      const [ux, uy] = unproj(C, p[0], p[1], FT + 8);
      const hit = Math.abs(ux) <= W / 2 + 14 && Math.abs(uy) <= D / 2 + 14;
      if (hit !== over) { over = hit; update(performance.now()); }
    },
    leave: () => { if (over) { over = false; update(performance.now()); } },
  }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { maxFlap = clamp(v, 45, 110); if (over) update(performance.now()); }, destroy: bag.dispose };
};
