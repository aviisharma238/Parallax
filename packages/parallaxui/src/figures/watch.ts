import { Cam, circ, clamp, extremes, facing, fillet, fit, hull, lerp, open, poly, prism, proj, ringAt, rings, seg, type Ring, type Sample, type Vec2 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Watch: an exploded mechanical wristwatch in six layers — articulated
 * bracelet lugs and exhibition caseback, oscillating rotor, gear train bridge,
 * baton-indexed dial, handset, and knurled bezel with guarded crown.
 */

const THICK = [4, 2, 3, 2, 1.8, 5];
const NAMES = ["caseback", "rotor", "movement", "dial", "hands", "bezel"];
const REST = [0.42, 0.48, 0.54, 0.54, 0.46], MIN = 0.14, PIVOT = 2, GMAX = 18, S = 1.46;

export const TOUR: Tour = [[200, 92], [200, 166], [200, 232], null];

const bases = (g: readonly number[]) => {
  const b = [0];
  for (let j = 0; j < 5; j++) b.push(b[j] + THICK[j] + g[j]);
  const mid = (b[5] + THICK[5]) / 2;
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
const ROTOR_PTS: Vec2[] = (() => {
  const pts: Vec2[] = [];
  for (let k = 0; k <= 24; k++) { const a = lerp(-0.3, Math.PI + 0.3, k / 24); pts.push([22 * Math.cos(a), 22 * Math.sin(a)]); }
  pts.push([-4, 0], [0, -3], [4, 0]);
  return fillet(pts, [...Array(25).fill(0.5), 1.5, 2, 1.5], 2);
})();

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let GAP = value, share: number | null = null, origin = PIVOT, lastP: Vec2 | null = null;
  const C = Cam(45, 0.5, S);
  const halfH = (THICK.reduce((a, b) => a + b, 0) + 5 * GMAX) / 2;
  fit(C, [[-34, -56, -halfH], [38, 56, -halfH], [-34, 56, halfH], [38, -56, halfH]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const flat = (pts: readonly Vec2[], z: number) => poly(pts.map(([x, y]) => P(x, y, z)));

  const caseR = circ(30, 48), caseIn = circ(28, 48), ext: Sample[] = extremes(P, caseR).slice(0, 2);
  const guide = mk("path", { class: "nf dash" }, g);

  // 0: Articulated strap links + lugs + exhibition caseback
  const g0 = mk("g", {}, g);
  const strapLinks = [-54, -44, 34, 44].map((y0) => {
    const [r, i] = rings(-12, y0, 12, y0 + 9, 2, 0.6);
    return { el: solid(g0), r, i };
  });
  const lugs = [[-16, -36, -11, -27], [11, -36, 16, -27], [-16, 27, -11, 36], [11, 27, 16, 36]].map(([x0, y0, x1, y1]) => {
    const [r, i] = rings(x0, y0, x1, y1, 1.5, 0.5);
    return { el: solid(g0), r, i };
  });
  const backCase = solid(g0), backWin = mk("path", { class: "nf lo" }, g0), winRing = circ(19, 36);

  // 1: Rotor
  const g1 = mk("g", {}, g), rotB = mk("path", { class: "lo" }, g1), rotF = mk("path", { class: "sil" }, g1);
  const rotArc = mk("path", { class: "nf lo" }, g1), rotPivot = flatDot(g1, C, 2.2, "dot off");

  // 2: Movement bridge
  const g2 = mk("g", {}, g), mov = solid(g2), movR = circ(26, 40), movI = circ(24.5, 40);
  const gears = mk("path", { class: "nf lo" }, g2);
  const gearA = at(circ(8.5, 24), -7, -6), gearB = at(circ(6.5, 20), 9, 4), bal = at(circ(7, 24), -5, 11);

  // 3: Dial + 12 baton indices
  const g3 = mk("g", {}, g), dial = solid(g3), dR = circ(27, 48), dI = circ(25.5, 48), ticks = mk("path", { class: "nf lo" }, g3);
  const subRing = at(circ(6, 20), 0, 10);

  // 4: Hands + pinion
  const g4 = mk("g", {}, g), hMin = mk("path", { class: "sil" }, g4), hHr = mk("path", { class: "sil" }, g4);
  const hSec = mk("path", { class: "nf lo" }, g4), pinion = flatDot(g4, C, 1.8, "dot off");
  const handPoly = (len: number, w: number, deg: number): Vec2[] => {
    const a = (deg * Math.PI) / 180, ca = Math.cos(a), sa = Math.sin(a), nx = -sa * w, ny = ca * w;
    return [[-ca * 3 + nx, -sa * 3 + ny], [ca * len + nx * 0.4, sa * len + ny * 0.4], [ca * len - nx * 0.4, sa * len - ny * 0.4], [-ca * 3 - nx, -sa * 3 - ny]];
  };

  // 5: Knurled bezel + crystal + crown
  const g5 = mk("g", {}, g), bezel = solid(g5), bezIn = circ(23.5, 48), crystal = mk("path", { class: "nf lo" }, g5);
  const crown = solid(g5), [crR, crI] = rings(29, -3.5, 35.5, 3.5, 1.6, 0.5);

  const draw: Array<(z: number) => void> = [
    (z) => {
      for (const s of strapLinks) put(s.el, prism(P, front, s.r, s.i, z + 0.5, z + THICK[0] - 0.5));
      for (const l of lugs) put(l.el, prism(P, front, l.r, l.i, z, z + THICK[0]));
      put(backCase, prism(P, front, caseR, caseIn, z, z + THICK[0]));
      backWin.setAttribute("d", poly(ringAt(P, winRing, z + THICK[0])));
    },
    (z) => {
      rotB.setAttribute("d", flat(ROTOR_PTS, z));
      rotF.setAttribute("d", flat(ROTOR_PTS, z + THICK[1]));
      rotArc.setAttribute("d", open(Array.from({ length: 17 }, (_, k) => { const a = lerp(0.1, Math.PI - 0.1, k / 16); return P(17 * Math.cos(a), 17 * Math.sin(a), z + THICK[1]); })));
      place(rotPivot, P(0, 0, z + THICK[1]));
    },
    (z) => {
      put(mov, prism(P, front, movR, movI, z, z + THICK[2]));
      const zt = z + THICK[2];
      gears.setAttribute("d", poly(ringAt(P, gearA, zt)) + poly(ringAt(P, gearB, zt)) + poly(ringAt(P, bal, zt)));
    },
    (z) => {
      put(dial, prism(P, front, dR, dI, z, z + THICK[3]));
      const zt = z + THICK[3];
      const tks = Array.from({ length: 12 }, (_, k) => {
        const a = (k / 12) * Math.PI * 2;
        return seg(P(20.5 * Math.cos(a), 20.5 * Math.sin(a), zt), P(24 * Math.cos(a), 24 * Math.sin(a), zt));
      }).join("");
      ticks.setAttribute("d", tks + poly(ringAt(P, subRing, zt)));
    },
    (z) => {
      const zt = z + 0.8;
      hHr.setAttribute("d", flat(handPoly(14, 1.3, -125), zt));
      hMin.setAttribute("d", flat(handPoly(21, 1.0, 35), zt + 0.5));
      hSec.setAttribute("d", seg(P(-5 * Math.cos(2.1), -5 * Math.sin(2.1), zt + 0.8), P(22 * Math.cos(2.1), 22 * Math.sin(2.1), zt + 0.8)));
      place(pinion, P(0, 0, zt + 0.9));
    },
    (z) => {
      put(crown, prism(P, front, crR, crI, z + 0.5, z + 4));
      put(bezel, prism(P, front, caseR, bezIn, z, z + THICK[5]));
      crystal.setAttribute("d", poly(ringAt(P, bezIn, z + THICK[5])));
    },
  ];

  const sils = [backCase.sil, rotF, mov.sil, dial.sil, hMin, bezel.sil];
  const targets = () => [0, 1, 2, 3, 4].map((j) => GAP * (share === null ? REST[j] : share));
  const gs = targets().map((t) => spring(t, { eps: 0.01 }));
  const drawn = Array(6).fill(NaN);

  const B = register(stage, (dt) => {
    const T = targets(), order = [0, 1, 2, 3, 4].sort((a, b) => Math.abs(a + 0.5 - origin) - Math.abs(b + 0.5 - origin));
    let m = false;
    for (const j of order) {
      const d = j + 0.5 - origin, k = d > 0 ? j - 1 : j + 1;
      gs[j].t = Math.abs(d) < 1 ? T[j] : T[j] + gs[k].x - T[k];
      if (stepS(gs[j], dt)) m = true;
    }
    const b = bases(gs.map((s) => s.x));
    let changed = false;
    b.forEach((z, i) => { if (z !== drawn[i]) { drawn[i] = z; draw[i](z); changed = true; } });
    if (changed) guide.setAttribute("d", ext.map((q) => seg(P(q.u, q.v, b[5]), P(q.u, q.v, b[0] + THICK[0]))).join(""));
    return m;
  });
  bag.add(B.unregister);

  const foot = caseR.map((q): Vec2 => [q.u, q.v]);
  const screenHull = (z0: number, z1: number) => hull(foot.map(([x, y]) => P(x, y, z1)).concat(foot.map(([x, y]) => P(x, y, z0))));
  function pick(p: Vec2): number {
    const b = bases(targets());
    for (let i = 5; i >= 0; i--) if (inside(p, screenHull(b[i], b[i] + THICK[i]))) return i;
    let best = 0, bd = Infinity;
    b.forEach((z, i) => { const dy = Math.abs(P(0, 0, z + THICK[i] / 2)[1] - p[1]); if (dy < bd) { bd = dy; best = i; } });
    return best;
  }

  function setAct(a: number) {
    if (a >= 0) origin = a;
    const lit = a >= 0 ? a : PIVOT;
    sils.forEach((s, i) => s.classList.toggle("hi", i === lit));
    for (const s of strapLinks) s.el.sil.classList.toggle("hi", lit === 0);
    hHr.classList.toggle("hi", lit === 4);
    crown.sil.classList.toggle("hi", lit === 5);
    rotPivot.classList.toggle("dot", lit === 1); rotPivot.classList.toggle("off", lit !== 1);
    pinion.classList.toggle("dot", lit === 4); pinion.classList.toggle("off", lit !== 4);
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
