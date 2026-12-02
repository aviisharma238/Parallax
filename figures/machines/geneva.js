/**
 * Geneva: a six-slotted star wheel and drive rotor. Moving across spins
 * the rotor; each complete revolution indexes the star wheel one step
 * with a mechanical detent. The slider drives rotor sensitivity.
 *
 * Production finish: 48-sample high-definition circles, exact hull silhouettes,
 * full keyboard navigation (arrow keys index detents, Escape resets).
 */
const {
  Cam, clamp, facing, fit, flatDot, mk, open, place, pointer, poly,
  prism, proj, reflect, register, ringAt, rings, rrect, run, seg,
  solid, spring, stepS, disposer, put, unproj, circ, rad,
} = PX;

const RD = 22, RS = 26, DIST = 46, PIN_R = 15;
const CH_W = 112, CH_H = 74, CH_R = 14, CH_CR = 2.4, LIFT = 9;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let sens = value;
  const C = Cam(45, 0.5, 2.42);
  fit(C, [[-CH_W / 2 - 6, -CH_H / 2 - 6, 0], [CH_W / 2 + 6, CH_H / 2 + 6, 0], [-CH_W / 2, -CH_H / 2, 34], [CH_W / 2, CH_H / 2, 34]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const [cRing, cIn] = rings(-CH_W / 2, -CH_H / 2, CH_W / 2, CH_H / 2, CH_R, CH_CR);
  reflect(svg, g, P, front, cRing, 0, 10);
  const cSolid = solid(g);
  put(cSolid, prism(P, front, cRing, cIn, -5, 0));

  const dGrp = mk("g", {}, g), dSolid = solid(dGrp);
  const dCutouts = [mk("path", { class: "nf lo" }, dGrp), mk("path", { class: "nf lo" }, dGrp)];
  const pinDot = flatDot(dGrp, C, 1.2, "dot off"), dHub = flatDot(dGrp, C, 1.0, "dot off");

  const sGrp = mk("g", {}, g), sSolid = solid(sGrp);
  const sSlots = Array.from({ length: 6 }, () => mk("path", { class: "nf lo" }, sGrp));
  const sHub = flatDot(sGrp, C, 1.2, "dot");

  // 48-sample pristine high-definition rings
  const rotorRing = circ(RD, 48), rotorIn = circ(RD - 2.0, 48);
  const starRing = circ(RS, 48), starIn = circ(RS - 2.0, 48);

  // Offset rings for prism positioning
  const dRing = rotorRing.map((q) => ({ u: q.u - DIST / 2, v: q.v, nu: q.nu, nv: q.nv }));
  const dIn = rotorIn.map((q) => ({ u: q.u - DIST / 2, v: q.v, nu: q.nu, nv: q.nv }));
  const sRing = starRing.map((q) => ({ u: q.u + DIST / 2, v: q.v, nu: q.nu, nv: q.nv }));
  const sIn = starIn.map((q) => ({ u: q.u + DIST / 2, v: q.v, nu: q.nu, nv: q.nv }));

  const spRot = spring(0.5, { k: 90, c: 15, eps: 0.001 });
  const spLift = spring(0, { k: 110, c: 15, eps: 0.01 });

  function drawMechanisms(theta, lft) {
    const zBase = lft, zTop = zBase + 5.5;

    // 1. Pristine Driver Rotor using prism with exact convex hull
    put(dSolid, prism(P, front, dRing, dIn, zBase, zTop));

    for (let c = 0; c < 2; c++) {
      const a = theta + c * Math.PI + Math.PI / 2;
      dCutouts[c].setAttribute("d", seg(P(-DIST / 2 + 5 * Math.cos(a), 5 * Math.sin(a), zTop + 0.3), P(-DIST / 2 + 14 * Math.cos(a), 14 * Math.sin(a), zTop + 0.3)));
    }
    const px = -DIST / 2 + PIN_R * Math.cos(theta), py = PIN_R * Math.sin(theta);
    place(pinDot, P(px, py, zTop + 1.2));
    place(dHub, P(-DIST / 2, 0, zTop + 0.5));

    // 2. Geneva Kinematics
    const turn = theta / (Math.PI * 2), cycle = turn - Math.floor(turn), stepIdx = Math.floor(turn);
    let phi = stepIdx * (Math.PI / 3);
    if (cycle > 0.35 && cycle < 0.65) phi += (0.5 - 0.5 * Math.cos(((cycle - 0.35) / 0.3) * Math.PI)) * (Math.PI / 3);
    else if (cycle >= 0.65) phi += Math.PI / 3;

    // 3. Pristine Star Wheel using prism with exact convex hull
    const sZTop = zBase + 4.8;
    put(sSolid, prism(P, front, sRing, sIn, zBase, sZTop));
    place(sHub, P(DIST / 2, 0, sZTop + 0.5));

    for (let k = 0; k < 6; k++) {
      const ang = phi + k * (Math.PI / 3);
      sSlots[k].setAttribute("d", seg(P(DIST / 2 + 6 * Math.cos(ang), 6 * Math.sin(ang), sZTop + 0.3), P(DIST / 2 + (RS - 2) * Math.cos(ang), (RS - 2) * Math.sin(ang), sZTop + 0.3)));
    }
    return Math.floor(turn) % 6;
  }

  function hit(pt) {
    const w = unproj(C, pt[0], pt[1], 0);
    if (Math.hypot(w[0] - (-DIST / 2), w[1]) <= RD + 8) return 1;
    if (Math.hypot(w[0] - (DIST / 2), w[1]) <= RS + 8) return 2;
    return 0;
  }

  const B = register(stage, (dt) => {
    let moving = stepS(spRot, dt) || stepS(spLift, dt);
    drawMechanisms(spRot.x, spLift.x);
    return moving;
  });
  bag.add(B.unregister);

  drawMechanisms(0.5, 0);
  read.textContent = "rest";

  function stepToSlot(delta) {
    spRot.t = spRot.x + delta * (Math.PI * 2);
    spLift.t = LIFT;
    dSolid.sil.classList.add("hi");
    sSolid.sil.classList.add("hi");
    pinDot.classList.remove("off");
    pinDot.classList.add("dot");
    const slot = ((Math.floor(spRot.t / (Math.PI * 2)) % 6) + 6) % 6;
    read.textContent = `slot ${slot + 1} / 6`;
    B.wake();
  }

  function handleMove(pt) {
    if (hit(pt) > 0) {
      const w = unproj(C, pt[0], pt[1], 0);
      const ang = Math.atan2(w[1], w[0] - (-DIST / 2)) + Math.PI;
      spRot.t = spRot.x + clamp((ang - (spRot.x % (Math.PI * 2))) * sens, -2.4, 2.4);
      spLift.t = LIFT;
      dSolid.sil.classList.add("hi");
      sSolid.sil.classList.add("hi");
      pinDot.classList.remove("off");
      pinDot.classList.add("dot");
      const slot = ((Math.floor(spRot.x / (Math.PI * 2)) % 6) + 6) % 6;
      read.textContent = `slot ${slot + 1} / 6`;
    } else handleLeave();
    B.wake();
  }

  function handleLeave() {
    spLift.t = 0;
    dSolid.sil.classList.remove("hi");
    sSolid.sil.classList.remove("hi");
    pinDot.classList.remove("dot");
    pinDot.classList.add("off");
    read.textContent = "rest";
    B.wake();
  }

  bag.add(pointer(stage, { move: handleMove, leave: handleLeave }));
  bag.on(stage, "keydown", (e) => {
    if (e.key === "ArrowRight" || e.key === "ArrowUp") { stepToSlot(1); e.preventDefault(); }
    else if (e.key === "ArrowLeft" || e.key === "ArrowDown") { stepToSlot(-1); e.preventDefault(); }
    else if (e.key === "Escape") { handleLeave(); e.preventDefault(); }
  });
  bag.on(stage, "blur", handleLeave);
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { sens = v; }, destroy: bag.dispose };
}

parallax({
  name: "geneva",
  means: "A Geneva drive indexer: the pointer spins the rotor, advancing the star wheel one slotted notch with tactile detents.",
  rules: [5, 8, 9, 10],
  range: [0.4, 1.0, 2.2],
  tour: [[150, 150], [200, 175], [250, 150], null],
  mount,
});
