/**
 * Hopper: an industrial intake hopper over a bare conveyor runway.
 * The pointer lifts the hopper and stirs the intake baffles, but the
 * belt runway below stays empty. The slider drives baffle vane swing.
 *
 * Production finish: full keyboard navigation (arrow keys tilt vanes
 * and inspect chute, Escape resets), memory-safe disposer.
 */
const {
  Cam, clamp, facing, fit, flatDot, mk, open, place, pointer, poly,
  prism, proj, reflect, register, ringAt, rings, rrect, run, seg,
  solid, spring, stepS, disposer, put, unproj,
} = PX;

const BW = 118, BD = 34, BH = 6;
const HW = 60, HD = 46, H_TOP = 44, TW = 26, TD = 20, H_BOT = 20, CH_BOT = 14, LIFT = 12;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let amp = value;

  const C = Cam(45, 0.5, 2.38);
  fit(C, [[-BW / 2 - 6, -BD / 2 - 6, 0], [BW / 2 + 6, BD / 2 + 6, 0], [-HW / 2, -HD / 2, H_TOP + LIFT + 6], [HW / 2, HD / 2, H_TOP + LIFT + 6]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const [bRing, bIn] = rings(-BW / 2, -BD / 2, BW / 2, BD / 2, 6, 2.0);
  reflect(svg, g, P, front, bRing, 0, 10);
  const bSolid = solid(g);
  put(bSolid, prism(P, front, bRing, bIn, 0, BH));

  const beltSeam = mk("path", { class: "nf lo" }, g);
  beltSeam.setAttribute("d", seg(P(-BW / 2 + 6, 0, BH + 0.3), P(BW / 2 - 6, 0, BH + 0.3)));
  const SLAT_COUNT = 5;
  const slats = Array.from({ length: SLAT_COUNT }, () => mk("path", { class: "nf lo" }, g));
  const rail1 = mk("path", { class: "nf" }, g);
  rail1.setAttribute("d", seg(P(-BW / 2 + 4, -BD / 2 + 3, BH + 2), P(BW / 2 - 4, -BD / 2 + 3, BH + 2)));
  const rail2 = mk("path", { class: "nf" }, g);
  rail2.setAttribute("d", seg(P(-BW / 2 + 4, BD / 2 - 3, BH + 2), P(BW / 2 - 4, BD / 2 - 3, BH + 2)));

  const struts = mk("path", { class: "dash" }, g);
  const hTopRing = rrect(-HW / 2, -HD / 2, HW / 2, HD / 2, 5, 12);
  const hBotRing = rrect(-TW / 2, -TD / 2, TW / 2, TD / 2, 3, 12);
  const hGrp = mk("g", {}, g), hSolid = solid(hGrp);

  const [cRing, cIn] = rings(-TW / 2, -TD / 2, TW / 2, TD / 2, 3, 1.0);
  const cSolid = solid(hGrp);
  const baffles = [mk("path", { class: "nf" }, hGrp), mk("path", { class: "nf" }, hGrp), mk("path", { class: "nf" }, hGrp)];
  const zeroPip = flatDot(hGrp, C, 1.1, "dot");

  const spTilt = spring(0, { k: 110, c: 16, eps: 0.001 });
  const spLift = spring(0, { k: 100, c: 15, eps: 0.01 });

  function drawHopper(tilt, lft) {
    const zTop = H_TOP + lft, zBot = H_BOT + lft, zChBot = CH_BOT + lft;
    const topPts = ringAt(P, hTopRing, zTop), botPts = ringAt(P, hBotRing, zBot);
    hSolid.sil.setAttribute("d", poly(topPts.concat(botPts.reverse())));
    hSolid.cr.setAttribute("d", open(ringAt(P, hTopRing, zTop)));
    put(cSolid, prism(P, front, cRing, cIn, zChBot, zBot));
    place(zeroPip, P(0, TD / 2 + 0.5, (zBot + zChBot) / 2));

    struts.setAttribute("d",
      seg(P(-HW / 2 + 2, -HD / 2 + 2, BH), P(-HW / 2 + 2, -HD / 2 + 2, zTop - 2)) +
      seg(P(HW / 2 - 2, -HD / 2 + 2, BH), P(HW / 2 - 2, -HD / 2 + 2, zTop - 2)) +
      seg(P(-HW / 2 + 2, HD / 2 - 2, BH), P(-HW / 2 + 2, HD / 2 - 2, zTop - 2)) +
      seg(P(HW / 2 - 2, HD / 2 - 2, BH), P(HW / 2 - 2, HD / 2 - 2, zTop - 2))
    );

    const bSpacing = HW / 4;
    for (let i = 0; i < 3; i++) {
      const bx = -HW / 2 + (i + 1) * bSpacing;
      const angle = (tilt * Math.PI) / 180;
      baffles[i].setAttribute("d", seg(P(bx, -9 * Math.cos(angle), zTop - 2 - 7 * Math.sin(angle)), P(bx, 9 * Math.cos(angle), zTop - 2 + 7 * Math.sin(angle))));
    }
  }

  function hit(pt) {
    const w = unproj(C, pt[0], pt[1], H_TOP);
    if (Math.abs(w[0]) <= HW / 2 + 5 && Math.abs(w[1]) <= HD / 2 + 5) return 1;
    const wb = unproj(C, pt[0], pt[1], 0);
    return Math.abs(wb[0]) <= BW / 2 && Math.abs(wb[1]) <= BD / 2 ? 2 : 0;
  }

  let curTarget = 0;

  const B = register(stage, (dt, now) => {
    // Continuous empty conveyor belt runway
    const runSpan = BW - 12;
    for (let i = 0; i < SLAT_COUNT; i++) {
      const sx = -BW / 2 + 6 + (((now * 0.038) + i * (runSpan / SLAT_COUNT)) % runSpan);
      slats[i].setAttribute("d", seg(P(sx, -BD / 2 + 5, BH + 0.3), P(sx, BD / 2 - 5, BH + 0.3)));
    }
    if (curTarget === 0) {
      spTilt.t = 6 * Math.sin(now * 0.0022);
    }
    stepS(spTilt, dt); stepS(spLift, dt);
    drawHopper(spTilt.x, spLift.x);
    return true; // Keep industrial runway running
  });
  bag.add(B.unregister);

  drawHopper(0, 0);
  read.textContent = "rest";

  function setMode(target, tiltVal = 0) {
    curTarget = target;
    if (target === 1) {
      spTilt.t = tiltVal; spLift.t = LIFT;
      hSolid.sil.classList.add("hi"); cSolid.sil.classList.remove("hi");
      zeroPip.classList.remove("dot"); zeroPip.classList.add("off");
      read.textContent = "hopper · 0";
    } else if (target === 2) {
      spTilt.t = 0; spLift.t = LIFT * 0.4;
      hSolid.sil.classList.remove("hi"); cSolid.sil.classList.add("hi");
      zeroPip.classList.add("dot"); zeroPip.classList.remove("off");
      read.textContent = "chute · 0";
    } else {
      spTilt.t = 0; spLift.t = 0;
      hSolid.sil.classList.remove("hi"); cSolid.sil.classList.remove("hi");
      zeroPip.classList.add("dot"); zeroPip.classList.remove("off");
      read.textContent = "rest";
    }
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (pt) => {
      const target = hit(pt);
      if (target === 1) {
        const w = unproj(C, pt[0], pt[1], H_TOP);
        setMode(1, clamp((w[1] / (HD / 2)) * amp, -amp, amp));
      } else setMode(target);
    },
    leave: () => setMode(0),
  }));

  let hState = 0;
  bag.on(stage, "keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowUp") { hState = hState === 1 ? 2 : 1; setMode(hState); e.preventDefault(); }
    else if (e.key === "ArrowRight") { setMode(1, amp * 0.7); e.preventDefault(); }
    else if (e.key === "ArrowLeft") { setMode(1, -amp * 0.7); e.preventDefault(); }
    else if (e.key === "Escape") { hState = 0; setMode(0); e.preventDefault(); }
  });
  bag.on(stage, "blur", () => { hState = 0; setMode(0); });
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { amp = v; }, destroy: bag.dispose };
}

parallax({
  name: "hopper",
  means: "An intake hopper over a bare conveyor: the pointer stirs the intake baffles, but the belt runway below stays empty.",
  rules: [5, 7, 8, 9, 10],
  range: [12, 28, 45],
  tour: [[165, 130], [200, 160], [235, 195], null],
  mount,
});
