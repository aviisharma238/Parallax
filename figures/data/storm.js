/**
 * Storm: a district of 25 rounded towers on a plinth, with one cloud hanging
 * over it and rain falling from it onto the roofs. The pointer steers the
 * cloud: it is read on the plane of the cloud's base, which never moves, and
 * the cloud follows it on two springs, clamped over the district. Each drop is
 * a dashed line from the cloud down to the roof or street under it, put in the
 * paint order just after the tower behind it, so nearer towers still cover it.
 * The drops under the cloud's middle reach the roofs; those at its rim give
 * out half way down, so the rain narrows to the block under the storm. The
 * tower under the storm takes the bright stroke; at rest the cloud is parked
 * off to one side of downtown. The slider is the cloud's radius: the reach of
 * the rain.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, rrect, unproj, spring, stepS, seg, poly,
  mk, pointer, put, register, disposer, solid,
} = PX;

const N = 5, CELL = 14, FOOT = 10, EXT = N * CELL, PB = 5, ZC = 46, RMAX = 24;
const IN = (CELL - FOOT) / 2, LO = CELL * 0.8, HI = EXT - CELL * 0.8;
const REST = [1.3 * CELL, 3.4 * CELL];
/**
 * The cloud is a cumulus: domes on one flat underside, the tallest at the back.
 * In cloud radii, across the screen (a) and towards the viewer (b), with each
 * dome's radius; ordered back to front.
 */
const DOMES = [[0.05, -0.12, 0.56], [-0.62, 0, 0.36], [0.62, -0.04, 0.4], [-0.24, 0.3, 0.34], [0.3, 0.32, 0.3]];
const SQ = Math.SQRT1_2, ARC = 24;
/**
 * Drops in cloud radii, across and towards as the domes are, with the share
 * of the fall each one makes: one in the middle and five near it reach the
 * roofs; seven at the rim give out half way.
 */
const DROPS = [[0, 0, 1]];
[[0.42, 5, 0.3, 1], [0.8, 7, 0.1, 0.5]].forEach(([f, n, a, reach]) => {
  for (let k = 0; k < n; k++) {
    const t = a + (k / n) * Math.PI * 2;
    DROPS.push([f * 0.85 * Math.cos(t), f * 0.3 * Math.sin(t), reach]);
  }
});

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.15);
  const ext = [[-6, -6, -PB], [EXT + 6, EXT + 6, -PB], [EXT + 6, -6, -PB], [-6, EXT + 6, -PB]];
  for (const x of [LO, HI]) for (const y of [LO, HI]) {
    ext.push([x - RMAX * 0.7, y + RMAX * 0.7, ZC], [x + RMAX * 0.7, y - RMAX * 0.7, ZC], [x, y, ZC + RMAX * 0.7], [x + RMAX * 0.3, y + RMAX * 0.3, ZC]);
  }
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg), cols = [], byCell = new Map();
  const plinth = solid(g);
  lobe(plinth, -6, -6, EXT + 6, EXT + 6, 9, 2.2, -PB, 0);
  // Diagonal by diagonal from the back corner: appending is painting back to front.
  for (let s = 0; s <= 2 * (N - 1); s++) for (let i = 0; i < N; i++) {
    const j = s - i;
    if (j < 0 || j >= N) continue;
    const u = i / (N - 1), v = j / (N - 1);
    const h = 5 + 32 * Math.exp(-((u - 0.12) ** 2 + (v - 0.18) ** 2) / 0.13) + 15 * Math.exp(-((u - 0.95) ** 2 + (v - 0.15) ** 2) / 0.05)
      + 3 * ((i * 7 + j * 3) % 3);
    const x0 = i * CELL + IN, y0 = j * CELL + IN;
    const [ring, inner] = rings(x0, y0, x0 + FOOT, y0 + FOOT, 2.2, 0.9);
    const el = solid(g);
    put(el, prism(P, front, ring, inner, 0, h));
    const c = { i, j, h, el };
    cols.push(c);
    byCell.set(i + "," + j, c);
  }

  // The rain: one dashed line per drop, moved in the paint order as the cloud moves.
  const drops = DROPS.map(() => ({ el: mk("path", { class: "dash" }, g), at: null }));
  // The cloud: above every tower, so it is painted last.
  const cloud = mk("g", {}, svg);
  const domes = DOMES.map(() => solid(cloud));

  const sx = spring(REST[0]), sy = spring(REST[1]), sr = spring(value);
  let lit = null, drawn = "";

  /** The roof height at a ground point, or 0 in a street. */
  function roofAt(x, y) {
    const i = Math.floor(x / CELL), j = Math.floor(y / CELL), c = byCell.get(i + "," + j);
    if (!c) return 0;
    const u = x - i * CELL, v = y - j * CELL;
    return u >= IN && u <= CELL - IN && v >= IN && v <= CELL - IN ? c.h : 0;
  }
  /** The tower a drop at (x, y) is painted just after: the one behind it, or the plinth. */
  function behind(x, y) {
    const i = Math.floor((x - IN) / CELL), j = Math.floor((y - IN) / CELL);
    const c = byCell.get(clamp(i, 0, N - 1) + "," + clamp(j, 0, N - 1));
    return i < 0 || j < 0 ? plinth : c;
  }

  /** A rounded footprint sampled finely enough that the plinth's long curves stay round. */
  function lobe(el, x0, y0, x1, y1, r, b, z0, z1) {
    const ring = rrect(x0, y0, x1, y1, r, 14), inner = rrect(x0 + b, y0 + b, x1 - b, y1 - b, r - b, 14);
    put(el, prism(P, front, ring, inner, z0, z1));
  }

  /**
   * A dome of radius q standing on the cloud's underside at (x, y). The camera
   * is orthographic, so its outline is a half circle over the front half of
   * its base ellipse. A dome has no crease: a ring drawn on it reads as a lip.
   */
  function dome(el, x, y, q) {
    const c = P(x, y, ZC), rho = P(x + q * SQ, y - q * SQ, ZC)[0] - c[0];
    const ks = (P(x + q * SQ, y + q * SQ, ZC)[1] - c[1]) / rho;
    const out = [];
    for (let k = 0; k <= ARC; k++) {
      const t = (Math.PI * k) / ARC;
      out.push([c[0] + rho * Math.cos(t), c[1] - rho * Math.sin(t)]);
    }
    for (let k = 1; k < ARC; k++) {
      const t = Math.PI + (Math.PI * k) / ARC;
      out.push([c[0] + rho * Math.cos(t), c[1] - rho * ks * Math.sin(t)]);
    }
    put(el, { sil: poly(out), crease: "" });
  }

  function draw() {
    const cx = sx.x, cy = sy.x, R = sr.x, key = `${cx.toFixed(2)},${cy.toFixed(2)},${R.toFixed(2)}`;
    if (key === drawn) return;
    drawn = key;
    DOMES.forEach(([a, b, r], k) => dome(domes[k], cx + (a + b) * SQ * R, cy + (b - a) * SQ * R, r * R));
    DROPS.forEach(([a, b, reach], k) => {
      const d = drops[k], x = cx + (a + b) * SQ * R, y = cy + (b - a) * SQ * R, z = roofAt(x, y);
      d.el.setAttribute("d", seg(P(x, y, ZC), P(x, y, ZC - (ZC - z) * reach)));
      const back = behind(x, y);
      if (back !== d.at) { d.at = back; (back.el ? back.el.g : back.g).after(d.el); }
    });
  }

  /** The bright tower is the one under the cloud's target, never under where it is drawn. */
  function light() {
    const i = clamp(Math.floor(sx.t / CELL), 0, N - 1), j = clamp(Math.floor(sy.t / CELL), 0, N - 1);
    const c = byCell.get(i + "," + j);
    if (c !== lit) {
      if (lit) lit.el.sil.classList.remove("hi");
      lit = c;
      lit.el.sil.classList.add("hi");
    }
    return [i, j];
  }

  const B = register(stage, (dt) => {
    const m = [stepS(sx, dt), stepS(sy, dt), stepS(sr, dt)].some(Boolean);
    draw();
    return m;
  });
  bag.add(B.unregister);
  aim(null);

  function aim(p) {
    if (p) {
      const w = unproj(C, p[0], p[1], ZC);
      sx.t = clamp(w[0], LO, HI);
      sy.t = clamp(w[1], LO, HI);
      const [i, j] = light();
      read.textContent = `block ${i}·${j}`;
    } else {
      [sx.t, sy.t] = REST;
      light();
      read.textContent = "rest";
    }
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => aim(p), leave: () => aim(null) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { sr.t = v; B.wake(); },
    destroy: bag.dispose,
  };
}

parallax({
  name: "storm",
  means: "A cloud you steer over a district rains on the roofs under it; only the rain from its middle reaches them.",
  rules: [1, 3, 5, 6],
  range: [14, 19, 24],
  tour: [[80, 80], [200, 120], [160, 160], [320, 80], null],
  mount,
});
