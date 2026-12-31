import { Cam, circ, clamp, facing, fit, poly, prism, proj, rad, rings, seg, unproj, type Vec2, type Vec3 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Compass: a gimballed compass rose inside a chamfered bezel with cardinal
 * pips and a two-half pointer needle. Sweeping around aims the needle on a
 * spring toward the cursor bearing. The slider sets the spring stiffness.
 */

const R_BASE = 42, R_RING = 34, BH = 5, RH = 3.5, REST_DEG = -45, S = 2.15;

export const TOUR: Tour = [[142, 138], [258, 138], [200, 212], null];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let stiff = value, over = false, aimDeg = REST_DEG;

  const C = Cam(45, 0.5, S);
  const ext: Vec3[] = [[-R_BASE, -R_BASE, 0], [R_BASE, R_BASE, 0], [-R_BASE, R_BASE, BH + RH + 6], [R_BASE, -R_BASE, BH + RH + 6]];
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const flat = (pts: readonly Vec2[], z: number) => poly(pts.map(([x, y]) => P(x, y, z)));

  const [bR, bI] = rings(-R_BASE, -R_BASE, R_BASE, R_BASE, 10, 1.8);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, BH));

  const bezel = solid(g), rR = circ(R_RING, 64), rI = circ(R_RING - 2.4, 64);
  put(bezel, prism(P, front, rR, rI, BH, BH + RH));

  const zTop = BH + RH;
  const rose = mk("path", { class: "nf lo" }, g);
  let rd = poly(rI.map((q) => P(q.u * 0.72, q.v * 0.72, zTop + 0.05)));
  const pips: SVGEllipseElement[] = [];
  for (let k = 0; k < 8; k++) {
    const a = (k / 8) * Math.PI * 2, r0 = k % 2 === 0 ? 22 : 25;
    rd += seg(P(r0 * Math.cos(a), r0 * Math.sin(a), zTop + 0.05), P(29 * Math.cos(a), 29 * Math.sin(a), zTop + 0.05));
    const p = flatDot(g, C, k === 0 ? 1.6 : 1.1, k === 0 ? "dot" : "dot off");
    place(p, P(31 * Math.cos(a), 31 * Math.sin(a), zTop + 0.15));
    pips.push(p);
  }
  rose.setAttribute("d", rd);

  const south = mk("path", { class: "sil" }, g);
  const north = mk("path", { class: "sil hi" }, g);
  const cap = solid(g), [cR, cI] = [circ(4.5, 20), circ(3.5, 20)];
  put(cap, prism(P, front, cR, cI, zTop, zTop + 3));

  const sp = spring(REST_DEG, { k: stiff, c: 12, eps: 0.05 });
  let drawn = NaN;

  function drawNeedle(deg: number) {
    if (deg === drawn) return;
    drawn = deg;
    const a = rad(deg), ca = Math.cos(a), sa = Math.sin(a), nx = -sa * 3.8, ny = ca * 3.8;
    north.setAttribute("d", flat([[0, 0], [nx, ny], [ca * 24, sa * 24], [-nx, -ny]], zTop + 1.6));
    south.setAttribute("d", flat([[0, 0], [-nx, -ny], [-ca * 22, -sa * 22], [nx, ny]], zTop + 1.4));
  }

  const B = register(stage, (dt) => {
    const m = stepS(sp, dt);
    drawNeedle(sp.x);
    return m;
  });
  bag.add(B.unregister);

  function shortest(from: number, to: number) {
    return from + ((((to - from) % 360) + 540) % 360 - 180);
  }

  function retarget() {
    sp.k = stiff;
    sp.t = shortest(sp.x, over ? aimDeg : REST_DEG);
    cap.sil.classList.toggle("hi", over);
    const deg = (((Math.round(aimDeg + 90) % 360) + 360) % 360);
    read.textContent = over ? `${String(deg).padStart(3, "0")}°` : "rest";
    B.wake();
  }
  drawNeedle(REST_DEG);
  retarget();

  bag.add(pointer(stage, {
    move: (p) => {
      const [ux, uy] = unproj(C, p[0], p[1], zTop);
      if (Math.hypot(ux, uy) > R_BASE + 12) { over = false; retarget(); return; }
      over = true;
      aimDeg = (Math.atan2(uy, ux) * 180) / Math.PI;
      retarget();
    },
    leave: () => { over = false; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stiff = clamp(v, 40, 240); if (over) retarget(); },
    destroy: bag.dispose,
  };
};
