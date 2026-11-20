/**
 * Terrain v2: a panoramic field of seventy pillars in a 5 × 14 ribbon
 * on a rounded plinth. The pointer is projected onto the ground; pillars
 * rise around it and settle into an undulating ridge wave. The slider
 * drives the radius of pointer influence, in cells.
 *
 * Production finish: full keyboard navigation (arrow keys walk grid,
 * Escape resets), memory-safe disposer, and clean spring wake.
 */
const {
  Cam, clamp, facing, fit, prism, proj, rings, unproj, spring, stepS,
  flatDot, mk, place, pointer, put, register, disposer, solid,
} = HL;

const NX = 14, NY = 5, CELL = 12, FOOT = 9.2, HMAX = 52, EXT_X = NX * CELL, EXT_Y = NY * CELL, PB = 5;

const falloff = (u) =>
  u <= 0 ? 1 : u <= 0.417 ? 1 - (u / 0.417) * 0.6875 : u <= 1 ? 0.3125 - ((u - 0.417) / 0.583) * 0.2185 : 0.094;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  const C = Cam(45, 0.5, 1.72);
  fit(C, [[-8, -8, -PB], [EXT_X + 8, EXT_Y + 8, -PB], [EXT_X + 8, -8, -PB], [-8, EXT_Y + 8, -PB], [0, 0, HMAX * 0.8]], 200, 166);
  const P = proj(C), front = facing(C);
  let R = value * CELL, over = null;

  const g = mk("g", {}, svg), cols = [];
  const [pr, pi] = rings(-6, -6, EXT_X + 6, EXT_Y + 6, 8, 2.0);
  put(solid(g), prism(P, front, pr, pi, -PB, 0));

  for (let s = 0; s <= (NX - 1) + (NY - 1); s++) {
    for (let i = 0; i < NX; i++) {
      const j = s - i;
      if (j < 0 || j >= NY) continue;
      const u = i / (NX - 1), v = j / (NY - 1);
      const h0 = 4 + 26 * Math.exp(-((u - 0.65) ** 2 + (v - 0.35) ** 2) / 0.045) + 16 * Math.exp(-((u - 0.22) ** 2 + (v - 0.65) ** 2) / 0.055);
      const x0 = i * CELL + (CELL - FOOT) / 2, y0 = j * CELL + (CELL - FOOT) / 2;
      const [ring, inner] = rings(x0, y0, x0 + FOOT, y0 + FOOT, 2.2, 0.8);
      cols.push({ i, j, h0, ring, inner, sp: spring(h0, { eps: 0.04 }), el: solid(g), drawn: NaN });
    }
  }

  const mark = mk("g", {}, g);
  const md = flatDot(mark, C, 0.75, "dot");
  const peak = cols.reduce((a, b) => (b.h0 > a.h0 ? b : a));
  const byCell = new Map();
  cols.forEach((c) => byCell.set(c.i + "," + c.j, c));
  let mc = null, want = peak;

  function drawMark() {
    if (want !== mc) { mc = want; mc.el.g.after(mark); }
    const cx = (mc.i + 0.5) * CELL, cy = (mc.j + 0.5) * CELL, h = Math.max(0.6, mc.sp.x);
    place(md, P(cx, cy, h + 0.3));
  }

  function drawCol(c) {
    const h = Math.max(0.6, c.sp.x);
    if (h === c.drawn) return;
    c.drawn = h;
    put(c.el, prism(P, front, c.ring, c.inner, 0, h));
    c.el.sil.classList.toggle("hi", h > HMAX * 0.5);
  }

  const B = register(stage, (dt) => {
    let m = false;
    for (const c of cols) {
      if (stepS(c.sp, dt)) m = true;
      drawCol(c);
    }
    drawMark();
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    for (const c of cols) {
      if (!over) { c.sp.t = c.h0; continue; }
      const dx = (c.i + 0.5) * CELL - over[0], dy = (c.j + 0.5) * CELL - over[1];
      c.sp.t = HMAX * falloff(Math.hypot(dx, dy) / R);
    }
    if (over) {
      const i = clamp(Math.floor(over[0] / CELL), 0, NX - 1);
      const j = clamp(Math.floor(over[1] / CELL), 0, NY - 1);
      want = byCell.get(i + "," + j) || peak;
      read.textContent = `cell ${String(i).padStart(2, "0")}·${String(j).padStart(2, "0")}`;
    } else {
      want = peak;
      read.textContent = "rest";
    }
    B.wake();
  }

  let curI = -1, curJ = -1;
  function setKeyCell(i, j) {
    if (i < 0 || j < 0) { over = null; curI = -1; curJ = -1; }
    else {
      curI = clamp(i, 0, NX - 1);
      curJ = clamp(j, 0, NY - 1);
      over = [(curI + 0.5) * CELL, (curJ + 0.5) * CELL];
    }
    retarget();
  }

  bag.add(pointer(stage, {
    move: (p) => { curI = -1; curJ = -1; over = unproj(C, p[0], p[1], 0); retarget(); },
    leave: () => { if (curI < 0) { over = null; retarget(); } },
  }));

  bag.on(stage, "keydown", (e) => {
    if (e.key === "ArrowRight") { setKeyCell(curI < 0 ? 0 : curI + 1, curJ < 0 ? 2 : curJ); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { setKeyCell(curI < 0 ? NX - 1 : curI - 1, curJ < 0 ? 2 : curJ); e.preventDefault(); }
    else if (e.key === "ArrowDown") { setKeyCell(curI < 0 ? 7 : curI, curJ < 0 ? 0 : curJ + 1); e.preventDefault(); }
    else if (e.key === "ArrowUp") { setKeyCell(curI < 0 ? 7 : curI, curJ < 0 ? NY - 1 : curJ - 1); e.preventDefault(); }
    else if (e.key === "Escape") { setKeyCell(-1, -1); e.preventDefault(); }
  });
  bag.on(stage, "blur", () => setKeyCell(-1, -1));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { R = v * CELL; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

hairline({
  name: "terrain-v2",
  means: "Seventy pillars in a five by fourteen ribbon: they rise around the pointer and settle back into an undulating ridge wave.",
  rules: [1, 3, 4, 5, 6, 7, 8, 9, 10],
  range: [2.0, 3.8, 6.0],
  tour: [[160, 150], [210, 140], [260, 160], null],
  mount,
});
