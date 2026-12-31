import { Cam, clamp, facing, fit, hull, open, poly, prism, proj, ringAt, rings, rrect, run, seg, unproj, type Vec2 } from "../core/iso";
import { reducedMotion, spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Tour } from "../core/stage";

const BW = 118, BD = 34, BH = 6;
const HW = 60, HD = 46, H_TOP = 44, TW = 26, TD = 20, H_BOT = 20, CH_BOT = 14, LIFT = 12;

export const TOUR: Tour = [[165, 130], [200, 160], [235, 195], null];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let amp = value;

  const C = Cam(45, 0.5, 2.38);
  fit(C, [[-BW / 2 - 6, -BD / 2 - 6, 0], [BW / 2 + 6, BD / 2 + 6, 0], [-HW / 2, -HD / 2, H_TOP + LIFT + 6], [HW / 2, HD / 2, H_TOP + LIFT + 6]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [bRing, bIn] = rings(-BW / 2, -BD / 2, BW / 2, BD / 2, 6, 2.0);
  reflect(svg, g, P, front, bRing, 0, 10);
  put(solid(g), prism(P, front, bRing, bIn, 0, BH));

  mk("path", { class: "nf lo", d: seg(P(-BW / 2 + 6, 0, BH + 0.3), P(BW / 2 - 6, 0, BH + 0.3)) }, g);
  const SLAT_COUNT = 5;
  const slats = Array.from({ length: SLAT_COUNT }, () => mk("path", { class: "nf lo" }, g));
  mk("path", { class: "nf", d: seg(P(-BW / 2 + 4, -BD / 2 + 3, BH + 2), P(BW / 2 - 4, -BD / 2 + 3, BH + 2)) + seg(P(-BW / 2 + 4, BD / 2 - 3, BH + 2), P(BW / 2 - 4, BD / 2 - 3, BH + 2)) }, g);

  const struts = mk("path", { class: "dash" }, g);
  const hTopRing = rrect(-HW / 2, -HD / 2, HW / 2, HD / 2, 5, 12);
  const hTopIn = rrect(-HW / 2 + 2.2, -HD / 2 + 2.2, HW / 2 - 2.2, HD / 2 - 2.2, 3.5, 12);
  const hBotRing = rrect(-TW / 2, -TD / 2, TW / 2, TD / 2, 3, 12);
  const hGrp = mk("g", {}, g), hSolid = solid(hGrp);

  const [cRing, cIn] = rings(-TW / 2, -TD / 2, TW / 2, TD / 2, 3, 1.0);
  const cSolid = solid(hGrp);
  const baffles = [mk("path", { class: "nf lo" }, hGrp), mk("path", { class: "nf lo" }, hGrp), mk("path", { class: "nf lo" }, hGrp)];
  const zeroPip = flatDot(hGrp, C, 1.1, "dot");

  const spTilt = spring(0, { k: 110, c: 16, eps: 0.001 });
  const spLift = spring(0, { k: 100, c: 15, eps: 0.01 });
  let drawnT = NaN, drawnL = NaN;

  function drawHopper(tilt: number, lft: number) {
    if (tilt === drawnT && lft === drawnL) return;
    drawnT = tilt; drawnL = lft;
    const zTop = H_TOP + lft, zBot = H_BOT + lft, zChBot = CH_BOT + lft;
    const topPts = ringAt(P, hTopRing, zTop), botPts = ringAt(P, hBotRing, zBot);
    // Honest tapered convex hull (no twisted reverse concatenation!)
    hSolid.sil.setAttribute("d", poly(hull(topPts.concat(botPts))));
    hSolid.cr.setAttribute("d", open(ringAt(P, run(hTopIn, front), zTop)));
    put(cSolid, prism(P, front, cRing, cIn, zChBot, zBot));
    place(zeroPip, P(0, TD / 2 + 0.5, (zBot + zChBot) / 2));

    struts.setAttribute("d",
      seg(P(-HW / 2 + 3, -HD / 2 + 3, BH), P(-HW / 2 + 3, -HD / 2 + 3, zTop - 2)) +
      seg(P(HW / 2 - 3, -HD / 2 + 3, BH), P(HW / 2 - 3, -HD / 2 + 3, zTop - 2)) +
      seg(P(-HW / 2 + 3, HD / 2 - 3, BH), P(-HW / 2 + 3, HD / 2 - 3, zTop - 2)) +
      seg(P(HW / 2 - 3, HD / 2 - 3, BH), P(HW / 2 - 3, HD / 2 - 3, zTop - 2)),
    );

    const bSpacing = HW / 4, angle = (tilt * Math.PI) / 180;
    for (let i = 0; i < 3; i++) {
      const bx = -HW / 2 + (i + 1) * bSpacing;
      baffles[i].setAttribute("d", seg(P(bx, -11 * Math.cos(angle), zTop - 2.5 - 5 * Math.sin(angle)), P(bx, 11 * Math.cos(angle), zTop - 2.5 + 5 * Math.sin(angle))));
    }
  }

  function drawSlats(now: number) {
    const runSpan = BW - 12, shift = reducedMotion() ? 0 : now * 0.032;
    for (let i = 0; i < SLAT_COUNT; i++) {
      const sx = -BW / 2 + 6 + ((shift + i * (runSpan / SLAT_COUNT)) % runSpan);
      slats[i].setAttribute("d", seg(P(sx, -BD / 2 + 5, BH + 0.3), P(sx, BD / 2 - 5, BH + 0.3)));
    }
  }

  const B = register(stage, (dt, now) => {
    drawSlats(now);
    const m1 = stepS(spTilt, dt), m2 = stepS(spLift, dt);
    drawHopper(spTilt.x, spLift.x);
    return m1 || m2 || !reducedMotion();
  });
  bag.add(B.unregister);

  drawSlats(0);
  drawHopper(0, 0);
  read.textContent = "rest";

  function hit(pt: Vec2) {
    const w = unproj(C, pt[0], pt[1], H_TOP);
    if (Math.abs(w[0]) <= HW / 2 + 5 && Math.abs(w[1]) <= HD / 2 + 5) return 1;
    const wb = unproj(C, pt[0], pt[1], 0);
    return Math.abs(wb[0]) <= BW / 2 && Math.abs(wb[1]) <= BD / 2 ? 2 : 0;
  }

  function setMode(target: number, tiltVal = 0) {
    spTilt.t = target === 1 ? tiltVal : 0;
    spLift.t = target === 1 ? LIFT : target === 2 ? LIFT * 0.45 : 0;
    hSolid.sil.classList.toggle("hi", target === 1);
    cSolid.sil.classList.toggle("hi", target === 2);
    zeroPip.classList.toggle("dot", target !== 1);
    zeroPip.classList.toggle("off", target === 1);
    read.textContent = target === 1 ? "hopper · 0" : target === 2 ? "chute · 0" : "rest";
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
    const ke = e as KeyboardEvent;
    if (ke.key === "ArrowDown" || ke.key === "ArrowUp") { hState = hState === 1 ? 2 : 1; setMode(hState); ke.preventDefault(); }
    else if (ke.key === "ArrowRight") { setMode(1, amp * 0.7); ke.preventDefault(); }
    else if (ke.key === "ArrowLeft") { setMode(1, -amp * 0.7); ke.preventDefault(); }
    else if (ke.key === "Escape") { hState = 0; setMode(0); ke.preventDefault(); }
  });
  bag.on(stage, "blur", () => { hState = 0; setMode(0); });
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { amp = v; }, destroy: bag.dispose };
};
