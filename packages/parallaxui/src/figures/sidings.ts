import { Cam, clamp, facing, fit, hull, open, poly, prism, proj, ringAt, rings, seg, unproj, type Projector, type Ring, type Vec2, type Vec3 } from "../core/iso";
import { tdone, tset, tval, tween, type Tween } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";

const PITCH = 16, WL = 14, WW = 8, CH = 3.4, GAUGE = 5, G = 17, LEAD = 24, BASE = 7, STEP = 45, PB = 5, TOP = 22;
const BX0 = -10, BX1 = 117, BY0 = -11, BY1 = 3 * G + 11;

export const TOUR: Tour = [[200, 120], [220, 180], [200, 200], null];

type TrackDef = { tag: string; y: number; from: number; xf: number; x0: number; n: number; xe: number };
const TRACKS: readonly TrackDef[] = [
  { tag: "main", y: 0, from: -1, xf: -6, x0: 34, n: 4, xe: 106 },
  { tag: "br 1", y: G, from: 0, xf: 2, x0: 46, n: 3, xe: 100 },
  { tag: "br 2", y: 2 * G, from: 1, xf: 24, x0: 58, n: 3, xe: 111 },
  { tag: "br 3", y: 3 * G, from: 2, xf: 46, x0: 76, n: 2, xe: 112 },
];

type Wagon = {
  stop?: false;
  k: number;
  i: number;
  x0: number;
  y0: number;
  ring: Ring;
  inner: Ring;
  el: Solid;
  tw: Tween;
  drawn: number;
  dots: SVGEllipseElement[];
};

function lineY(t: TrackDef, x: number) {
  if (t.from < 0) return t.y;
  const yp = TRACKS[t.from].y, u = clamp((x - t.xf) / LEAD, 0, 1);
  return yp + (t.y - yp) * u * u * (3 - 2 * u);
}

function rails(P: Projector, t: TrackDef) {
  const xs: number[] = [];
  for (let x = t.xf; x < t.xf + LEAD; x += 3) xs.push(x);
  xs.push(t.xf + LEAD, t.xe);
  return [-1, 1].map((s) => open(xs.map((x) => P(x, lineY(t, x) + (s * GAUGE) / 2, 0)))).join("");
}

const wheel = (P: Projector, x: number, y: number) =>
  poly(Array.from({ length: 12 }, (_, k) => P(x + 1.5 * Math.cos((k * Math.PI) / 6), y, 1.6 + 1.5 * Math.sin((k * Math.PI) / 6))));

function sleepers(P: Projector, t: TrackDef) {
  let d = "";
  for (let x = t.xf + 2; x < t.xe; x += 4.5) {
    const y = lineY(t, x);
    d += seg(P(x, y - GAUGE / 2 - 2, 0), P(x, y + GAUGE / 2 + 2, 0));
  }
  return d;
}

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let lift = value;
  const up = (t: TrackDef, i: number) => lift * (0.45 + (0.55 * (i + 1)) / t.n);

  const wag: Wagon[] = [];
  const tracks = TRACKS.map((t) => ({ ...t, cars: [] as Wagon[] }));
  const gPlaceholder = {} as Solid;

  tracks.forEach((t, k) => {
    for (let i = 0; i < t.n; i++) {
      wag.push({ k, i, x0: t.x0 + i * PITCH, y0: t.y - WW / 2, ring: [], inner: [], el: gPlaceholder, tw: tween(0), drawn: NaN, dots: [] });
    }
  });

  const C = Cam(45, 0.5, 2.1);
  const pts: Vec3[] = [[BX0, BY0, -PB], [BX1, BY0, -PB], [BX0, BY1, -PB], [BX1, BY1, -PB]];
  for (const w of wag) pts.push([w.x0, w.y0, BASE + TOP], [w.x0 + WL, w.y0, BASE + TOP]);
  fit(C, pts, 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  const [br, bi] = rings(BX0, BY0, BX1, BY1, 10, 2.2);
  put(solid(g), prism(P, front, br, bi, -PB, 0));
  for (const t of tracks) mk("path", { d: sleepers(P, t), class: "nf lo" }, g);
  for (const t of tracks) mk("path", { d: rails(P, t), class: "nf sil" }, g);

  const stops = tracks.map((t) => ({ stop: true as const, x0: t.xe - 3, y0: t.y - 4 }));
  const parts: Array<Wagon | (typeof stops)[number]> = [...wag, ...stops].sort((a, b) => a.x0 + a.y0 - (b.x0 + b.y0));

  for (const w of parts) {
    if (w.stop) {
      const [r, ri] = rings(w.x0, w.y0, w.x0 + 3, w.y0 + 8, 1.2, 0.6);
      put(solid(g), prism(P, front, r, ri, 0, 4.5));
      continue;
    }
    const t = tracks[w.k];
    const [ur, ui] = rings(w.x0 + 2.5, w.y0 + 1.6, w.x0 + WL - 2.5, w.y0 + WW - 1.6, 1.2, 0.6);
    put(solid(g), prism(P, front, ur, ui, 0, CH));
    for (const wx of [w.x0 + 4.2, w.x0 + WL - 4.2]) mk("path", { d: wheel(P, wx, w.y0 + WW - 1.6), class: "" }, g);
    [w.ring, w.inner] = rings(w.x0, w.y0, w.x0 + WL, w.y0 + WW, 2.4, 1);
    w.el = solid(g);
    w.tw = tween(w.k === 0 ? up(t, w.i) : 0);
    w.drawn = NaN;
    w.dots = [];
    if (w.i === t.n - 1) for (let j = 0; j < w.k; j++) w.dots.push(flatDot(w.el.g, C, 0.6, "dot m"));
    t.cars[w.i] = w;
  }

  function draw(w: Wagon, h: number) {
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

  const within = (q: Vec2, pg: Vec2[]) => {
    const s = pg.map((a, i) => { const b = pg[(i + 1) % pg.length]; return (b[0] - a[0]) * (q[1] - a[1]) - (b[1] - a[1]) * (q[0] - a[0]); });
    return s.every((v) => v >= 0) || s.every((v) => v <= 0);
  };

  let act = 0, ox = 0;
  function hit([sx, sy]: Vec2) {
    const [x, y] = unproj(C, sx, sy, BASE), t = tracks[act];
    if (t.cars.some((w, i) => within([sx, sy], hull(ringAt(P, w.ring, 0).concat(ringAt(P, w.ring, BASE + up(t, i))))))) return { k: act, x };
    for (let k = 0; k < tracks.length; k++) {
      const tk = tracks[k], x0 = tk.from < 0 ? tk.xf : tk.xf + LEAD;
      if (Math.abs(y - tk.y) < G / 2 && x >= x0 && x <= tk.xe + 4) return { k, x };
    }
    return { k: -1, x };
  }

  function apply(a: number, x: number, step: number) {
    const now = performance.now();
    tracks.forEach((t, k) => {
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

  function over({ k, x }: { k: number; x: number }) {
    read.textContent = k < 0 ? "rest" : tracks[k].tag;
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
};
