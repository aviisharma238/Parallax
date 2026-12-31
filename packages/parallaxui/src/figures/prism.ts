import { Cam, clamp, facing, fillet, fit, prism, proj, rad, rings, seg, unproj, type Ring, type Vec2 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Prism: a 3D chamfered optical triangle on a rotary plinth splitting an
 * incoming collimated beam into three refracted output channels. Tilting
 * the prism sweeps the active output beam across the three receivers.
 */

const W = 104, D = 70, BH = 5, PH = 13, S = 1.9;
const BANDS = [-20, 0, 20] as const;

export const TOUR: Tour = [[142, 138], [200, 166], [258, 194], null];

const TRI_BASE: Vec2[] = fillet([[-18, -16], [20, 0], [-18, 16]], [3, 3, 3], 4);
const TRI_IN_PTS: Vec2[] = fillet([[-15.5, -13], [16, 0], [-15.5, 13]], [2.2, 2.2, 2.2], 4);

function asRing(pts: readonly Vec2[]): Ring {
  const n = pts.length;
  return pts.map((p, i) => {
    const q = pts[(i + 1) % n], dx = q[0] - p[0], dy = q[1] - p[1], l = Math.hypot(dx, dy) || 1;
    return { u: p[0], v: p[1], nu: dy / l, nv: -dx / l };
  });
}
const rotRing = (pts: readonly Vec2[], deg: number): Ring => {
  const a = rad(deg), c = Math.cos(a), s = Math.sin(a);
  return asRing(pts.map(([x, y]) => [x * c - y * s, x * s + y * c]));
};

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let spread = value, over = false, aimDeg = 0;

  const C = Cam(45, 0.5, S);
  fit(C, [[-W / 2, -D / 2, 0], [W / 2, D / 2, 0], [-W / 2, D / 2, BH + PH + 8], [W / 2, -D / 2, BH + PH + 8]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [bR, bI] = rings(-W / 2, -D / 2, W / 2, D / 2, 6, 1.5);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, BH));

  const [srcR, srcI] = rings(-44, -6, -34, 6, 2, 0.6);
  put(solid(g), prism(P, front, srcR, srcI, BH, BH + 9));
  const [barR, barI] = rings(-34, -2.5, -28, 2.5, 1, 0.4);
  put(solid(g), prism(P, front, barR, barI, BH + 2.5, BH + 7));

  const inBeam = mk("path", { class: "nf hi" }, g);
  const outBeams = BANDS.map(() => mk("path", { class: "nf dash" }, g));

  const receivers = BANDS.map((y) => {
    const [r, i] = rings(34, y - 6, 44, y + 6, 2, 0.6);
    const el = solid(g);
    put(el, prism(P, front, r, i, BH, BH + 9));
    const pip = flatDot(g, C, 1.3, "dot off");
    place(pip, P(39, y, BH + 9.2));
    return { y, el, pip };
  });

  const optBlock = solid(g);
  optBlock.sil.classList.add("hi");
  const sp = spring(0, { k: 120, c: 16, eps: 0.05 });
  let drawn = NaN;

  function drawPrism(deg: number) {
    if (deg === drawn) return;
    drawn = deg;
    put(optBlock, prism(P, front, rotRing(TRI_BASE, deg), rotRing(TRI_IN_PTS, deg), BH + 1, BH + PH));
    const zBeam = BH + 5;
    inBeam.setAttribute("d", seg(P(-28, 0, zBeam), P(-13, 0, zBeam)));
    const active = clamp(Math.round(((deg + 24) / 48) * 2), 0, 2);
    outBeams.forEach((b, i) => {
      const yOut = BANDS[i] + deg * (spread / 22) * 0.45;
      b.setAttribute("d", seg(P(12, 0, zBeam), P(34, clamp(yOut, -25, 25), zBeam)));
      const hit = i === active;
      b.classList.toggle("hi", hit);
      b.classList.toggle("dash", !hit);
      receivers[i].el.sil.classList.toggle("hi", hit);
      receivers[i].pip.classList.toggle("dot", hit);
      receivers[i].pip.classList.toggle("off", !hit);
    });
  }

  const B = register(stage, (dt) => {
    const m = stepS(sp, dt);
    drawPrism(sp.x);
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    sp.t = over ? aimDeg : 0;
    const active = clamp(Math.round(((sp.t + 24) / 48) * 2), 0, 2);
    read.textContent = over ? `channel 0${active + 1}` : "rest";
    B.wake();
  }
  drawPrism(0);
  retarget();

  bag.add(pointer(stage, {
    move: (p) => {
      const [ux, uy] = unproj(C, p[0], p[1], BH + 4);
      if (Math.abs(ux) > W / 2 + 10 || Math.abs(uy) > D / 2 + 10) { over = false; retarget(); return; }
      over = true;
      aimDeg = clamp((uy / (D / 2)) * 24, -24, 24);
      retarget();
    },
    leave: () => { over = false; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { spread = clamp(v, 10, 36); drawn = NaN; drawPrism(sp.x); if (over) retarget(); }, destroy: bag.dispose };
};
