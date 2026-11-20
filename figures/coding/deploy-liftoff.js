/**
 * Deploy, liftoff: the rocket of the source drawing, rebuilt as solids, stands on its
 * fins on a launch pad, its service arm at its side and a pilot flame under it. The
 * pointer's height over the figure is the thrust. Raise it: the flame widens on the pad,
 * then the rocket lifts off in one eased move, the flame stretches out behind it, and a
 * dashed exhaust column draws itself down to the pad. Lower it, or leave, and it settles
 * back. The slider is how high it climbs.
 */
const {
  Cam, clamp, facing, fit, fillet, hull, open, poly, prism, proj, rings, seg, solid, put,
  spring, stepS, disposer, mk, pointer, register,
} = HL;

const R = 14, ZB = 12, CYL = 26, TOP = 64, FIN = 12, NZ = 3.5, PILOT = 14, FL = 32, FR0 = 5, FR = 7.5, TRAIL = 4.5, RMAX = 40;
const WZ = 36, WR = 6.5, MH = 50, ARM = 40;
/** The body's profile, nose to base, [r, z above its base], from the source's curve (y 18 → 56), its tip rounded off. */
const PROFILE = (() => {
  const b = (a, c, d, e, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * c + 3 * (1 - t) * t * t * d + t ** 3 * e;
  const out = [];
  for (let k = 0; k <= 12; k++) { const t = 0.05 + (0.95 * k) / 12; out.push([60 - b(60, 50, 46, 46, t), 82 - b(18, 28, 42, 56, t)]); }
  return out.concat([[R, 0]]);
})();
const rAt = (z) => {
  for (let i = 1; i < PROFILE.length; i++) {
    const [r0, z0] = PROFILE[i - 1], [r1, z1] = PROFILE[i];
    if (z <= z0 && z >= z1) return r0 + ((r1 - r0) * (z0 - z)) / (z0 - z1);
  }
  return R;
};
/** A fin in its own plane, [u out from the axis, z above the body's base]: the source's trapezoid, its tip on the pad. */
const FINP = [[R - 1, 18], [R + FIN, 4], [R + FIN, -ZB], [R - 1, 0]];

/** A thin plate from two outlines of the same points, its near face and its far one: far face, the walls that show, their turns, near face. */
function slab(front, back) {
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

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let reach = value, thr = 0, hover = false;

  const C = Cam(45, 0.5, 2.1);
  fit(C, [[-26, -60, -4], [26, -60, -4], [26, 26, -4], [-26, 26, -4], [0, -48, MH], [0, 0, ZB + TOP + RMAX],
    [-R, R, ZB + TOP + RMAX], [R, -R, ZB + TOP + RMAX]], 200, 166);
  const P = proj(C), front = facing(C);
  /** A ring round the axis at radius r and height z, from angle a0 to a1 (degrees). */
  const ring = (r, z, a0 = 0, a1 = 360, n = 32) => Array.from({ length: n + (a1 - a0 < 360 ? 1 : 0) }, (_, k) => {
    const a = ((a0 + ((a1 - a0) * k) / n) * Math.PI) / 180;
    return P(r * Math.cos(a), r * Math.sin(a), z);
  });

  const g = mk("g", {}, svg);
  // the pad: a thick plate, longer toward the back where the mast stands; the flame trench under the rocket, which the pilot flame dips into
  put(solid(g), prism(P, front, ...rings(-26, -60, 26, 26, 9, 2.2), -4, 0));
  mk("path", { class: "nf lo", d: poly(ring(11, 0)) }, g);
  // the mast, and its service arm reaching to the rocket's side
  put(solid(g), prism(P, front, ...rings(-3.5, -52, 3.5, -45, 1.6, 0.8), 0, MH));
  put(solid(g), prism(P, front, ...rings(-1.5, -45, 1.5, -15, 0.7, 0.5), ARM, ARM + 3));

  // the rocket, back to front: exhaust column, flame, nozzle, body, window, fins
  const trail = mk("path", { class: "nf lo dash" }, g);
  const flame = mk("path", { class: "sil" }, g), core = mk("path", { class: "nf lo" }, g);
  const nozzle = mk("path", { class: "sil" }, g);
  const body = solid(g);
  const win = mk("path", { class: "sil hi" }, g), rim = mk("path", { class: "nf lo" }, g);
  const fins = [330, 120].map((deg) => {
    const a = (deg * Math.PI) / 180, d = [Math.cos(a), Math.sin(a)], n = [-d[1], d[0]], s = n[0] + n[1] > 0 ? 1 : -1;
    const els = ["sil", "fo", "sil nf", "sil"].map((cls) => mk("path", { class: cls }, g));
    return { d, n: [n[0] * s, n[1] * s], els };
  });

  /** A point on the body's skin, a radians round from the near side and z above its base. */
  const skin = (a, z, zb) => { const r = rAt(z), t = Math.PI / 4 + a / r; return P(r * Math.cos(t), r * Math.sin(t), zb + z); };
  const disc = (rw, zb) => Array.from({ length: 24 }, (_, k) => skin(rw * Math.cos((k * Math.PI) / 12), WZ + rw * Math.sin((k * Math.PI) / 12), zb));

  const tune = (sp, ms) => { const w = 5600 / ms; sp.k = w * w; sp.c = 2 * w; return sp; };
  const lift = tune(spring(0, { eps: 0.02 }), 1400), fl = tune(spring(PILOT, { eps: 0.02 }), 520), fr = tune(spring(FR0, { eps: 0.01 }), 520);
  let drawn = "";
  function paint() {
    const key = `${lift.x.toFixed(2)} ${fl.x.toFixed(2)} ${fr.x.toFixed(2)}`;
    if (key === drawn) return;
    drawn = key;
    const zb = ZB + lift.x, zn = zb - NZ, L = Math.min(fl.x, zn + 5.5), tip = zn - L;
    // the flame: a teardrop round the axis, straight down from the nozzle and closing to a point; its core inside
    const tear = (r, l) => hull(Array.from({ length: 9 }, (_, k) => ring(r * Math.cos((k * Math.PI) / 16), zn - (l * k) / 8, 0, 360, 24)).flat());
    flame.setAttribute("d", poly(tear(fr.x, L)));
    core.setAttribute("d", L > 9 ? poly(tear(fr.x * 0.42, L * 0.62)) : "");
    // the exhaust column, dashed from the flame's tip down to the pad, where it meets it in a front arc
    const a = TRAIL * Math.SQRT1_2;
    trail.setAttribute("d", tip > 2.5 ? seg(P(-a, a, tip), P(-a, a, 0)) + seg(P(a, -a, tip), P(a, -a, 0)) + open(ring(TRAIL, 0, -45, 135, 16)) : "");
    nozzle.setAttribute("d", poly(hull(ring(6, zb).concat(ring(7.8, zn)))));
    // the body: the hull of its profile's rings; one crease where the nose meets the barrel
    put(body, { sil: poly(hull(PROFILE.flatMap(([r, z]) => ring(r, zb + z)))), crease: open(ring(R - 0.8, zb + CYL, -45, 135, 16)) });
    win.setAttribute("d", poly(disc(WR, zb)));
    rim.setAttribute("d", poly(disc(WR - 2, zb)));
    fins.forEach(({ d, n, els }) => {
      const face = (h) => fillet(FINP.map(([u, z]) => P(d[0] * u + n[0] * h, d[1] * u + n[1] * h, zb + z)), [0.6, 1.6, 1.2, 0.6], 3);
      slab(face(1), face(-1)).forEach((s, i) => els[i].setAttribute("d", s));
    });
  }

  let shown = "";
  const B = register(stage, (dt) => {
    const moving = stepS(lift, dt) | stepS(fl, dt) | stepS(fr, dt);
    paint();
    const label = !hover ? "rest" : lift.t < 0.5 ? "on the pad" : `liftoff · ${Math.round(lift.x)} m`;
    if (label !== shown) { shown = label; read.textContent = label; }
    return !!moving;
  });
  bag.add(B.unregister);

  /** The pointer's height on screen, which never moves, from the pad (0) to the nose at full climb (1), is the thrust. */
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
}

hairline({
  name: "deploy-liftoff",
  means: "A rocket on its pad: the pointer's height is the thrust, and raised high enough it lifts off on a flame and settles back.",
  rules: [1, 3, 5, 8],
  range: [20, 30, 40],
  tour: [[175, 222], [175, 50], [175, 134], null],
  mount,
});
