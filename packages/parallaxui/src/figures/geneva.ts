import { circ, Cam, clamp, facing, fit, poly, prism, proj, rings, seg, unproj, type Ring, type Vec2 } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Tour } from "../core/stage";

const RD = 20, RS = 27, DIST = 46, PIN_R = 14;
const CH_W = 112, CH_H = 74, CH_R = 14, CH_CR = 2.4, LIFT = 8;

export const TOUR: Tour = [[150, 150], [200, 175], [250, 150], null];

/** Generates the 6-slot Maltese-cross Geneva star wheel outline at angle phi. */
function starRing(cx: number, rOut: number, rSlot: number, phi: number): [Ring, Ring] {
  const out: Ring = [], inn: Ring = [], steps = 6 * 12;
  for (let i = 0; i < steps; i++) {
    const u = i / steps, a = phi + u * Math.PI * 2;
    const slotPhase = ((u * 6) % 1);
    // Narrow deep radial slot at the start of each 1/6 sector
    const dip = slotPhase < 0.16 ? Math.sin((slotPhase / 0.16) * Math.PI) : 0;
    const r = rOut - dip * (rOut - rSlot);
    const ca = Math.cos(a), sa = Math.sin(a);
    out.push({ u: cx + r * ca, v: r * sa, nu: ca, nv: sa });
    inn.push({ u: cx + (r - 1.6) * ca, v: (r - 1.6) * sa, nu: ca, nv: sa });
  }
  return [out, inn];
}

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let sens = value;
  const C = Cam(45, 0.5, 2.38);
  fit(C, [[-CH_W / 2 - 6, -CH_H / 2 - 6, 0], [CH_W / 2 + 6, CH_H / 2 + 6, 0], [-CH_W / 2, -CH_H / 2, 34], [CH_W / 2, CH_H / 2, 34]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [cRing, cIn] = rings(-CH_W / 2, -CH_H / 2, CH_W / 2, CH_H / 2, CH_R, CH_CR);
  reflect(svg, g, P, front, cRing, 0, 10);
  put(solid(g), prism(P, front, cRing, cIn, -5, 0));

  const dGrp = mk("g", {}, g), dSolid = solid(dGrp);
  const dCrescent = mk("path", { class: "nf lo" }, dGrp);
  const pinDot = flatDot(dGrp, C, 1.5, "dot"), dHub = flatDot(dGrp, C, 1.1, "dot off");

  const sGrp = mk("g", {}, g), sSolid = solid(sGrp);
  const sHub = flatDot(sGrp, C, 1.3, "dot off");

  const dRing = circ(RD, 48).map((q) => ({ ...q, u: q.u - DIST / 2 }));
  const dIn = circ(RD - 1.8, 48).map((q) => ({ ...q, u: q.u - DIST / 2 }));

  const spRot = spring(0, { k: 95, c: 16, eps: 0.002 });
  const spLift = spring(0, { k: 120, c: 16, eps: 0.01 });
  let drawnR = NaN, drawnL = NaN;

  function drawMechanisms(theta: number, lft: number) {
    if (theta === drawnR && lft === drawnL) return;
    drawnR = theta; drawnL = lft;
    const zBase = lft, zTop = zBase + 5.5;
    put(dSolid, prism(P, front, dRing, dIn, zBase, zTop));
    dCrescent.setAttribute("d", poly(circ(11, 24).map((q): Vec2 => P(-DIST / 2 + q.u, q.v, zTop + 0.2))));
    place(pinDot, P(-DIST / 2 + PIN_R * Math.cos(theta), PIN_R * Math.sin(theta), zTop + 1.0));
    place(dHub, P(-DIST / 2, 0, zTop + 0.4));

    // Smooth Geneva indexing curve: star wheel advances 60 deg while pin sweeps the slot arc
    const turn = theta / (Math.PI * 2), cycle = turn - Math.floor(turn), stepIdx = Math.floor(turn);
    let phi = stepIdx * (Math.PI / 3);
    if (cycle > 0.35 && cycle < 0.65) phi += (0.5 - 0.5 * Math.cos(((cycle - 0.35) / 0.3) * Math.PI)) * (Math.PI / 3);
    else if (cycle >= 0.65) phi += Math.PI / 3;

    const [sr, si] = starRing(DIST / 2, RS, 12, phi);
    put(sSolid, prism(P, front, sr, si, zBase, zBase + 4.8));
    place(sHub, P(DIST / 2, 0, zBase + 5.2));
  }

  const B = register(stage, (dt) => {
    const m1 = stepS(spRot, dt), m2 = stepS(spLift, dt);
    drawMechanisms(spRot.x, spLift.x);
    return m1 || m2;
  });
  bag.add(B.unregister);

  const shortest = (from: number, to: number) => from + ((((to - from) % (Math.PI * 2)) + Math.PI * 3) % (Math.PI * 2) - Math.PI);

  function sync(active: boolean) {
    spLift.t = active ? LIFT : 0;
    dSolid.sil.classList.toggle("hi", !active);
    sSolid.sil.classList.toggle("hi", active);
    sHub.classList.toggle("dot", active);
    sHub.classList.toggle("off", !active);
    const slot = (((Math.round(spRot.t / (Math.PI * 2)) % 6) + 6) % 6) + 1;
    read.textContent = active ? `slot ${slot} / 6` : "rest";
    B.wake();
  }
  drawMechanisms(0, 0);
  sync(false);

  bag.add(pointer(stage, {
    move: (pt) => {
      const w = unproj(C, pt[0], pt[1], 0);
      if (Math.abs(w[0]) > CH_W / 2 + 8 || Math.abs(w[1]) > CH_H / 2 + 8) { sync(false); return; }
      const ang = Math.atan2(w[1], w[0] + DIST / 2);
      spRot.t = shortest(spRot.x, ang * clamp(sens, 0.5, 2.2));
      sync(true);
    },
    leave: () => sync(false),
  }));

  bag.on(stage, "keydown", (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key === "ArrowRight" || ke.key === "ArrowUp") { spRot.t += Math.PI * 2; sync(true); ke.preventDefault(); }
    else if (ke.key === "ArrowLeft" || ke.key === "ArrowDown") { spRot.t -= Math.PI * 2; sync(true); ke.preventDefault(); }
    else if (ke.key === "Escape") { sync(false); ke.preventDefault(); }
  });
  bag.on(stage, "blur", () => sync(false));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { sens = v; }, destroy: bag.dispose };
};
