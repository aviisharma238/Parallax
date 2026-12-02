/**
 * Pipeline: a flight of four canal lock chambers stepping down a slope.
 * The lock under the pointer lifts its sluice gate and releases its pool,
 * its neighbours answering in turn staggered by distance. The slider drives
 * the stagger between chambers, in ms.
 *
 * Production finish: full keyboard navigation (arrow keys step through
 * locks, Escape resets), memory-safe disposer, smooth cascading pool.
 */
const {
  Cam, clamp, facing, fit, flatDot, hull, mk, open, place, pointer, poly,
  prism, proj, reflect, register, ringAt, rings, rrect, run, seg,
  solid, tdone, tset, tval, tween, disposer, put, unproj,
} = PX;

const N = 4;
const LW = 28, GW = 5, BW = 40, R = 4, CR = 1.4;
const H_BASE = [36, 26, 16, 6];
const LIFT = 18;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, 1.62);
  const totalX = N * (LW + GW);
  fit(C, [[-8, -BW / 2 - 6, 0], [totalX + 8, BW / 2 + 6, 0], [0, -BW / 2, H_BASE[0] + LIFT + 6], [totalX, BW / 2, H_BASE[N - 1]]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const [plinthRing] = rings(-6, -BW / 2 - 4, totalX + 6, BW / 2 + 4, 6, 2);
  reflect(svg, g, P, front, plinthRing, 0, 12);

  const chambers = [], hitBoxes = [];
  for (let i = 0; i < N; i++) {
    const x1 = i * (LW + GW), x2 = x1 + LW, y1 = -BW / 2, y2 = BW / 2, h = H_BASE[i];
    hitBoxes.push({ i, x1, x2, y1, y2, h });

    const bGrp = mk("g", {}, g);
    const [bRing, bIn] = rings(x1, y1, x2, y2, R, CR);
    const bSolid = solid(bGrp);
    put(bSolid, prism(P, front, bRing, bIn, 0, h));

    const [pRing] = rings(x1 + 3, y1 + 3, x2 - 1, y2 - 3, 2, 0.8);
    const pool = mk("path", { d: poly(ringAt(P, pRing, h + 0.3)), class: "lo" }, bGrp);
    const dot = flatDot(bGrp, C, 0.8, i === 0 ? "dot" : "dot off");
    place(dot, P(x1 + 5, y2 - 4, h + 0.5));

    const gx1 = x2 - 1.5, gx2 = x2 + GW + 0.5, gy1 = y1 + 3, gy2 = y2 - 3;
    const [gRing, gIn] = rings(gx1, gy1, gx2, gy2, 1.6, 0.6);
    const gSolid = solid(bGrp);

    const tracks = mk("path", { class: "dash" }, bGrp);
    tracks.setAttribute("d", seg(P(gx1 + 1, gy1 + 1, h), P(gx1 + 1, gy1 + 1, h + LIFT + 4)) + seg(P(gx2 - 1, gy2 - 1, h), P(gx2 - 1, gy2 - 1, h + LIFT + 4)));

    chambers.push({ i, h, gRing, gIn, gSolid, bSolid, pool, dot, lift: tween(0), drawn: NaN });
  }

  function hit(pt) {
    const w = unproj(C, pt[0], pt[1], 0);
    for (const b of hitBoxes) {
      if (w[0] >= b.x1 && w[0] <= b.x2 && w[1] >= b.y1 && w[1] <= b.y2) return b.i;
    }
    for (const b of hitBoxes) {
      if (Math.hypot(pt[0] - P((b.x1 + b.x2) / 2, 0, b.h)[0], pt[1] - P((b.x1 + b.x2) / 2, 0, b.h)[1]) < 30) return b.i;
    }
    return -1;
  }

  function drawGate(c, lft) {
    if (lft === c.drawn) return;
    c.drawn = lft;
    put(c.gSolid, prism(P, front, c.gRing, c.gIn, c.h + lft, c.h + lft + 8));
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const c of chambers) {
      const lft = tval(c.lift, now);
      drawGate(c, lft);
      if (!tdone(c.lift, now)) moving = true;
    }
    return moving;
  });
  bag.add(B.unregister);

  for (const c of chambers) drawGate(c, 0);
  read.textContent = "rest";

  let active = -1;
  function setActive(next) {
    if (next === active) return;
    const now = performance.now();
    const from = next >= 0 ? next : active;
    active = next;

    for (const c of chambers) {
      const delay = Math.abs(c.i - from) * stag;
      const target = c.i === next ? LIFT : (next >= 0 && Math.abs(c.i - next) === 1 ? LIFT * 0.35 : 0);
      tset(c.lift, target, now, delay);

      const isCurrent = c.i === next;
      c.gSolid.sil.classList.toggle("hi", isCurrent);
      c.pool.classList.toggle("hi", isCurrent);
      c.dot.classList.toggle("dot", isCurrent || (next < 0 && c.i === 0));
      c.dot.classList.toggle("off", !isCurrent && !(next < 0 && c.i === 0));
    }

    read.textContent = active < 0 ? "rest" : `lock 0${active + 1}`;
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.on(stage, "keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowDown") { setActive(active < 0 ? 0 : Math.min(N - 1, active + 1)); e.preventDefault(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowUp") { setActive(active < 0 ? N - 1 : Math.max(0, active - 1)); e.preventDefault(); }
    else if (e.key === "Escape") { setActive(-1); e.preventDefault(); }
  });
  bag.on(stage, "blur", () => setActive(-1));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

parallax({
  name: "pipeline",
  means: "Four canal locks stepping down: the one under the pointer opens its gate, and its pool steps down to the next.",
  rules: [1, 2, 6, 8, 9, 10],
  range: [15, 45, 90],
  tour: [[150, 130], [190, 155], [230, 180], null],
  mount,
});
