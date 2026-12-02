import { Cam, clamp, facing, fit, poly, prism, proj, rings, rrect, seg, unproj, type Vec2, type Vec3 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, mk, pointer, put, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";

const N = 5, CELL = 14, FOOT = 10, EXT = N * CELL, PB = 5, ZC = 46, RMAX = 24;
const IN = (CELL - FOOT) / 2, LO = CELL * 0.8, HI = EXT - CELL * 0.8;
const REST: Vec2 = [1.3 * CELL, 3.4 * CELL];
const DOMES: ReadonlyArray<[number, number, number]> = [[0.05, -0.12, 0.56], [-0.62, 0, 0.36], [0.62, -0.04, 0.4], [-0.24, 0.3, 0.34], [0.3, 0.32, 0.3]];
const SQ = Math.SQRT1_2, ARC = 24;
const DROPS: Array<[number, number, number]> = [[0, 0, 1]];
([[0.42, 5, 0.3, 1], [0.8, 7, 0.1, 0.5]] as const).forEach(([f, n, a, reach]) => {
  for (let k = 0; k < n; k++) {
    const t = a + (k / n) * Math.PI * 2;
    DROPS.push([f * 0.85 * Math.cos(t), f * 0.3 * Math.sin(t), reach]);
  }
});

export const TOUR: Tour = [[80, 80], [200, 120], [160, 160], [320, 80], null];

type Tower = { i: number; j: number; h: number; el: Solid };

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  const C = Cam(45, 0.5, 2.15);
  const ext: Vec3[] = [[-6, -6, -PB], [EXT + 6, EXT + 6, -PB], [EXT + 6, -6, -PB], [-6, EXT + 6, -PB]];
  for (const x of [LO, HI]) for (const y of [LO, HI]) {
    ext.push([x - RMAX * 0.7, y + RMAX * 0.7, ZC], [x + RMAX * 0.7, y - RMAX * 0.7, ZC], [x, y, ZC + RMAX * 0.7], [x + RMAX * 0.3, y + RMAX * 0.3, ZC]);
  }
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C);

  const g = mk("g", {}, svg), byCell = new Map<string, Tower>();
  const plinth = solid(g);
  const lobe = (el: Solid, x0: number, y0: number, x1: number, y1: number, r: number, b: number, z0: number, z1: number) => {
    put(el, prism(P, front, rrect(x0, y0, x1, y1, r, 14), rrect(x0 + b, y0 + b, x1 - b, y1 - b, r - b, 14), z0, z1));
  };
  lobe(plinth, -6, -6, EXT + 6, EXT + 6, 9, 2.2, -PB, 0);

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
    byCell.set(`${i},${j}`, { i, j, h, el });
  }

  const drops = DROPS.map(() => mk("path", { class: "dash" }, g));
  const cloud = mk("g", {}, svg);
  const domes = DOMES.map(() => solid(cloud));

  const sx = spring(REST[0]), sy = spring(REST[1]), sr = spring(value);
  let lit: Tower | null = null, drawn = "";

  function roofAt(x: number, y: number) {
    const i = Math.floor(x / CELL), j = Math.floor(y / CELL), c = byCell.get(`${i},${j}`);
    if (!c) return 0;
    const u = x - i * CELL, v = y - j * CELL;
    return u >= IN && u <= CELL - IN && v >= IN && v <= CELL - IN ? c.h : 0;
  }

  function behind(x: number, y: number): Solid {
    const i = Math.floor((x - IN) / CELL), j = Math.floor((y - IN) / CELL);
    const c = byCell.get(`${clamp(i, 0, N - 1)},${clamp(j, 0, N - 1)}`);
    return i < 0 || j < 0 || !c ? plinth : c.el;
  }

  function dome(el: Solid, x: number, y: number, q: number) {
    const c = P(x, y, ZC), rho = P(x + q * SQ, y - q * SQ, ZC)[0] - c[0];
    const ks = (P(x + q * SQ, y + q * SQ, ZC)[1] - c[1]) / rho;
    const out: Vec2[] = [];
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
    const after = new Map<Solid, Element>();
    DROPS.forEach(([a, b, reach], k) => {
      const d = drops[k], x = cx + (a + b) * SQ * R, y = cy + (b - a) * SQ * R, z = roofAt(x, y);
      d.setAttribute("d", seg(P(x, y, ZC), P(x, y, ZC - (ZC - z) * reach)));
      const back = behind(x, y), prev = after.get(back) ?? back.g;
      if (d.previousSibling !== prev) prev.after(d);
      after.set(back, d);
    });
  }

  function light() {
    const i = clamp(Math.floor(sx.t / CELL), 0, N - 1), j = clamp(Math.floor(sy.t / CELL), 0, N - 1);
    const c = byCell.get(`${i},${j}`)!;
    if (c !== lit) {
      if (lit) lit.el.sil.classList.remove("hi");
      lit = c;
      lit.el.sil.classList.add("hi");
    }
    return [i, j] as const;
  }

  const B = register(stage, (dt) => {
    const m = [stepS(sx, dt), stepS(sy, dt), stepS(sr, dt)].some(Boolean);
    draw();
    return m;
  });
  bag.add(B.unregister);
  aim(null);

  function aim(p: Vec2 | null) {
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
};
