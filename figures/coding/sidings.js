/**
 * Sidings: a model-railway board, a trunk line at the back and three sidings
 * laddered off it toward the front, a short train of wagons on each. The
 * track that is checked out stands its wagons up, rising toward its tip, the
 * head, which takes the bright edge. At rest that is the trunk. The pointer
 * checks out the track it is over: those wagons rise and the others settle,
 * staggered outwards from the wagon under the pointer. Each siding's head
 * carries its number in dots on the lid. Wagons ride on wheeled underframes,
 * close-coupled; rails sit on sleepers and end at buffer stops. The slider is the rise, in world units.
 *
 * The pattern: discrete items. Tweens, a stagger by distance, and a hit test
 * on a fixed plane, so a wagon rising under the pointer cannot flip the choice.
 */
const {
  Cam, clamp, facing, fit, hull, open, poly, seg, prism, proj, ringAt, rings, unproj,
  tween, tset, tval, tdone, flatDot, mk, place, pointer, put, register, disposer, solid,
} = HL;

const PITCH = 16, WL = 14, WW = 8, CH = 3.4, GAUGE = 5, G = 17, LEAD = 24, BASE = 7, STEP = 45, PB = 5, TOP = 22;
const BX0 = -10, BX1 = 117, BY0 = -11, BY1 = 3 * G + 11;
// Each track: its read-out, its line (y), the track it leaves (-1 for the trunk) and where (xf),
// the first wagon (x0), how many wagons, and where the rails end at a buffer stop.
const TRACKS = [
  { tag: "main", y: 0, from: -1, xf: -6, x0: 34, n: 4, xe: 106 },
  { tag: "br 1", y: G, from: 0, xf: 2, x0: 46, n: 3, xe: 100 },
  { tag: "br 2", y: 2 * G, from: 1, xf: 24, x0: 58, n: 3, xe: 111 },
  { tag: "br 3", y: 3 * G, from: 2, xf: 46, x0: 76, n: 2, xe: 112 },
];

/** The track's centre line at x: straight, or easing off its parent's line through the switch. */
function lineY(t, x) {
  if (t.from < 0) return t.y;
  const yp = TRACKS[t.from].y, u = clamp((x - t.xf) / LEAD, 0, 1);
  return yp + (t.y - yp) * u * u * (3 - 2 * u);
}

/** Two rails, as open paths on the ground, from the switch to the end of the track. */
function rails(P, t) {
  const xs = [];
  for (let x = t.xf; x < t.xf + LEAD; x += 3) xs.push(x);
  xs.push(t.xf + LEAD, t.xe);
  return [-1, 1].map((s) => open(xs.map((x) => P(x, lineY(t, x) + (s * GAUGE) / 2, 0)))).join("");
}

/** A wheel, upright on the wagon's near side at y, centred over x. */
const wheel = (P, x, y) => poly(Array.from({ length: 12 }, (_, k) => P(x + 1.5 * Math.cos((k * Math.PI) / 6), y, 1.6 + 1.5 * Math.sin((k * Math.PI) / 6))));

/** The sleepers under the rails: short ties across the track, every 4.5 units. */
function sleepers(P, t) {
  let d = "";
  for (let x = t.xf + 2; x < t.xe; x += 4.5) {
    const y = lineY(t, x);
    d += seg(P(x, y - GAUGE / 2 - 2, 0), P(x, y + GAUGE / 2 + 2, 0));
  }
  return d;
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let lift = value;
  /** How far wagon i of a checked-out track stands up: rising toward the head. */
  const up = (t, i) => lift * (0.45 + (0.55 * (i + 1)) / t.n);

  // The camera is fitted to the board and to every wagon at the slider's far end.
  const wag = [];
  TRACKS.forEach((t, k) => {
    for (let i = 0; i < t.n; i++) wag.push({ k, i, x0: t.x0 + i * PITCH, y0: t.y - WW / 2 });
  });
  const C = Cam(45, 0.5, 2.1);
  const pts = [[BX0, BY0, -PB], [BX1, BY0, -PB], [BX0, BY1, -PB], [BX1, BY1, -PB]];
  for (const w of wag) pts.push([w.x0, w.y0, BASE + TOP], [w.x0 + WL, w.y0, BASE + TOP]);
  fit(C, pts, 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [br, bi] = rings(BX0, BY0, BX1, BY1, 10, 2.2);
  put(solid(g), prism(P, front, br, bi, -PB, 0));
  // Sleepers, then rails on them: flat on the board, so they go down before anything that stands.
  for (const t of TRACKS) mk("path", { d: sleepers(P, t), class: "nf lo" }, g);
  for (const t of TRACKS) mk("path", { d: rails(P, t), class: "nf sil" }, g);

  // Everything standing, back to front by x + y of its corner, which holds while tracks sit further apart than a wagon is long.
  const stops = TRACKS.map((t) => ({ stop: true, x0: t.xe - 3, y0: t.y - 4 }));
  const parts = wag.concat(stops).sort((a, b) => a.x0 + a.y0 - (b.x0 + b.y0));
  for (const t of TRACKS) t.cars = [];
  for (const w of parts) {
    if (w.stop) { const [r, ri] = rings(w.x0, w.y0, w.x0 + 3, w.y0 + 8, 1.2, 0.6); put(solid(g), prism(P, front, r, ri, 0, 4.5)); continue; }
    const t = TRACKS[w.k];
    // a low underframe the body rides on, and two wheels on the side that faces the viewer
    const [ur, ui] = rings(w.x0 + 2.5, w.y0 + 1.6, w.x0 + WL - 2.5, w.y0 + WW - 1.6, 1.2, 0.6);
    put(solid(g), prism(P, front, ur, ui, 0, CH));
    for (const wx of [w.x0 + 4.2, w.x0 + WL - 4.2]) mk("path", { d: wheel(P, wx, w.y0 + WW - 1.6), class: "" }, g);
    [w.ring, w.inner] = rings(w.x0, w.y0, w.x0 + WL, w.y0 + WW, 2.4, 1);
    w.el = solid(g);
    w.tw = tween(w.k === 0 ? up(t, w.i) : 0);
    w.drawn = NaN;
    // a siding's number, as dots on its head's lid
    w.dots = [];
    if (w.i === t.n - 1) for (let j = 0; j < w.k; j++) w.dots.push(flatDot(w.el.g, C, 0.6, "dot m"));
    t.cars[w.i] = w;
  }

  function draw(w, h) {
    put(w.el, prism(P, front, w.ring, w.inner, CH, h));
    const cx = w.x0 + WL / 2, cy = w.y0 + WW / 2, n = w.dots.length;
    w.dots.forEach((d, j) => place(d, P(cx + (j - (n - 1) / 2) * 2.8, cy, h)));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const w of wag) {
      const h = BASE + tval(w.tw, now);
      if (!tdone(w.tw, now)) moving = true;
      if (h !== w.drawn) { w.drawn = h; draw(w, h); }
    }
    return moving;
  });
  bag.add(B.unregister);

  /** Whether a screen point is inside a convex polygon. */
  const within = (q, pg) => {
    const s = pg.map((a, i) => { const b = pg[(i + 1) % pg.length]; return (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); });
    return s.every((v) => v >= 0) || s.every((v) => v <= 0);
  };
  /** The track under the point; else the one whose straight run holds it on a fixed plane at wagon height; -1 outside. */
  function hit([sx, sy]) {
    const [x, y] = unproj(C, sx, sy, BASE), t = TRACKS[act];
    // the checked-out track keeps the pointer anywhere on its wagons' TARGET pose, never the pose on screen
    if (t.cars.some((w, i) => within([sx, sy], hull(ringAt(P, w.ring, 0).concat(ringAt(P, w.ring, BASE + up(t, i))))))) return { k: act, x };
    for (let k = 0; k < TRACKS.length; k++) {
      const t = TRACKS[k], x0 = t.from < 0 ? t.xf : t.xf + LEAD;
      if (Math.abs(y - t.y) < G / 2 && x >= x0 && x <= t.xe + 4) return { k, x };
    }
    return { k: -1, x };
  }

  let act = 0, ox = 0;
  /** Checks out track a; every track's wagons move in turn outwards from x, step ms apart. */
  function apply(a, x, step) {
    const now = performance.now();
    TRACKS.forEach((t, k) => {
      const ai = clamp(Math.round((x - t.x0 - WL / 2) / PITCH), 0, t.n - 1);
      t.cars.forEach((w, i) => tset(w.tw, k === a ? up(t, i) : 0, now, Math.abs(i - ai) * step));
      const head = t.cars[t.n - 1];
      head.el.sil.classList.toggle("hi", k === a);
      head.dots.forEach((d) => d.classList.toggle("m", k !== a));
    });
    B.wake();
  }
  apply(0, 0, 0);
  read.textContent = "rest";

  function over({ k, x }) {
    read.textContent = k < 0 ? "rest" : TRACKS[k].tag;
    const a = k < 0 ? 0 : k;
    if (a === act) return;
    act = a; ox = x;
    apply(a, x, STEP);
  }

  bag.add(pointer(stage, { move: (p) => over(hit(p)), leave: () => over({ k: -1, x: ox }) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { lift = v; apply(act, ox, 0); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "sidings",
  means: "A trunk line and three sidings: the track under the pointer is checked out, its wagons rising in turn to a bright head.",
  rules: [1, 2, 5, 10],
  range: [10, 16, 22],
  tour: [[200, 120], [220, 180], [200, 200], null],
  mount,
});
