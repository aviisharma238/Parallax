import { Cam, clamp, facing, fillet, fit, hull, open, poly, prism, proj, rings, seg, type Vec2 } from "../core/iso";
import { spring, stepS, type Spring } from "../core/motion";
import { disposer, mk, pointer, put, register, solid, type FigureMount, type Tour } from "../core/stage";

const R = 14, ZB = 12, CYL = 26, TOP = 64, FIN = 12, NZ = 3.5, PILOT = 14, FL = 32, FR0 = 5, FR = 7.5, TRAIL = 4.5, RMAX = 40;
const WZ = 36, WR = 6.5, MH = 50, ARM = 40;

export const TOUR: Tour = [[175, 222], [175, 50], [175, 134], null];

const PROFILE: ReadonlyArray<[number, number]> = (() => {
  const b = (a: number, c: number, d: number, e: number, t: number) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * c + 3 * (1 - t) * t * t * d + t ** 3 * e;
  const out: Array<[number, number]> = [];
  for (let k = 0; k <= 12; k++) { const t = 0.05 + (0.95 * k) / 12; out.push([60 - b(60, 50, 46, 46, t), 82 - b(18, 28, 42, 56, t)]); }
  return out.concat([[R, 0]]);
})();

const rAt = (z: number) => {
  for (let i = 1; i < PROFILE.length; i++) {
    const [r0, z0] = PROFILE[i - 1], [r1, z1] = PROFILE[i];
    if (z <= z0 && z >= z1) return r0 + ((r1 - r0) * (z0 - z)) / (z0 - z1);
  }
  return R;
};

const FINP: ReadonlyArray<[number, number]> = [[R - 1, 18], [R + FIN, 4], [R + FIN, -ZB], [R - 1, 0]];

function slab(front: Vec2[], back: Vec2[]) {
  const n = front.length, o = [back[0][0] - front[0][0], back[0][1] - front[0][1]];
  const area = front.reduce((a, p, i) => { const q = front[(i + 1) % n]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
  const vis = front.map((p, i) => { const q = front[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1]; return (area > 0 ? ey * o[0] - ex * o[1] : ex * o[1] - ey * o[0]) > 0; });
  let walls = "", turns = "";
  front.forEach((p, i) => {
    const j = (i + 1) % n;
    if (vis[i]) walls += poly([p, front[j], back[j], back[i]]);
    if (vis[i] !== vis[(i + n - 1) % n]) turns += seg(p, back[i]);
  });
  return [poly(back), walls, turns, poly(front)];
}

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let reach = value, thr = 0, hover = false;

  const C = Cam(45, 0.5, 2.1);
  fit(C, [[-26, -60, -4], [26, -60, -4], [26, 26, -4], [-26, 26, -4], [0, -48, MH], [0, 0, ZB + TOP + RMAX],
    [-R, R, ZB + TOP + RMAX], [R, -R, ZB + TOP + RMAX]], 200, 166);
  const P = proj(C), front = facing(C);

  const ring = (r: number, z: number, a0 = 0, a1 = 360, n = 32): Vec2[] =>
    Array.from({ length: n + (a1 - a0 < 360 ? 1 : 0) }, (_, k) => {
      const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180;
      return P(r * Math.cos(a), r * Math.sin(a), z);
    });

  const g = mk("g", {}, svg);
  put(solid(g), prism(P, front, ...rings(-26, -60, 26, 26, 9, 2.2), -4, 0));
  mk("path", { class: "nf lo", d: poly(ring(11, 0)) }, g);
  put(solid(g), prism(P, front, ...rings(-3.5, -52, 3.5, -45, 1.6, 0.8), 0, MH));
  put(solid(g), prism(P, front, ...rings(-1.5, -45, 1.5, -15, 0.7, 0.5), ARM, ARM + 3));

  const trail = mk("path", { class: "nf lo dash" }, g);
  const flame = mk("path", { class: "sil" }, g), core = mk("path", { class: "nf lo" }, g);
  const nozzle = mk("path", { class: "sil" }, g);
  const body = solid(g);
  const win = mk("path", { class: "sil hi" }, g), rim = mk("path", { class: "nf lo" }, g);
  const fins = [330, 120].map((deg) => {
    const a = (deg * Math.PI) / 180, d: Vec2 = [Math.cos(a), Math.sin(a)], n: Vec2 = [-d[1], d[0]], s = n[0] + n[1] > 0 ? 1 : -1;
    const els = ["sil", "fo", "sil nf", "sil"].map((cls) => mk("path", { class: cls }, g));
    return { d, n: [n[0] * s, n[1] * s] as Vec2, els };
  });

  const skin = (a: number, z: number, zb: number) => { const r = rAt(z), t = Math.PI / 4 + a / r; return P(r * Math.cos(t), r * Math.sin(t), zb + z); };
  const disc = (rw: number, zb: number) => Array.from({ length: 24 }, (_, k) => skin(rw * Math.cos((k * Math.PI) / 12), WZ + rw * Math.sin((k * Math.PI) / 12), zb));

  const tune = (sp: Spring, ms: number) => { const w = 5600 / ms; sp.k = w * w; sp.c = 2 * w; return sp; };
  const lift = tune(spring(0, { eps: 0.02 }), 1400), fl = tune(spring(PILOT, { eps: 0.02 }), 520), fr = tune(spring(FR0, { eps: 0.01 }), 520);
  let drawn = "";
  function paint() {
    const key = `${lift.x.toFixed(2)} ${fl.x.toFixed(2)} ${fr.x.toFixed(2)}`;
    if (key === drawn) return;
    drawn = key;
    const zb = ZB + lift.x, zn = zb - NZ, L = Math.min(fl.x, zn + 5.5), tip = zn - L;
    const tear = (r: number, l: number) => hull(Array.from({ length: 9 }, (_, k) => ring(r * Math.cos((k * Math.PI) / 16), zn - (l * k) / 8, 0, 360, 24)).flat());
    flame.setAttribute("d", poly(tear(fr.x, L)));
    core.setAttribute("d", L > 9 ? poly(tear(fr.x * 0.42, L * 0.62)) : "");
    const a = TRAIL * Math.SQRT1_2;
    trail.setAttribute("d", tip > 2.5 ? seg(P(-a, a, tip), P(-a, a, 0)) + seg(P(a, -a, tip), P(a, -a, 0)) + open(ring(TRAIL, 0, -45, 135, 16)) : "");
    nozzle.setAttribute("d", poly(hull(ring(6, zb).concat(ring(7.8, zn)))));
    put(body, { sil: poly(hull(PROFILE.flatMap(([r, z]) => ring(r, zb + z)))), crease: open(ring(R - 0.8, zb + CYL, -45, 135, 16)) });
    win.setAttribute("d", poly(disc(WR, zb)));
    rim.setAttribute("d", poly(disc(WR - 2, zb)));
    fins.forEach(({ d, n, els }) => {
      const face = (h: number) => fillet(FINP.map(([u, z]) => P(d[0] * u + n[0] * h, d[1] * u + n[1] * h, zb + z)), [0.6, 1.6, 1.2, 0.6], 3);
      slab(face(1), face(-1)).forEach((s, i) => els[i].setAttribute("d", s));
    });
  }

  let shown = "";
  const B = register(stage, (dt) => {
    const moving = [stepS(lift, dt), stepS(fl, dt), stepS(fr, dt)].some(Boolean);
    paint();
    const label = !hover ? "rest" : lift.t < 0.5 ? "on the pad" : `liftoff · ${Math.round(lift.x)} m`;
    if (label !== shown) { shown = label; read.textContent = label; }
    return moving;
  });
  bag.add(B.unregister);
  paint();
  read.textContent = "rest";

  const y0 = P(0, 0, 0)[1], y1 = P(0, 0, ZB + TOP + RMAX)[1];
  function aim() {
    const up = clamp((thr - 0.2) / 0.7, 0, 1), burn = clamp(thr / 0.6, 0, 1);
    lift.t = hover ? reach * up * up * (3 - 2 * up) : 0;
    fl.t = hover ? PILOT + (FL - PILOT) * burn : PILOT;
    fr.t = hover ? FR0 + (FR - FR0) * burn : FR0;
    win.classList.toggle("hi", !hover);
    flame.classList.toggle("hi", hover);
    B.wake();
  }
  bag.add(pointer(stage, {
    move: (p) => { hover = true; thr = clamp((y0 - p[1]) / (y0 - y1), 0, 1); aim(); },
    leave: () => { hover = false; thr = 0; aim(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { reach = v; aim(); },
    destroy: bag.dispose,
  };
};
