import { Cam, clamp, facing, fit, prism, proj, rings, type Ring, type Vec2, type Vec3 } from "../core/iso";
import { spring, stepS, type Spring } from "../core/motion";
import { disposer, mk, pointer, put, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";

const N = 12, GAP = 14, RAD = 5, CAP = 40, BURST = 64, PB = 5;
const X1 = (N - 1) * GAP, PX0 = -22, PX1 = X1 + 22, PY0 = -10, PY1 = 10;

export const TOUR: Tour = [[140, 140], [220, 180], [280, 220], null];

const falloff = (u: number) =>
  u <= 0 ? 1 : u <= 0.417 ? 1 - (u / 0.417) * 0.6875 : u <= 1 ? 0.3125 - ((u - 0.417) / 0.583) * 0.2185 : 0.094;

const demand = (i: number) => 9 + 44 * Math.exp(-((i - 2.6) ** 2) / 2.2) + 22 * Math.exp(-((i - 8.4) ** 2) / 1.8);

type Col = { i: number; h0: number; ring: Ring; inner: Ring; sp: Spring; el: Solid; drawn: number };

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.85);
  const box: Vec3[] = [];
  for (const x of [PX0, PX1]) for (const y of [PY0, PY1]) for (const z of [-PB, CAP + 4]) box.push([x, y, z]);
  fit(C, box, 200, 166);
  const P = proj(C), front = facing(C);
  let R = value, over: number | null = null;

  const g = mk("g", {}, svg);
  const slab = (x0: number, y0: number, x1: number, y1: number, r: number, b: number, z0: number, z1: number) => {
    const [ring, inner] = rings(x0, y0, x1, y1, r, b), el = solid(g);
    put(el, prism(P, front, ring, inner, z0, z1));
    return el;
  };
  slab(PX0, PY0, PX1, PY1, 8, 2.2, -PB, 0);
  slab(-16, -5, -12, -1, 2, 0.7, 0, CAP);
  const cols: Col[] = [];
  for (let i = 0; i < N; i++) {
    const x = i * GAP, [ring, inner] = rings(x - RAD, -RAD, x + RAD, RAD, RAD, 1.2);
    const h0 = Math.min(CAP, demand(i));
    cols.push({ i, h0, ring, inner, sp: spring(h0, { eps: 0.04 }), el: solid(g), drawn: NaN });
  }
  slab(X1 + 12, -5, X1 + 16, -1, 2, 0.7, 0, CAP);
  const bar = slab(-17, -5, X1 + 17, -1, 2, 0.7, CAP, CAP + 3.5);

  const sx0 = P(0, 0, 0)[0], step = P(GAP, 0, 0)[0] - sx0;
  function pick(p: Vec2) {
    const a = (p[0] - sx0) / step;
    if (a < -0.6 || a > N - 0.4) return null;
    const x = clamp(a, 0, N - 1) * GAP;
    if (p[1] < P(x, 0, CAP + 12)[1] || p[1] > P(x, PY1, -PB)[1] + 6) return null;
    return a;
  }

  function drawCol(c: Col) {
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
    else read.textContent = `s${String(k + 1).padStart(2, "0")}${cols[k].sp.t >= CAP ? " held" : ""}`;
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
};
