/**
 * Cluster: seven container pods in a hexagonal rack. The pointer
 * targets a node, routing network traffic outward along bus tracks.
 * The slider drives the network transmission latency, in ms.
 *
 * Production finish: unified depth-sorted back-to-front rendering of all 7
 * pods, 32-sample canister hulls, full keyboard navigation (arrows cycle, Escape resets).
 */
const {
  Cam, clamp, facing, fit, flatDot, mk, open, place, pointer, poly,
  prism, proj, reflect, register, ringAt, rings, rrect, run, seg,
  solid, tdone, tset, tval, tween, disposer, put, unproj, circ, rad,
} = PX;

const R_ORB = 34, R_LEAD = 10, H_LEAD = 20, R_WORK = 7.5, H_WORK = 14;
const CH_W = 108, CH_H = 92, CH_R = 14, CH_CR = 2.4, LIFT = 22;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let stag = value;

  const C = Cam(45, 0.5, 2.05);
  fit(C, [[-CH_W / 2 - 6, -CH_H / 2 - 6, 0], [CH_W / 2 + 6, CH_H / 2 + 6, 0], [0, 0, H_LEAD + LIFT + 6]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const [cRing, cIn] = rings(-CH_W / 2, -CH_H / 2, CH_W / 2, CH_H / 2, CH_R, CH_CR);
  reflect(svg, g, P, front, cRing, 0, 12);
  const cSolid = solid(g);
  put(cSolid, prism(P, front, cRing, cIn, -4, 0));

  const busGrp = mk("g", {}, g);
  const busLines = [], busHi = [];
  for (let k = 0; k < 6; k++) {
    const ang = k * (Math.PI / 3);
    const p0 = P(0, 0, 1), p1 = P(R_ORB * Math.cos(ang), R_ORB * Math.sin(ang), 1);
    busLines.push(mk("path", { d: seg(p0, p1), class: "dash" }, busGrp));
    busHi.push(mk("path", { class: "nf hi" }, busGrp));
  }

  // Define all 7 nodes (coordinator 0 + 6 workers)
  const nodeDefs = [{ i: 0, cx: 0, cy: 0, r: R_LEAD, h0: H_LEAD, isLead: true, sum: 0 }];
  for (let k = 0; k < 6; k++) {
    const ang = k * (Math.PI / 3);
    const cx = R_ORB * Math.cos(ang), cy = R_ORB * Math.sin(ang);
    nodeDefs.push({ i: k + 1, cx, cy, r: R_WORK, h0: H_WORK, isLead: false, sum: cx + cy });
  }

  // Unified depth sort: back to front (ascending x + y)
  nodeDefs.sort((a, b) => a.sum - b.sum);

  const pods = [];
  const leadRing = circ(R_LEAD, 32), leadIn = circ(R_LEAD - 1.5, 32);
  const workRing = circ(R_WORK, 32), workIn = circ(R_WORK - 1.2, 32);

  for (const n of nodeDefs) {
    const grp = mk("g", {}, g), sld = solid(grp);
    const dt = flatDot(grp, C, n.isLead ? 1.2 : 1.0, n.isLead ? "dot" : "dot off");
    const ring = n.isLead ? leadRing : workRing;
    const inner = n.isLead ? leadIn : workIn;
    pods.push({
      i: n.i,
      cx: n.cx,
      cy: n.cy,
      h0: n.h0,
      ring,
      inner,
      solid: sld,
      dot: dt,
      lift: tween(0),
      drawn: NaN,
    });
  }

  function drawPod(p, lft) {
    const h = p.h0 + lft;
    if (h === p.drawn) return;
    p.drawn = h;
    const pRing = p.ring.map((q) => ({ u: p.cx + q.u, v: p.cy + q.v, nu: q.nu, nv: q.nv }));
    const pIn = p.inner.map((q) => ({ u: p.cx + q.u, v: p.cy + q.v, nu: q.nu, nv: q.nv }));
    put(p.solid, prism(P, front, pRing, pIn, 0, h));
    place(p.dot, P(p.cx, p.cy, h + 0.4));
  }

  function hit(pt) {
    const w = unproj(C, pt[0], pt[1], 0);
    if (Math.hypot(w[0], w[1]) <= R_LEAD + 4) return 0;
    for (let k = 0; k < 6; k++) {
      const ang = k * (Math.PI / 3);
      if (Math.hypot(w[0] - R_ORB * Math.cos(ang), w[1] - R_ORB * Math.sin(ang)) <= R_WORK + 5) return k + 1;
    }
    return -1;
  }

  const B = register(stage, (_dt, now) => {
    let moving = false;
    for (const p of pods) {
      const lft = tval(p.lift, now);
      drawPod(p, lft);
      if (!tdone(p.lift, now)) moving = true;
    }
    return moving;
  });
  bag.add(B.unregister);

  for (const p of pods) drawPod(p, 0);
  read.textContent = "rest";

  let active = -1;
  function setActive(next) {
    if (next === active) return;
    const now = performance.now();
    active = next;

    for (const p of pods) {
      const isTarget = p.i === next;
      let target = 0;
      if (next === 0) target = p.i === 0 ? LIFT : LIFT * 0.5;
      else if (next > 0) {
        if (p.i === next) target = LIFT;
        else if (p.i === 0) target = LIFT * 0.5;
        else {
          const diff = Math.min(Math.abs(p.i - next), 6 - Math.abs(p.i - next));
          if (diff === 1) target = LIFT * 0.35;
        }
      }
      const delay = next === 0 ? p.i * stag * 0.3 : isTarget ? 0 : stag * 0.5;
      tset(p.lift, target, now, delay);
      p.solid.sil.classList.toggle("hi", isTarget);
      p.dot.classList.toggle("dot", isTarget || (next < 0 && p.i === 0));
      p.dot.classList.toggle("off", !isTarget && !(next < 0 && p.i === 0));
    }

    for (let k = 0; k < 6; k++) {
      const ang = k * (Math.PI / 3);
      if (next === k + 1 || next === 0) busHi[k].setAttribute("d", seg(P(0, 0, 1), P(R_ORB * Math.cos(ang), R_ORB * Math.sin(ang), 1)));
      else busHi[k].setAttribute("d", "");
    }

    if (active === 0) read.textContent = "coordinator";
    else if (active > 0) read.textContent = `pod 0${active} · ok`;
    else read.textContent = "rest";
    B.wake();
  }

  bag.add(pointer(stage, { move: (p) => setActive(hit(p)), leave: () => setActive(-1) }));
  bag.on(stage, "keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { setActive(active < 0 ? 0 : (active + 1) % 7); e.preventDefault(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { setActive(active < 0 ? 6 : (active + 6) % 7); e.preventDefault(); }
    else if (e.key === "Escape") { setActive(-1); e.preventDefault(); }
  });
  bag.on(stage, "blur", () => setActive(-1));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { stag = v; }, destroy: bag.dispose };
}

parallax({
  name: "cluster",
  means: "Seven container pods in a hexagonal rack: the pointer targets a node, routing network traffic outward along bus tracks.",
  rules: [2, 4, 7, 8, 9, 10],
  range: [20, 50, 100],
  tour: [[165, 140], [200, 165], [235, 190], null],
  mount,
});
