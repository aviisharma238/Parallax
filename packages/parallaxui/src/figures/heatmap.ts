import { Cam, clamp, facing, fit, prism, proj, rings, unproj, type Ring, type Vec3 } from "../core/iso";
import { spring, stepS, type Spring } from "../core/motion";
import { disposer, mk, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";

/**
 * Heatmap: a 6x8 matrix of recessed tiles on a plinth. At rest a soft dual
 * hotspot leaves a warm contour; sweeping across depresses cells by distance
 * with decaying imprints. The slider sets the influence radius, in cells.
 */

const COLS = 8, ROWS = 6, PITCH = 12, CELL = 4.6, BH = 4.5, MAX_H = 7.5, S = 1.9;
const W = COLS * PITCH + 12, D = ROWS * PITCH + 12;

export const TOUR: Tour = [[140, 146], [210, 178], [264, 152], null];

type Tile = { r: number; c: number; x: number; y: number; h0: number; ring: Ring; inner: Ring; sp: Spring; heat: number; el: Solid; drawn: number };

const restHeight = (r: number, c: number) =>
  1.4 + 4.4 * Math.exp(-(((r - 1.8) ** 2 + (c - 2.3) ** 2) / 3.2)) + 3.2 * Math.exp(-(((r - 4.0) ** 2 + (c - 5.6) ** 2) / 2.6));

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let radius = value, gx = 0, gy = 0, over = false;

  const C = Cam(45, 0.5, S);
  const ext: Vec3[] = [[-W / 2, -D / 2, 0], [W / 2, D / 2, 0], [-W / 2, -D / 2, BH + MAX_H + 2], [W / 2, D / 2, BH + MAX_H + 2]];
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [bR, bI] = rings(-W / 2, -D / 2, W / 2, D / 2, 5, 1.5);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, BH));

  // Append back-to-front by ascending row + col
  const tiles: Tile[] = [];
  const order: Array<[number, number]> = [];
  for (let r = 0; r < ROWS; r++) for (let c = 0; c < COLS; c++) order.push([r, c]);
  order.sort((a, b) => a[0] + a[1] - (b[0] + b[1]));

  for (const [r, c] of order) {
    const x = (c - (COLS - 1) / 2) * PITCH, y = (r - (ROWS - 1) / 2) * PITCH;
    const [ring, inner] = rings(x - CELL, y - CELL, x + CELL, y + CELL, 1.4, 0.5);
    const h0 = restHeight(r, c);
    tiles.push({ r, c, x, y, h0, ring, inner, sp: spring(h0, { k: 140, c: 20, eps: 0.02 }), heat: 0, el: solid(g), drawn: NaN });
  }

  function drawTile(t: Tile) {
    const h = clamp(t.sp.x, 0.8, MAX_H);
    if (h === t.drawn) return;
    t.drawn = h;
    put(t.el, prism(P, front, t.ring, t.inner, BH, BH + h));
  }

  const B = register(stage, (dt) => {
    let m = false;
    for (const t of tiles) {
      if (t.heat > 0.005) { t.heat = Math.max(0, t.heat - dt * 1.1); m = true; }
      t.sp.t = clamp(t.h0 * (1 - t.heat * 0.55) + t.heat * 4.5, 1.0, MAX_H);
      if (stepS(t.sp, dt)) m = true;
      drawTile(t);
    }
    return m;
  });
  bag.add(B.unregister);

  function updateHover() {
    let best: Tile | null = null, bd = Infinity;
    for (const t of tiles) {
      const d = Math.hypot((t.x - gx) / PITCH, (t.y - gy) / PITCH);
      if (over && d < bd) { bd = d; best = t; }
      if (over && d < radius) t.heat = Math.max(t.heat, Math.exp(-(d * d) / (radius * radius * 0.55)));
    }
    const restPeak = tiles.reduce((a, b) => (b.h0 > a.h0 ? b : a), tiles[0]);
    for (const t of tiles) t.el.sil.classList.toggle("hi", over ? t === best : t === restPeak);
    read.textContent = over && best ? `r${best.r + 1}·c${best.c + 1}` : "rest";
    B.wake();
  }

  tiles.forEach(drawTile);
  updateHover();

  bag.add(pointer(stage, {
    move: (p) => {
      const [ux, uy] = unproj(C, p[0], p[1], BH + 3);
      over = Math.abs(ux) <= W / 2 && Math.abs(uy) <= D / 2;
      gx = ux; gy = uy;
      updateHover();
    },
    leave: () => { over = false; updateHover(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { radius = clamp(v, 0.8, 4.5); if (over) updateHover(); },
    destroy: bag.dispose,
  };
};
