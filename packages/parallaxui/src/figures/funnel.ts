import { Cam, clamp, extremes, facing, fit, prism, proj, rings, seg, unproj, type Ring, type Vec2, type Vec3 } from "../core/iso";
import { tdone, tset, tval, tween, type Tween } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";

const STAGES = ["lead", "call", "demo", "deal"];
const WIDE = [136, 100, 64, 30], BEADS: ReadonlyArray<[number, number]> = [[8, 2], [4, 2], [2, 2], [1, 1]];
const D = 28, PITCH = 40, DROP = 14, T = 7, R = 8, B = 2.2, BR = 2.6, M = 15;
const LIFT = 14, FALL = [1, 0.36, 0.13, 0.05];

export const TOUR: Tour = [[100, 100], [200, 160], [300, 230], [320, 270], null];

const at = (a: number, b: number, z: number): Vec3 => [b, a, z];

type Tray = {
  w: number;
  b0: number;
  z0: number;
  outer: Ring;
  inner: Ring;
  beads: Vec2[];
  drop: SVGPathElement;
  el: Solid;
  dots: SVGEllipseElement[];
  lift: Tween;
  last: number;
};

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let stag = value;
  const N = STAGES.length, trays: Tray[] = [];

  const C = Cam(45, 0.5, 1.9);
  const ext: Vec3[] = [];
  const raw = Array.from({ length: N }, (_, i) => {
    const w = WIDE[i] / 2, b0 = i * PITCH, z0 = (N - 1 - i) * DROP;
    const [outer, inner] = rings(b0 - D / 2, -w, b0 + D / 2, w, R, B);
    const [cols, rows] = BEADS[i], beads: Vec2[] = [];
    for (let r = 0; r < rows; r++) {
      for (let c = 0; c < cols; c++) {
        const a = cols === 1 ? 0 : -w + M + (c * (2 * w - 2 * M)) / (cols - 1);
        beads.push([a, b0 + (rows === 1 ? 0 : (r - 0.5) * 12)]);
      }
    }
    for (const a of [-w, w]) for (const b of [b0 - D / 2, b0 + D / 2]) ext.push(at(a, b, z0), at(a, b, z0 + T + (i === 0 ? LIFT : 0)));
    return { w, b0, z0, outer, inner, beads };
  });

  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg);
  for (const r of raw) {
    const drop = mk("path", { class: "dash" }, g);
    const el = solid(g);
    const dots = r.beads.map(() => flatDot(el.g, C, BR, "dot m"));
    trays.push({ ...r, drop, el, dots, lift: tween(0), last: NaN });
  }
  const deal = trays[N - 1].dots[0];
  deal.setAttribute("class", "dot");

  function draw(t: Tray, z: number) {
    if (z === t.last) return;
    t.last = z;
    put(t.el, prism(P, front, t.outer, t.inner, t.z0 + z, t.z0 + T + z));
    t.drop.setAttribute("d", t.z0 + z < 0.5 ? "" : extremes(P, t.outer).slice(0, 2).map((q) => seg(P(q.u, q.v, t.z0 + z), P(q.u, q.v, 0))).join(""));
    t.dots.forEach((el, k) => place(el, P(...at(t.beads[k][0], t.beads[k][1], t.z0 + T + z))));
  }
  trays.forEach((t) => draw(t, 0));
  read.textContent = "rest";

  function hit([x, y]: Vec2) {
    let best = -1, bd = PITCH;
    trays.forEach((t, i) => {
      const [b, a] = unproj(C, x, y, t.z0 + T), d = Math.abs(b - t.b0);
      if (d < bd && Math.abs(a) <= t.w + 6) { bd = d; best = i; }
    });
    return best;
  }

  const L = register(stage, (_dt, now) => {
    let moving = false;
    for (const t of trays) { draw(t, tval(t.lift, now)); if (!tdone(t.lift, now)) moving = true; }
    return moving;
  });
  bag.add(L.unregister);

  let act = -1;
  function setActive(a: number) {
    if (a === act) return;
    const now = performance.now(), from = a >= 0 ? a : act;
    act = a;
    trays.forEach((t, i) => {
      const d = Math.abs(i - from);
      tset(t.lift, a < 0 ? 0 : LIFT * FALL[clamp(Math.abs(i - a), 0, FALL.length - 1)], now, d * stag);
      t.el.sil.classList.toggle("hi", i === a);
      t.dots.forEach((el) => el.setAttribute("class", i === a ? "dot" : "dot m"));
    });
    if (a < 0) deal.setAttribute("class", "dot");
    read.textContent = a < 0 ? "rest" : STAGES[a];
    L.wake();
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { stag = v; },
    destroy: bag.dispose,
  };
};
