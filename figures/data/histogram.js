/**
 * Histogram: twelve density bars in a terraced tray. The pointer scrubs
 * the bins; bars lift in a smooth Gaussian ripple with a fluid crest spline.
 * The slider drives the ripple spread width.
 */
const {
  Cam, clamp, facing, fit, flatDot, mk, place, pointer, poly,
  prism, proj, reflect, register, rings, seg, solid, spring, stepS,
  disposer, put, unproj,
} = HL;

const N = 12;
const STEP = 11, BW = 8.5, BD = 32, BR = 2.4, BCR = 0.9;
const X_START = -((N * STEP) / 2) + STEP / 2;
const T_X0 = -74, T_X1 = 74, T_Y0 = -22, T_Y1 = 22, LIFT = 26;
const H_REST = [9, 18, 32, 42, 40, 26, 16, 20, 30, 28, 16, 9];

/** Converts 2D points into a smooth cubic Catmull-Rom spline path string. */
function smoothSpline(pts) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0].toFixed(2)} ${pts[0][1].toFixed(2)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[Math.min(pts.length - 1, i + 2)];
    const cp1x = p1[0] + (p2[0] - p0[0]) / 6;
    const cp1y = p1[1] + (p2[1] - p0[1]) / 6;
    const cp2x = p2[0] - (p3[0] - p1[0]) / 6;
    const cp2y = p2[1] - (p3[1] - p1[1]) / 6;
    d += `C${cp1x.toFixed(2)} ${cp1y.toFixed(2)},${cp2x.toFixed(2)} ${cp2y.toFixed(2)},${p2[0].toFixed(2)} ${p2[1].toFixed(2)}`;
  }
  return d;
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let spread = value;

  const C = Cam(45, 0.5, 1.95);
  fit(C, [[T_X0 - 6, T_Y0 - 6, 0], [T_X1 + 6, T_Y1 + 6, 0], [T_X0, T_Y0, 68], [T_X1, T_Y1, 68]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const [tRing, tIn] = rings(T_X0, T_Y0, T_X1, T_Y1, 7, 2.2);
  reflect(svg, g, P, front, tRing, 0, 12);
  const tSolid = solid(g);
  put(tSolid, prism(P, front, tRing, tIn, -4, 0));

  const bars = [];
  const crestPath = mk("path", { class: "nf lo" }, g);
  const crestHi = mk("path", { class: "nf hi" }, g);

  for (let i = 0; i < N; i++) {
    const cx = X_START + i * STEP;
    const [bRing, bIn] = rings(cx - BW / 2, -BD / 2, cx + BW / 2, BD / 2, BR, BCR);
    const bGrp = mk("g", {}, g), bSolid = solid(bGrp);
    const dot = flatDot(bGrp, C, 1.0, i === 3 ? "dot" : "dot off");
    const sp = spring(0, { k: 135, c: 16, eps: 0.01 });
    bars.push({ i, cx, h0: H_REST[i], bRing, bIn, bSolid, dot, sp, drawn: NaN });
  }

  function drawBar(b, lft) {
    const h = b.h0 + lft;
    if (Math.abs(h - b.drawn) < 0.05) return;
    b.drawn = h;
    put(b.bSolid, prism(P, front, b.bRing, b.bIn, 0, h));
    place(b.dot, P(b.cx, 0, h + 0.3));
  }

  function drawCrest() {
    const pts = bars.map((b) => P(b.cx, 0, b.h0 + b.sp.x));
    crestPath.setAttribute("d", smoothSpline(pts));
  }

  let active = -1;

  function updateTargets(now) {
    for (let i = 0; i < N; i++) {
      const b = bars[i];
      if (active >= 0) {
        const d = Math.abs(b.i - active);
        const w = 2.4 * (spread / 45);
        b.sp.t = LIFT * Math.exp(-(d * d) / (w * w));
      } else {
        // Subtle ambient harmonic breath at rest
        b.sp.t = 1.4 * Math.sin(now * 0.002 + i * 0.55);
      }
    }
  }

  const B = register(stage, (dt, now) => {
    updateTargets(now);
    let moving = false;
    for (const b of bars) {
      if (stepS(b.sp, dt)) moving = true;
      drawBar(b, b.sp.x);
    }
    drawCrest();
    return moving || active < 0; // Keep gentle ambient motion running when idle
  });
  bag.add(B.unregister);

  function setActive(next) {
    if (next === active) return;
    active = next;
    for (const b of bars) {
      b.bSolid.sil.classList.toggle("hi", b.i === active);
      b.dot.classList.toggle("dot", b.i === active || (active < 0 && b.i === 3));
      b.dot.classList.toggle("off", b.i !== active && !(active < 0 && b.i === 3));
    }
    if (active >= 0) {
      const pct = Math.round((H_REST[active] / 42) * 100);
      read.textContent = `bin ${String(active + 1).padStart(2, "0")} · ${pct}%`;
      const b = bars[active];
      crestHi.setAttribute("d", seg(P(b.cx - STEP / 2, 0, b.h0 + b.sp.x), P(b.cx + STEP / 2, 0, b.h0 + b.sp.x)));
    } else {
      read.textContent = "rest";
      crestHi.setAttribute("d", "");
    }
    B.wake();
  }

  function hit(pt) {
    for (const b of bars) {
      if (Math.hypot(pt[0] - P(b.cx, 0, b.h0)[0], pt[1] - P(b.cx, 0, b.h0)[1]) < 24) return b.i;
    }
    const w = unproj(C, pt[0], pt[1], 0);
    if (w[0] >= T_X0 && w[0] <= T_X1 && w[1] >= T_Y0 && w[1] <= T_Y1) {
      return clamp(Math.floor((w[0] - (X_START - STEP / 2)) / STEP), 0, N - 1);
    }
    return -1;
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));

  bag.on(stage, "keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { setActive(active < 0 ? 0 : Math.min(N - 1, active + 1)); e.preventDefault(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { setActive(active < 0 ? N - 1 : Math.max(0, active - 1)); e.preventDefault(); }
    else if (e.key === "Escape") { setActive(-1); e.preventDefault(); }
  });

  bag.on(stage, "blur", () => setActive(-1));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { spread = v; }, destroy: bag.dispose };
}

hairline({
  name: "histogram",
  means: "Twelve density bars in a terraced tray: the pointer scrubs the bins, lifting bars in a smooth Gaussian wave with a fluid crest.",
  rules: [1, 2, 4, 5, 8, 9, 10],
  range: [20, 45, 80],
  tour: [[155, 140], [180, 145], [200, 150], [225, 158], [245, 165], null],
  mount,
});
