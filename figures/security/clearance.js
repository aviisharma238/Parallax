/**
 * Clearance: a rate limiter as twelve columns of requests, one per second,
 * standing in a row on a plinth under a clearance bar hung at the limit. The
 * pointer is a burst: the columns near it grow, falling off with distance,
 * each on its own spring, and none passes the bar. At rest the traffic has one
 * peak already cut flat at the bar, and the bar carries the bright stroke; the
 * column under the pointer takes it from the bar. The slider is the burst's
 * radius, in seconds.
 *
 * The pattern: a continuous field along one row. The hit test is the
 * pointer's screen x against the columns' resting centres, which never move.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, spring, stepS,
  mk, pointer, put, register, disposer, solid,
} = HL;

const N = 12, GAP = 14, RAD = 5, CAP = 40, BURST = 64, PB = 5;
const X1 = (N - 1) * GAP, PX0 = -22, PX1 = X1 + 22, PY0 = -10, PY1 = 10;

/** The share of the burst at u radii from the pointer: 1 → .31 at 42% → .09 at the edge and beyond. */
const falloff = (u) =>
  u <= 0 ? 1 : u <= 0.417 ? 1 - (u / 0.417) * 0.6875 : u <= 1 ? 0.3125 - ((u - 0.417) / 0.583) * 0.2185 : 0.094;

/** The traffic at rest: one peak over the limit, one hill under it. */
const demand = (i) => 9 + 44 * Math.exp(-((i - 2.6) ** 2) / 2.2) + 22 * Math.exp(-((i - 8.4) ** 2) / 1.8);

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.85);
  const box = [];
  for (const x of [PX0, PX1]) for (const y of [PY0, PY1]) for (const z of [-PB, CAP + 4]) box.push([x, y, z]);
  fit(C, box, 200, 166);
  const P = proj(C), front = facing(C);
  let R = value, over = null;

  const g = mk("g", {}, svg);
  const slab = (x0, y0, x1, y1, r, b, z0, z1) => {
    const [ring, inner] = rings(x0, y0, x1, y1, r, b), el = solid(g);
    put(el, prism(P, front, ring, inner, z0, z1));
    return el;
  };
  // Back to front: the plinth, the far post, the columns by ascending x, the
  // near post. The bar spans the row above every column, so it is painted last.
  slab(PX0, PY0, PX1, PY1, 8, 2.2, -PB, 0);
  slab(-16, -5, -12, -1, 2, 0.7, 0, CAP);
  const cols = [];
  for (let i = 0; i < N; i++) {
    const x = i * GAP, [ring, inner] = rings(x - RAD, -RAD, x + RAD, RAD, RAD, 1.2);
    const h0 = Math.min(CAP, demand(i));
    cols.push({ i, h0, ring, inner, sp: spring(h0, { eps: 0.04 }), el: solid(g), drawn: NaN });
  }
  slab(X1 + 12, -5, X1 + 16, -1, 2, 0.7, 0, CAP);
  const bar = slab(-17, -5, X1 + 17, -1, 2, 0.7, CAP, CAP + 3.5);

  // The columns' resting centres on screen: x is linear in i, and none of it moves.
  const sx0 = P(0, 0, 0)[0], step = P(GAP, 0, 0)[0] - sx0;
  function pick(p) {
    const a = (p[0] - sx0) / step;
    if (a < -0.6 || a > N - 0.4) return null;
    const x = clamp(a, 0, N - 1) * GAP;
    if (p[1] < P(x, 0, CAP + 12)[1] || p[1] > P(x, PY1, -PB)[1] + 6) return null;
    return a;
  }

  function drawCol(c) {
    const h = Math.max(0.6, c.sp.x);
    if (h === c.drawn) return;
    c.drawn = h;
    put(c.el, prism(P, front, c.ring, c.inner, 0, h));
  }

  const B = register(stage, (dt) => {
    let m = false;
    for (const c of cols) { if (stepS(c.sp, dt)) m = true; drawCol(c); }
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    const k = over === null ? -1 : clamp(Math.round(over), 0, N - 1);
    for (const c of cols) {
      c.sp.t = over === null ? c.h0 : Math.min(CAP, demand(c.i) + BURST * falloff(Math.abs(c.i - over) / R));
      c.el.sil.classList.toggle("hi", c.i === k);
    }
    bar.sil.classList.toggle("hi", k < 0);
    if (k < 0) read.textContent = "rest";
    else read.textContent = `s${String(k + 1).padStart(2, "0")}` + (cols[k].sp.t >= CAP ? " held" : "");
    B.wake();
  }
  retarget();

  bag.add(pointer(stage, {
    move: (p) => { over = pick(p); retarget(); },
    leave: () => { over = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v; if (over !== null) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "clearance",
  means: "Each second is a column of requests: a burst lifts the ones near the pointer, and none of them gets past the bar.",
  rules: [1, 3, 5, 9],
  range: [1.5, 3, 5],
  tour: [[140, 140], [220, 180], [280, 220], null],
  mount,
});
