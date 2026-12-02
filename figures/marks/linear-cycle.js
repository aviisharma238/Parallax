/**
 * Linear, cycle: the mark lies on the ground in relief, rebuilt from its own path: a disc cut by
 * parallel chords into its big segment and three stripes. The stripes are lanes, slower toward the
 * rim: in progress, todo, backlog; the segment is done. Twelve issues, three to a lane, three done.
 * Point up across the mark, the way it moves, and the cycle runs: in each column the front issue
 * glides over the gap to the next lane, lifting as it goes and landing softly, one after another
 * from the disc down, and the done ones settle in three neat piles on the segment. Back down unstacks them. Each issue wears its state as Linear does: a dashed
 * ring in backlog, a ring in todo, half filled in progress, filled when done. The slider is how long a glide takes, in ms.
 */
const {
  Cam, clamp, facing, fit, poly, prism, proj, rad, rrect, seg, solid, put,
  spring, stepS, disposer, mk, pointer, register, unproj,
} = PX;

const R = 60, K = R / 12, H = 2, TH = 2, CL = 12, CW = 6.5, CX = 14.5, N = 12, REST = 3, YD = -17;

/**
 * The chords of the mark, read from its path (a 24 square, y down, the disc's centre at 12,12):
 * each chord's start point, and n = (x - y) / √2 across the stripes, toward the segment.
 */
const CH = [[2.886, 4.18], [1.817, 5.626], [0.951, 7.277], [0.322, 9.163], [0, 11.358], [0.152, 14.025]].map(([x, y]) => (x - y) / Math.SQRT2);
/** The four parts as bands of n: the segment, then the stripes toward the rim. */
const BANDS = [[CH[0], 12], [CH[2], CH[1]], [CH[4], CH[3]], [-12, CH[5]]];

/**
 * A band of the disc on the ground, as a ring {u, v, nu, nv}: along the stripes is x, across is y,
 * the segment toward -y (screen up and right), so the mark lies as it is drawn.
 */
function band([n0, n1]) {
  const a = Math.asin(clamp((-n1 * K) / R, -1, 1)), b = Math.asin(clamp((-n0 * K) / R, -1, 1)), M = 40, pts = [];
  for (let k = 0; k <= M; k++) { const t = a + ((b - a) * k) / M; pts.push([R * Math.cos(t), R * Math.sin(t)]); }
  for (let k = 0; k <= M; k++) { const t = Math.PI - b + ((b - a) * k) / M; pts.push([R * Math.cos(t), R * Math.sin(t)]); }
  const ring = pts.filter((p, i) => { const q = pts[(i + 1) % pts.length]; return Math.hypot(p[0] - q[0], p[1] - q[1]) > 1e-6; });
  return ring.map((p, i) => {
    const o = ring[(i + ring.length - 1) % ring.length], q = ring[(i + 1) % ring.length];
    const nx = q[1] - o[1], ny = o[0] - q[0], l = Math.hypot(nx, ny);
    return { u: p[0], v: p[1], nu: nx / l, nv: ny / l };
  });
}

/** Where each lane's issues ride: the segment's piles, then each stripe, the rim's cap pulled in where it is long enough. */
const LY = [YD, ...BANDS.slice(1).map(([, n1], k) => -n1 * K + (k < 2 ? 4.45 : 3.85))];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let fly = value;

  const C = Cam(45, 0.5, 2.9);
  fit(C, [[R, 0, 0], [-R, 0, 0], [0, R, 0], [0, -R, 0], [0, -R, 12], [0, 2, 22]], 200, 162);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  // the mark: four raised parts, the farthest first
  const parts = BANDS.map((b) => { const s = solid(g); put(s, prism(P, front, band(b), band(b), 0, H)); return s; });

  /** An issue's place, [y, z], for a cycle that has run c: done ones in their column's pile, the rest three to a lane. */
  const slot = (i, c) => (i < c ? [YD, H + Math.floor(i / 3) * (TH + 0.7)] : [LY[1 + Math.floor((i - c) / 3)], H]);

  /**
   * Each issue rides two springs per axis, critically damped: a goal that chases the place, and the card that
   * chases the goal. So it eases out and lands softly, never overshoots, and a new place mid-flight bends the
   * path from where it is, at the speed it has. It lifts by how fast it goes, more for a longer trip, through
   * a third spring, so the lift swells and settles too, even when it turns back.
   */
  let w = 9000 / fly;
  const spr = (x) => spring(x, { k: w * w, c: 2 * w, eps: 0.005 }), pair = (x) => [spr(x), spr(x)];
  const deck = mk("g", {}, g);
  const cards = Array.from({ length: N }, (_, i) => {
    const [y, z] = slot(i, REST), el = mk("g", {}, deck);
    return {
      i, el, x: ((i % 3) - 1) * CX, ys: pair(y), zs: pair(z), lf: spr(0), want: [y, z], due: 0, at: [0, y, z], body: solid(el),
      ring: mk("path", { class: "nf" }, el), mark: mk("path", { class: "dot m" }, el), title: mk("path", { class: "nf lo" }, el),
    };
  });

  /** A small flat circle on the card's top, or the part of it from a0 to a1 degrees, closed through its centre. */
  const disc = (x, y, z, r, a0 = 0, a1 = 360) => {
    const pts = Array.from({ length: 17 }, (_, k) => { const t = rad(a0 + ((a1 - a0) * k) / 16); return P(x + r * Math.cos(t), y + r * Math.sin(t), z); });
    return poly(a1 - a0 < 360 ? [P(x, y, z), ...pts] : pts.slice(0, -1));
  };

  function paint(cd) {
    const x = cd.x, y = cd.ys[1].x, z = cd.zs[1].x + cd.lf.x;
    cd.at = [x, y, z];
    // its state is the lane it is over: nothing inside in backlog and todo, the near half in progress, all of it done
    const lane = LY.reduce((b, v, k) => (Math.abs(v - y) < Math.abs(LY[b] - y) ? k : b), 0);
    const top = z + TH, r = rrect(x - CL / 2, y - CW / 2, x + CL / 2, y + CW / 2, 2, 3), hx = x - CL / 2 + 2.2;
    put(cd.body, prism(P, front, r, r, z, top));
    cd.ring.setAttribute("d", disc(hx, y, top, 1.2));
    cd.mark.setAttribute("d", lane === 0 ? disc(hx, y, top, 0.8) : lane === 1 ? disc(hx, y, top, 0.8, 90, 270) : "");
    cd.ring.setAttribute("class", lane === 3 ? "nf lo dash" : lane === 2 ? "nf lo" : "nf");
    cd.title.setAttribute("class", lane === 0 ? "nf" : "nf lo");
    cd.title.setAttribute("d", seg(P(hx + 2.2, y - 0.8, top), P(x + CL / 2 - 1.6, y - 0.8, top)) + seg(P(hx + 2.2, y + 1, top), P(x + CL / 4, y + 1, top)));
  }

  let hover = false, order = "", was = REST;
  /**
   * Sets where every issue is headed for a cycle that has run c. They leave one after another, the one in front
   * first, so a follower never catches the card ahead; undone, the order runs backwards.
   */
  function run(c, now) {
    const go = cards.filter((cd) => slot(cd.i, c).some((v, k) => v !== cd.want[k]));
    if (c < was) go.reverse();
    was = c;
    go.forEach((cd, k) => { cd.want = slot(cd.i, c); cd.due = now + 0.1 * fly * k; });
    cards.forEach((cd) => cd.body.sil.classList.toggle("hi", hover && cd.i === c - 1));
    parts[0].sil.classList.toggle("hi", !hover);
    read.textContent = hover ? `${c}/${N} done` : "rest";
  }

  const B = register(stage, (dt, now) => {
    let moving = false;
    cards.forEach((cd) => {
      if (now >= cd.due) { cd.ys[0].t = cd.want[0]; cd.zs[0].t = cd.want[1]; } else moving = true;
      let m = false;
      for (const s of [cd.ys, cd.zs]) { m = stepS(s[0], dt) | m; s[1].t = s[0].x; m = stepS(s[1], dt) | m; }
      cd.lf.t = Math.abs(cd.ys[1].v) / w;
      m = stepS(cd.lf, dt) | m;
      if (m || !cd.body.sil.getAttribute("d")) paint(cd);
      moving = moving || m;
    });
    // farther cards first, a lower one before a card above it
    const sorted = cards.slice().sort((m, n) => m.at[0] + m.at[1] + m.at[2] * 1.5 - (n.at[0] + n.at[1] + n.at[2] * 1.5));
    const key = sorted.map((cd) => cd.i).join();
    if (key !== order) { order = key; sorted.forEach((cd) => deck.appendChild(cd.el)); }
    return moving;
  });
  bag.add(B.unregister);
  run(REST, performance.now());

  /** The pointer, put on the mark's top: how far up across the stripes it is, toward the segment, is how far the cycle has run. */
  function aim(p) {
    hover = p !== null;
    let c = REST;
    if (hover) { const y = unproj(C, p[0], p[1], H)[1]; c = Math.round(REST + (N - REST) * clamp((LY[3] - y) / (LY[3] - YD - 22), 0, 1)); }
    run(c, performance.now());
    B.wake();
  }
  bag.add(pointer(stage, { move: (p) => aim(p), leave: () => aim(null) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { fly = v; w = 9000 / v; cards.forEach((cd) => [...cd.ys, ...cd.zs, cd.lf].forEach((sp) => Object.assign(sp, { k: w * w, c: 2 * w }))); },
    destroy: bag.dispose,
  };
}

parallax({
  name: "linear-cycle",
  means: "The mark's stripes are lanes: point up across them, the way it moves, and the issues glide lane to lane until they stack, done, on the disc.",
  rules: [1, 5, 8, 10],
  range: [250, 480, 900],
  tour: [[114, 215], [160, 192], [262, 141], null],
  mount,
});
