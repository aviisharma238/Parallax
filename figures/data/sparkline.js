/**
 * Sparkline: a 24-station trend wire between tension posts.
 * Horizontal scrubbing moves a read caliper that deflects the wire span
 * with dynamic drop pips. The slider scales wire elasticity.
 */
const {
  Cam, clamp, facing, fit, flatDot, mk, open, place, pointer, poly,
  prism, proj, reflect, register, rings, seg, solid, spring, stepS, disposer, put, unproj,
} = PX;

const BW = 124, BD = 40, BR = 6, BB = 1.8, BH = 5.0, N = 24, POST_H = 26, POST_R = 3.5;

function smoothSpline(pts) {
  if (pts.length < 2) return "";
  let d = `M${pts[0][0].toFixed(1)} ${pts[0][1].toFixed(1)}`;
  for (let i = 0; i < pts.length - 1; i++) {
    const p0 = pts[Math.max(0, i - 1)], p1 = pts[i], p2 = pts[i + 1], p3 = pts[Math.min(pts.length - 1, i + 2)];
    d += `C${(p1[0] + (p2[0] - p0[0]) / 6).toFixed(1)} ${(p1[1] + (p2[1] - p0[1]) / 6).toFixed(1)},${(p2[0] - (p3[0] - p1[0]) / 6).toFixed(1)} ${(p2[1] - (p3[1] - p1[1]) / 6).toFixed(1)},${p2[0].toFixed(1)} ${p2[1].toFixed(1)}`;
  }
  return d;
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let elasticity = value;

  const C = Cam(45, 0.5, 2.35);
  fit(C, [[-BW / 2 - 8, -BD / 2 - 8, 0], [BW / 2 + 8, BD / 2 + 8, 0], [-BW / 2, -BD / 2, POST_H + 6], [BW / 2, BD / 2, POST_H + 6]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [bRing, bIn] = rings(-BW / 2, -BD / 2, BW / 2, BD / 2, BR, BB);
  reflect(svg, g, P, front, bRing, 0, 10);
  put(solid(g), prism(P, front, bRing, bIn, 0, BH));

  const post1 = solid(g), post2 = solid(g);
  const p1 = rings(-50 - POST_R, -POST_R, -50 + POST_R, POST_R, 1.2, 0.4);
  const p2 = rings(50 - POST_R, -POST_R, 50 + POST_R, POST_R, 1.2, 0.4);
  put(post1, prism(P, front, p1[0], p1[1], BH, BH + POST_H));
  put(post2, prism(P, front, p2[0], p2[1], BH, BH + POST_H));

  const xStations = [], baseHeights = [];
  for (let i = 0; i < N; i++) {
    xStations.push(-46 + (i / (N - 1)) * 92);
    baseHeights.push(BH + 8 + 6.2 * Math.sin(i * 0.32 + 0.4) - 2.8 * Math.cos(i * 0.58));
  }

  const struts = xStations.map(() => mk("path", { class: "dash" }, g));
  xStations.forEach((x) => mk("path", { class: "nf lo", d: seg(P(x, -2, BH + 0.1), P(x, 2, BH + 0.1)) }, g));

  const wirePath = mk("path", { class: "nf" }, g);
  const cGrp = mk("g", {}, g), cSolid = solid(cGrp);
  const plumbLine = mk("path", { class: "nf" }, cGrp);
  const groundPip = flatDot(cGrp, C, 1.2, "dot off");
  const restPip = flatDot(g, C, 1.2, "dot");
  place(restPip, P(xStations[11], 0, baseHeights[11] + 0.6));

  const [cRing, cIn] = rings(-3.5, -4.5, 3.5, 4.5, 1.2, 0.4);
  const spX = spring(0, { k: 200, c: 20, eps: 0.01 });
  const spDeflect = spring(0, { k: 140, c: 16, eps: 0.01 });

  function drawScene(cx, defl, now) {
    const pts = [];
    for (let i = 0; i < N; i++) {
      const x = xStations[i], dist = Math.abs(x - cx);
      const falloff = Math.exp(-(dist * dist) / 140);
      const wave = 1.3 * Math.sin(now * 0.0028 - i * 0.42);
      const z = baseHeights[i] + wave - defl * falloff * elasticity;
      pts.push(P(x, 0, z));
      struts[i].setAttribute("d", seg(P(x, 0, BH + 0.2), P(x, 0, z)));
    }
    wirePath.setAttribute("d", smoothSpline(pts));

    let nearest = 0, minDist = 999;
    for (let i = 0; i < N; i++) {
      const d = Math.abs(xStations[i] - cx);
      if (d < minDist) { minDist = d; nearest = i; }
    }
    const calZ = baseHeights[nearest] - defl * elasticity;
    const w = (x, y, z) => P(cx + x, y, calZ + z);
    const topPts = cRing.map((q) => w(q.u, q.v, 2.5)), botPts = cRing.map((q) => w(q.u, q.v, -1.5));
    const hullPts = PX.hull ? PX.hull(topPts.concat(botPts)) : topPts;
    cSolid.sil.setAttribute("d", poly(hullPts));
    cSolid.cr.setAttribute("d", open(cIn.map((q) => w(q.u, q.v, 2.5))));
    plumbLine.setAttribute("d", seg(P(cx, 0, calZ - 1.5), P(cx, 0, BH + 0.4)));
    place(groundPip, P(cx, 0, BH + 0.6));
  }

  let active = false, userActive = false;

  function render(dt, now) {
    if (!userActive) {
      spX.t = 34 * Math.sin(now * 0.0016);
      spDeflect.t = 3.6;
    }
    stepS(spX, dt); stepS(spDeflect, dt);
    drawScene(spX.x, spDeflect.x, now);
    return true;
  }

  const B = register(stage, render);

  function setActive(on, targetX) {
    active = on;
    spX.t = clamp(targetX, -46, 46);
    spDeflect.t = on ? 4.5 : 0;
    cSolid.sil.classList.toggle("hi", on);
    plumbLine.classList.toggle("hi", on);
    groundPip.classList.toggle("dot", on);
    groundPip.classList.toggle("off", !on);
    restPip.classList.toggle("off", on);
    restPip.classList.toggle("dot", !on);

    if (on) {
      let nearest = 0, minD = 999;
      for (let i = 0; i < N; i++) {
        const d = Math.abs(xStations[i] - spX.t);
        if (d < minD) { minD = d; nearest = i; }
      }
      read.textContent = `node ${String(nearest + 1).padStart(2, "0")} · ${Math.round(baseHeights[nearest] * 10)}pt`;
    } else {
      read.textContent = "rest";
    }
    B.wake();
  }

  drawScene(0, 0, 0);

  bag.add(pointer(stage, {
    move: (p) => {
      userActive = true;
      const u = unproj(C, p[0], p[1], BH + 10);
      if (Math.abs(u[0]) > BW / 2 + 10 || Math.abs(u[1]) > BD / 2 + 10) {
        setActive(false, 0);
        return;
      }
      setActive(true, u[0]);
    },
    leave: () => { userActive = false; setActive(false, 0); },
  }));

  let kIdx = 11;
  bag.on(stage, "keydown", (e) => {
    if (e.key === "ArrowRight") { kIdx = clamp(kIdx + 1, 0, N - 1); setActive(true, xStations[kIdx]); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { kIdx = clamp(kIdx - 1, 0, N - 1); setActive(true, xStations[kIdx]); e.preventDefault(); }
    else if (e.key === "Escape") { kIdx = 11; userActive = false; setActive(false, 0); e.preventDefault(); }
  });

  bag.on(stage, "blur", () => { userActive = false; setActive(false, 0); });
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { elasticity = v; drawScene(spX.x, spDeflect.x, 0); },
    destroy: bag.dispose,
  };
}

parallax({
  name: "sparkline",
  means: "A 24-station trend wire between tension posts: horizontal scrubbing moves a read caliper that deflects the wire with dynamic drop pips.",
  rules: [1, 2, 4, 5, 7, 8, 9, 10],
  range: [0.6, 1.0, 1.6],
  tour: [[160, 160], [200, 150], [240, 160], null],
  mount,
});
