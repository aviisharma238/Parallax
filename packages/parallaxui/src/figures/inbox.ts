import { Cam, facing, fit, hull, open, poly, prism, proj, rad, ringAt, rings, rrect, run, seg, unproj, type Ring, type Sample, type Vec2, type Vec3 } from "../core/iso";
import { tdone, tset, tval, tween } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";
import { TABLE } from "../intensity";

/**
 * Inbox: two stacked desk letter trays with open front scoops and bare
 * interior floors. The pointer picks a tray by its rest position: hovering the
 * upper tray tilts it open toward the viewer; hovering the lower tray lifts the
 * upper tray clear and pitches it back to uncover the lower floor. At rest the
 * upper tray hovers slightly parted and tilted, with its rim bright. The slider
 * sets how far the upper tray lifts.
 */

const W = 64, D = 48, FT = 2.6, TH = 12, WT = 2.4, G = 1.4, LIP_H = 5.4, LIP_W = 14;
const REST_GAP = 6, REST_Z = TH + REST_GAP, REST_TILT = 5;
const S = 2.25;

export const TOUR: Tour = [[200, 178], [200, 242], null];

type Part = { el: Solid; ring: Ring; inner: Ring; z0: number; z1: number };
type Rot = (x: number, y: number, z: number) => Vec3;

/** Tilts around the screen-horizontal axis so positive degrees open the tray's floor toward the camera. */
function tilter(deg: number): Rot {
  const th = rad(deg), c = Math.cos(th), s = Math.sin(th);
  const kx = -Math.SQRT1_2, ky = Math.SQRT1_2;
  return (x, y, z) => {
    const d = (kx * x + ky * y) * (1 - c);
    return [x * c + ky * z * s + kx * d, y * c - kx * z * s + ky * d, z * c + (kx * y - ky * x) * s];
  };
}

const RIBS: readonly [Vec2, Vec2][] = [
  [[-10, -D / 2 + 9], [-10, D / 2 - 9]],
  [[10, -D / 2 + 9], [10, D / 2 - 9]],
];
const RECESS = rrect(-W / 2 + WT + 2.5, -D / 2 + WT + 2.5, W / 2 - WT - 2.5, D / 2 - WT - 2.5, 2.5, 4);

const FOOT_BOXES: readonly [number, number, number, number][] = [
  [W / 2 - 8, -D / 2 + 4, W / 2 - 3, -D / 2 + 9],
  [-W / 2 + 3, D / 2 - 9, -W / 2 + 8, D / 2 - 4],
  [W / 2 - 8, D / 2 - 9, W / 2 - 3, D / 2 - 4],
];

const WALL_SPECS: readonly [number, number, number, number, number, number, number, number][] = [
  [-W / 2 + WT + G, -D / 2, W / 2 - WT - G, -D / 2 + WT, 1.1, 0.55, FT, TH],
  [-W / 2, -D / 2 + WT + G, -W / 2 + WT, D / 2 - WT - G, 1.1, 0.55, FT, TH],
  [W / 2 - WT, -D / 2 + WT + G, W / 2, D / 2 - WT - G, 1.1, 0.55, FT, TH],
  [-W / 2 + WT + G, D / 2 - WT, -W / 2 + WT + G + LIP_W, D / 2, 1.1, 0.55, FT, LIP_H],
  [W / 2 - WT - G - LIP_W, D / 2 - WT, W / 2 - WT - G, D / 2, 1.1, 0.55, FT, LIP_H],
];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  const MAX = TABLE.inbox[2];
  const C = Cam(45, 0.5, S);
  const ext: Vec3[] = [];
  for (const x of [-W / 2, W / 2]) for (const y of [-D / 2, D / 2]) for (const z of [0, TH + MAX * 1.15 + TH]) ext.push([x, y, z]);
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C);
  const sw = Math.sqrt(1 - C.k * C.k), cam: Vec3 = [Math.sin(C.az) * sw, Math.cos(C.az) * sw, C.k];
  const g = mk("g", {}, svg);

  const [baseRing, baseIn] = rings(-W / 2, -D / 2, W / 2, D / 2, 4.5, 1.4);
  reflect(svg, g, P, front, baseRing, 0, 8);

  function buildTray(withFeet: boolean) {
    const tg = mk("g", {}, g);
    const feet: Part[] = withFeet
      ? FOOT_BOXES.map(([x0, y0, x1, y1]) => {
          const [ring, inner] = rings(x0, y0, x1, y1, 1.2, 0.5);
          return { el: solid(tg), ring, inner, z0: -2.2, z1: 0 };
        })
      : [];
    const parts: Part[] = [{ el: solid(tg), ring: baseRing, inner: baseIn, z0: 0, z1: FT }];
    const floorMarks = mk("path", { class: "nf lo" }, tg);
    const pip = flatDot(tg, C, 1.2, "dot off");
    for (const [x0, y0, x1, y1, r, b, z0, z1] of WALL_SPECS) {
      const [ring, inner] = rings(x0, y0, x1, y1, r, b);
      parts.push({ el: solid(tg), ring, inner, z0, z1 });
    }
    return { feet, parts, floorMarks, pip };
  }

  const low = buildTray(false);
  const high = buildTray(true);

  for (const p of low.parts) put(p.el, prism(P, front, p.ring, p.inner, p.z0, p.z1));
  low.floorMarks.setAttribute(
    "d",
    poly(ringAt(P, RECESS, FT + 0.05)) + RIBS.map(([a, b]) => seg(P(a[0], a[1], FT + 0.05), P(b[0], b[1], FT + 0.05))).join(""),
  );
  place(low.pip, P(0, D / 2 - 7, FT + 0.25));

  const twZ = tween(REST_Z);
  const twTilt = tween(REST_TILT);
  let drawnZ = NaN, drawnTilt = NaN;

  function drawHigh(zOff: number, deg: number) {
    if (zOff === drawnZ && deg === drawnTilt) return;
    drawnZ = zOff;
    drawnTilt = deg;
    const R = tilter(deg);
    const at = (x: number, y: number, z: number): Vec2 => {
      const [rx, ry, rz] = R(x, y, z);
      return P(rx, ry, rz + zOff);
    };
    const vis = (q: Sample) => {
      const n = R(q.nu, q.nv, 0);
      return n[0] * cam[0] + n[1] * cam[1] + n[2] * cam[2] >= -1e-6;
    };
    const drawPart = (p: Part) => {
      put(p.el, {
        sil: poly(hull(p.ring.map((q) => at(q.u, q.v, p.z1)).concat(p.ring.map((q) => at(q.u, q.v, p.z0))))),
        crease: open(run(p.inner, vis).map((q) => at(q.u, q.v, p.z1))),
      });
    };
    for (const f of high.feet) drawPart(f);
    for (const p of high.parts) drawPart(p);
    high.floorMarks.setAttribute(
      "d",
      poly(RECESS.map((q) => at(q.u, q.v, FT + 0.05))) + RIBS.map(([a, b]) => seg(at(a[0], a[1], FT + 0.05), at(b[0], b[1], FT + 0.05))).join(""),
    );
    place(high.pip, at(0, D / 2 - 7, FT + 0.25));
  }

  const B = register(stage, (_dt, now) => {
    drawHigh(tval(twZ, now), tval(twTilt, now));
    return !tdone(twZ, now) || !tdone(twTilt, now);
  });
  bag.add(B.unregister);

  let lift = value, picked = -2;

  function choose(f: number, now: number) {
    if (f === picked) return;
    picked = f;
    const zTarget = f < 0 ? REST_Z : f === 0 ? TH + lift * 0.55 : TH + lift * 1.15;
    const tiltTarget = f < 0 ? REST_TILT : f === 0 ? 13 : -9;
    tset(twZ, zTarget, now, 0);
    tset(twTilt, tiltTarget, now, f === 1 ? 35 : 0);

    const hiHigh = f <= 0;
    const hiLow = f === 1;
    for (const p of high.parts) p.el.sil.classList.toggle("hi", hiHigh);
    high.pip.classList.toggle("dot", hiHigh);
    high.pip.classList.toggle("off", !hiHigh);
    for (const p of low.parts) p.el.sil.classList.toggle("hi", hiLow);
    low.pip.classList.toggle("dot", hiLow);
    low.pip.classList.toggle("off", !hiLow);

    read.textContent = f < 0 ? "rest" : f === 0 ? "tray 1 · 0" : "tray 2 · 0";
    B.wake();
  }

  choose(-1, -1e9);
  drawHigh(REST_Z, REST_TILT);

  function pick(p: Vec2): number {
    const [ux, uy] = unproj(C, p[0], p[1], REST_Z + FT);
    if (Math.abs(ux) <= W / 2 + 6 && Math.abs(uy) <= D / 2 + 6) return 0;
    const [lx, ly] = unproj(C, p[0], p[1], FT);
    if (Math.abs(lx) <= W / 2 + 6 && Math.abs(ly) <= D / 2 + 6) return 1;
    return -1;
  }

  bag.add(pointer(stage, {
    move: (p) => choose(pick(p), performance.now()),
    leave: () => choose(-1, performance.now()),
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => {
      lift = v;
      const f = picked;
      picked = -2;
      choose(f, performance.now());
    },
    destroy: bag.dispose,
  };
};
