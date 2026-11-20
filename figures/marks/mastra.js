/**
 * Mastra: the mark built as a solid. Four spheres stand on a board, joined by
 * necks into the M; the fifth, its foot, stands apart with no neck: no agent
 * connected. The pointer's x draws the lone sphere along the board. Close
 * enough, a neck forms (a tween: two bumps reach out, meet, thicken); pulled
 * back, it thins and tugs the chain, each sphere less the farther along it is;
 * past the slider's stretch it lets go. Leaving lets go too.
 *
 * Every sphere is a circle on screen, so the mark is drawn as one field on the
 * screen: each sphere's distance, necks blended in by a smooth minimum, traced
 * where it crosses zero. The trace is the silhouette, filled, so the board
 * behind it stays hidden.
 */
const {
  Cam, fit, proj, facing, rrect, prism, poly, open, clamp,
  spring, stepS, tween, tset, tval, tdone, mk, solid, put, register, pointer, disposer,
} = HL;

// The mark's centres, measured off it in pixels at K world units a pixel: u along
// the board, z up, stretched back by what the camera's tilt and turn take off.
const TURN = 14, K = 0.4 / Math.cos((TURN * Math.PI) / 180), R = 15.6, PB = 6, G = 1.8;
const TOP = R + (97 * 0.4) / Math.sqrt(0.75);
const M = [[-55.5 * K, TOP], [0, R], [55.5 * K, TOP], [106.5 * K, R]];
const UJ = -106.5 * K, U0 = UJ - 5, UF = UJ - 2, PULL = [1, 0.5, 0.25, 0.1];

// A smooth minimum: where two parts come within k of each other, a fillet joins them.
const smin = (a, b, k) => {
  if (k <= 0) return Math.min(a, b);
  const h = Math.max(k - Math.abs(a - b), 0) / k;
  return Math.min(a, b) - (h * h * k) / 4;
};

// Where f crosses zero on a grid of n × m cells of G from (x0, y0): closed loops of points.
function trace(f, x0, y0, n, m) {
  const v = new Float64Array((n + 1) * (m + 1)), pt = new Map(), nb = new Map();
  for (let j = 0; j <= m; j++) for (let i = 0; i <= n; i++) v[j * (n + 1) + i] = f(x0 + i * G, y0 + j * G);
  const at = (i, j) => v[j * (n + 1) + i];
  const edge = (i, j, h) => {
    const k = 2 * (j * (n + 1) + i) + (h ? 0 : 1);
    if (!pt.has(k)) { const a = at(i, j), b = h ? at(i + 1, j) : at(i, j + 1), t = a / (a - b); pt.set(k, h ? [x0 + (i + t) * G, y0 + j * G] : [x0 + i * G, y0 + (j + t) * G]); }
    return k;
  };
  const link = (a, b) => { for (const [p, q] of [[a, b], [b, a]]) (nb.get(p) || nb.set(p, []).get(p)).push(q); };
  for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) {
    const a = at(i, j) < 0, b = at(i + 1, j) < 0, c = at(i + 1, j + 1) < 0, d = at(i, j + 1) < 0, e = [];
    if (a !== b) e[0] = edge(i, j, 1);
    if (b !== c) e[1] = edge(i + 1, j, 0);
    if (d !== c) e[2] = edge(i, j + 1, 1);
    if (a !== d) e[3] = edge(i, j, 0);
    const k = e.filter((x) => x !== undefined);
    if (k.length === 2) link(k[0], k[1]);
    else if (k.length === 4) {
      if ((f(x0 + (i + 0.5) * G, y0 + (j + 0.5) * G) < 0) === a) { link(e[0], e[1]); link(e[2], e[3]); } else { link(e[3], e[0]); link(e[1], e[2]); }
    }
  }
  const loops = [], seen = new Set();
  for (const s of nb.keys()) {
    if (seen.has(s)) continue;
    const loop = [];
    for (let prev = -1, cur = s; !seen.has(cur);) { seen.add(cur); loop.push(pt.get(cur)); const [p, q] = nb.get(cur), nx = p !== prev ? p : q; prev = cur; cur = nx; }
    loops.push(loop);
  }
  return loops;
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const a = ((TURN - 45) * Math.PI) / 180, ex = Math.cos(a), ey = Math.sin(a);
  const W = (u, v, z) => [u * ex - v * ey, u * ey + v * ex, z];
  const B0 = U0 - 20 - R - 7, B1 = M[3][0] + R + 7, V = R + 9;

  const C = Cam(45, 0.5, 1.72);
  fit(C, [[B0, -V, -PB], [B1, -V, -PB], [B0, V, -PB], [B1, V, -PB], [M[0][0], 0, TOP + R], [M[2][0], 0, TOP + R]].map(([u, v, z]) => W(u, v, z)), 200, 166);
  const P = proj(C), S = (u, z) => P(...W(u, 0, z)), o = P(0, 0, 0);
  let rs = 0;
  for (let i = 0; i < 32; i++) { const q = P(R * Math.cos(i * Math.PI / 16), R * Math.sin(i * Math.PI / 16), 0); rs = Math.max(rs, Math.hypot(q[0] - o[0], q[1] - o[1])); }
  // A neck is a rod between two centres, as thick as the mark's (its waist is 0.47 of a radius).
  const KS = 0.5 * rs, WM = 0.47 * rs, D = new Float64Array(9);
  const rod = (x, y, p, q, t0, t1, w) => {
    const dx = q[0] - p[0], dy = q[1] - p[1], t = clamp(((x - p[0]) * dx + (y - p[1]) * dy) / (dx * dx + dy * dy), t0, t1);
    const a = x - p[0] - t * dx, b = y - p[1] - t * dy;
    return Math.sqrt(a * a + b * b) - w;
  };

  // The board, turned with the mark: its ring's samples and normals rotated into the world.
  const turn = (ring) => ring.map((s) => { const [x, y] = W(s.u, s.v, 0), [nx, ny] = W(s.nu, s.nv, 0); return { ...s, u: x, v: y, nu: nx, nv: ny }; });
  const g = mk("g", {}, svg);
  put(solid(g), prism(P, facing(C), turn(rrect(B0, -V, B1, V, 12, 8)), turn(rrect(B0 + 2, -V + 2, B1 - 2, V - 2, 10, 8)), -PB, 0));
  const out = mk("path", { class: "sil" }, g), cr = mk("path", { class: "lo nf" }, g), hi = mk("path", { class: "sil hi nf" }, g);

  const lone = spring(U0), tug = M.map(() => spring(0)), nw = tween(0);
  let conn = false, over = null, stretch = value, last = "";

  function draw(u, n) {
    const cs = M.map(([mu, z], i) => S(mu - tug[i].x, z)).concat([S(u, R)]);
    // The foot's neck: two rods reach from either end, meet (m), then thicken; stretched, it thins.
    const ub = U0 - stretch, m = clamp(2 * n, 0, 1) / 2;
    const wL = WM * clamp((u - ub) / (UJ - ub), 0.25, 1) * (0.4 + 0.6 * clamp(2 * n - 1, 0, 1));
    // Each part's distance, into one buffer: the five spheres, the M's three necks, the foot's.
    const ds = (x, y) => {
      for (let i = 0; i < 5; i++) { const a = x - cs[i][0], b = y - cs[i][1]; D[i] = Math.sqrt(a * a + b * b) - rs; }
      for (let i = 0; i < 3; i++) D[5 + i] = rod(x, y, cs[i], cs[i + 1], 0, 1, WM);
      D[8] = n > 0.002 ? Math.min(rod(x, y, cs[0], cs[4], 0, m, wL), rod(x, y, cs[0], cs[4], 1 - m, 1, wL)) : 1e3;
      return D;
    };
    const field = (d) => { let v = d[0]; for (let i = 1; i < 9; i++) v = smin(v, d[i], KS); return v; };
    const f = (x, y) => field(ds(x, y));
    const xs = cs.map((c) => c[0]), ys = cs.map((c) => c[1]), x0 = Math.min(...xs) - rs - 4, y0 = Math.min(...ys) - rs - 4;
    const loops = trace(f, x0, y0, Math.ceil((Math.max(...xs) + rs + 4 - x0) / G), Math.ceil((Math.max(...ys) + rs + 4 - y0) / G));
    out.setAttribute("d", loops.map(poly).join(""));
    // The bright run: the lone sphere's outline, and once joined, the neck it grew with it.
    const lit = ([x, y]) => {
      const d = ds(x, y), o = conn ? Math.min(d[4], d[8]) : d[4];
      return Math.min(d[0], d[1], d[2], d[3], d[5], d[6], d[7]) >= o;
    };
    let h = "";
    for (const loop of loops) {
      const on = loop.map(lit), s = on.findIndex((x, i) => x && !on[(i + loop.length - 1) % loop.length]);
      if (on.every(Boolean)) { h += poly(loop); continue; }
      if (s < 0) continue;
      for (let i = 0, run = []; i <= loop.length; i++) {
        const k = (s + i) % loop.length;
        if (i < loop.length && on[k]) run.push(loop[k]); else { if (run.length > 1) h += open(run.concat([loop[k]])); run = []; }
      }
    }
    hi.setAttribute("d", h);
    // A dim crease along each sphere's lower side, broken where a neck leaves it.
    let d = "";
    cs.forEach((c, ci) => {
      let run = [];
      for (let i = 0; i <= 20; i++) {
        const t = ((28 + i * 6.2) * Math.PI) / 180, p = [c[0] + (rs - 2.6) * Math.cos(t), c[1] + (rs - 2.6) * Math.sin(t)], e = ds(...p);
        if (field(e) < e[ci] - 0.3 || Math.min(...e) < e[ci]) { if (run.length > 1) d += open(run); run = []; } else run.push(p);
      }
      if (run.length > 1) d += open(run);
    });
    cr.setAttribute("d", d);
  }

  const B = register(stage, (dt, now) => {
    let moving = stepS(lone, dt);
    for (const t of tug) if (stepS(t, dt)) moving = true;
    const n = tval(nw, now), key = [lone.x, n, ...tug.map((t) => t.x)].map((v) => v.toFixed(3)).join() + conn;
    if (key !== last) { last = key; draw(lone.x, n); }
    return moving || !tdone(nw, now);
  });
  bag.add(B.unregister);
  draw(U0, 0);

  function retarget() {
    if (over === null) { lone.t = U0; conn = false; } else {
      lone.t = clamp(over + UJ - U0 + 2, U0 - stretch - 4, UJ);
      if (!conn && lone.t >= UF) conn = true;
      else if (conn && lone.t < U0 - stretch) conn = false;
    }
    // Joined, the chain leans to its foot, and the more the neck is stretched the more,
    // each sphere less the farther along the chain it is.
    const pull = conn ? clamp(2.2 + (UJ - lone.t) * 0.2, 0, 5) : 0;
    tug.forEach((t, i) => { t.t = pull * PULL[i]; });
    tset(nw, conn ? 1 : 0, performance.now(), 0);
    read.textContent = over === null ? "rest" : `agent · ${conn ? 1 : 0}`;
    B.wake();
  }

  // The pointer's x, read as a place on the board's line at the spheres' height. On the
  // lone sphere or right of it, the sphere is drawn in; left of it, the sphere follows.
  const s0 = S(0, R)[0], s1 = S(1, R)[0];
  bag.add(pointer(stage, {
    move: (p) => { over = (p[0] - s0) / (s1 - s0); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stretch = v; if (over !== null) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "mastra",
  means: "No agents connected: the pointer draws the lone sphere to the M, a neck forms, stretches, and lets go.",
  rules: [3, 4, 5, 8],
  range: [4, 9, 14],
  tour: [[80, 160], [240, 160], null],
  mount,
});
