/**
 * Vercel: the mark as an upright slab, an equilateral triangle with a little
 * thickness, hovering over an empty pad whose slot is marked dim. Nothing is
 * deployed yet. The nearer the pointer comes to the slot, the lower the slab
 * settles and the more it levels, on one spring, until it seats. At rest it
 * hovers, leaning a few degrees, with dashed drops to where it would land.
 * The slider is the reach, in viewBox units.
 *
 * The pattern: a field with one part. A spring, a clamped falloff by distance
 * from a fixed anchor (where the seated slab's middle sits), and a rest pose
 * that is already the empty state.
 */
const {
  Cam, clamp, fillet, fit, hull, open, poly, proj, prism, put, rad, ringAt, rings, rrect, run, seg,
  spring, stepS, disposer, facing, mk, pointer, register, solid,
} = PX;

const L = 72, HT = (L * Math.sqrt(3)) / 2, T = 7, H0 = 26, LEAN = 5, CR = 1.4, B = 1.7;
const PL = L / 2 + 22, PN = 28, PB = 6, SM = 3.2, TH = -30, SEAT = 0.45;
const D = [Math.cos(rad(TH)), Math.sin(rad(TH))], N = [-D[1], D[0]];

/** A ring drawn along the slab (u) and across it (v), turned to the slab's heading. */
const turn = (ring) => ring.map((q) => ({
  u: q.u * D[0] + q.v * N[0], v: q.u * D[1] + q.v * N[1],
  nu: q.nu * D[0] + q.nv * N[0], nv: q.nu * D[1] + q.nv * N[1],
}));

/** The mark, in its own plane: a along its base, b up. Its corners keep the smallest round that reads as built. */
const TRI = [[-L / 2, 0], [L / 2, 0], [0, HT]];
const IC = HT / 3, RI = L / (2 * Math.sqrt(3));
const OUT = fillet(TRI, [CR, CR, CR], 4);
const IN = fillet(TRI.map(([a, b]) => [a * (RI - B) / RI, IC + (b - IC) * (RI - B) / RI]), [1, 1, 1], 4);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.9);
  const corner = (u, v, z) => [u * D[0] + v * N[0], u * D[1] + v * N[1], z];
  fit(C, [
    corner(-PL, -PN, -PB), corner(PL, -PN, -PB), corner(-PL, PN, -PB), corner(PL, PN, -PB),
    [0, 0, H0 + HT + 4], corner(L / 2, 0, H0 + 6),
  ], 200, 166);
  const P = proj(C), front = facing(C);
  let R = value, over = null;

  /** A point of the slab's plane (a, b), t across it, hovering at h and leaning by angle (s, c) about its middle. */
  const at = (a, b, t, h, s, c) => {
    const a2 = a * c - (b - IC) * s, b2 = IC + a * s + (b - IC) * c;
    return [a2 * D[0] + t * N[0], a2 * D[1] + t * N[1], h + b2];
  };
  const W = (p) => P(p[0], p[1], p[2]);
  const o0 = P(0, 0, 0), o1 = P(-T * N[0], -T * N[1], 0), o = [o1[0] - o0[0], o1[1] - o0[1]];

  const g = mk("g", {}, svg);
  // The pad, and the slot marked on it: where the slab would stand.
  const [pr, pi] = rings(-PL, -PN, PL, PN, 10, 2.2);
  put(solid(g), prism(P, front, turn(pr), turn(pi), -PB, 0));
  const slot = turn(rrect(-L / 2 - SM, -T / 2 - SM, L / 2 + SM, T / 2 + SM, 2.6, 4));
  mk("path", { d: poly(ringAt(P, slot, 0)), class: "nf lo" }, g);
  // The drops, painted before the slab they hang from.
  const drops = mk("path", { class: "dash" }, g);
  const slab = solid(g);
  slab.sil.classList.add("hi");

  /** The crease: the near face's inset outline, along the edges whose side face shows. */
  function crease(pts) {
    const n = pts.length, cx = pts.reduce((m, p) => m + p[0], 0) / n, cy = pts.reduce((m, p) => m + p[1], 0) / n;
    const ring = pts.map((p, i) => {
      const q = pts[(i + 1) % n], r = pts[(i + n - 1) % n];
      let m = [q[1] - r[1], r[0] - q[0]];
      if ((p[0] - cx) * m[0] + (p[1] - cy) * m[1] < 0) m = [-m[0], -m[1]];
      return { p, k: m[0] * o[0] + m[1] * o[1] > 0.35 * Math.hypot(m[0], m[1]) * Math.hypot(o[0], o[1]) };
    });
    return open(run(ring, (q) => q.k).map((q) => q.p));
  }

  const sp = spring(H0, { eps: 0.02 });
  let drawn = NaN;
  function draw() {
    const h = Math.max(0, sp.x);
    if (h === drawn) return;
    drawn = h;
    const th = rad(LEAN) * (h / H0), s = Math.sin(th), c = Math.cos(th);
    const near = OUT.map(([a, b]) => W(at(a, b, T / 2, h, s, c)));
    const far = OUT.map(([a, b]) => W(at(a, b, -T / 2, h, s, c)));
    put(slab, { sil: poly(hull(near.concat(far))), crease: crease(IN.map(([a, b]) => W(at(a, b, T / 2, h, s, c)))) });
    drops.setAttribute("d", [-L / 2, L / 2].map((a) => {
      const p = at(a, 0, 0, h, s, c);
      return seg(W(p), P(p[0], p[1], 0));
    }).join(""));
  }

  const Bk = register(stage, (dt) => { const m = stepS(sp, dt); draw(); return m; });
  bag.add(Bk.unregister);

  // Where the seated slab's middle sits on screen: fixed, so the slab moving never moves the hit.
  const anchor = P(0, 0, IC);
  function retarget() {
    if (!over) { sp.t = H0; read.textContent = "rest"; }
    else {
      const u = Math.hypot(over[0] - anchor[0], over[1] - anchor[1]) / R;
      sp.t = H0 * clamp((u - SEAT) / (1 - SEAT), 0, 1);
      read.textContent = `gap ${Math.round(sp.t)}`;
    }
    Bk.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { over = p; retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

parallax({
  name: "vercel",
  means: "No deployments yet: the triangle hovers over its empty slot, and the nearer the pointer, the lower it settles, until it seats.",
  rules: [1, 3, 5, 9],
  range: [70, 110, 160],
  tour: [[80, 120], [160, 120], [200, 120], [200, 160], null],
  mount,
});
