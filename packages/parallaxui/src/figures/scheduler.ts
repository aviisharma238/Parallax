import { Cam, circ, clamp, facing, fit, poly, prism, proj, rad, rings, seg, unproj, type Vec2 } from "../core/iso";
import { reducedMotion, spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";

/**
 * Scheduler: a tall clock pedestal with a rotating dial and a reciprocating
 * stamper arm that plunges down to stamp each job card passing beneath it on
 * the conveyor belt. Hovering slows the belt to inspect a job or the stamper.
 * The slider sets the belt speed multiplier.
 */

const BX0 = -48, BX1 = 56, BY0 = 8, BY1 = 30, BH = 4.5, S = 1.85;
const JOBS = 4, SPAN = BX1 - BX0 - 16, STAMP_X = -25;

export const TOUR: Tour = [[154, 134], [206, 178], [262, 206], null];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let speed = value, over = false, hoveredJob = -1, phase = 0;

  const C = Cam(45, 0.5, S);
  fit(C, [[BX0, -32, 0], [BX1, BY1, 0], [BX0, BY1, 56], [BX1, -32, 56]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [bR, bI] = rings(BX0, BY0, BX1, BY1, 5, 1.4);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, BH));
  mk("path", {
    class: "nf lo",
    d: Array.from({ length: 13 }, (_, k) => seg(P(BX0 + 8 + k * 7.5, BY0 + 3, BH + 0.05), P(BX0 + 8 + k * 7.5, BY1 - 3, BH + 0.05))).join(""),
  }, g);

  const [pBaseR, pBaseI] = rings(-40, -30, -10, -2, 3.5, 1.1);
  put(solid(g), prism(P, front, pBaseR, pBaseI, 0, 9));
  const tower = solid(g), [tR, tI] = rings(-37, -27, -13, -5, 3, 1.0);
  put(tower, prism(P, front, tR, tI, 9, 50));
  const [capR, capI] = rings(-40, -30, -10, -2, 3.5, 1.1);
  put(solid(g), prism(P, front, capR, capI, 50, 54));

  const dialC = circ(9.5, 32), cx = -25, zc = 35;
  mk("path", { class: "sil hi", d: poly(dialC.map((q): Vec2 => P(cx + q.u, -5, zc + q.v))) }, g);
  mk("path", {
    class: "nf lo",
    d: Array.from({ length: 12 }, (_, k) => {
      const a = (k / 12) * Math.PI * 2;
      return seg(P(cx + 6.5 * Math.cos(a), -5, zc + 6.5 * Math.sin(a)), P(cx + 8.5 * Math.cos(a), -5, zc + 8.5 * Math.sin(a)));
    }).join(""),
  }, g);
  const handMin = mk("path", { class: "nf hi" }, g), handHr = mk("path", { class: "nf sil" }, g);
  place(flatDot(g, C, 1.1, "dot"), P(cx, -5, zc));

  const jobs: Array<{ el: Solid; mark: SVGPathElement; pip: SVGEllipseElement; drawnX: number; drawnZ: number }> = Array.from({ length: JOBS }, () => ({
    el: solid(g),
    mark: mk("path", { class: "nf lo" }, g),
    pip: flatDot(g, C, 1.1, "dot off"),
    drawnX: NaN,
    drawnZ: NaN,
  }));

  // Articulated stamper arm + plunger head drawn ABOVE jobs so it stamps onto them
  const arm = solid(g), [armR, armI] = rings(STAMP_X - 4, -5, STAMP_X + 4, 21, 2, 0.7);
  const plunger = solid(g), [plR, plI] = [circ(4.5, 20).map((q) => ({ ...q, u: q.u + STAMP_X, v: q.v + 19 })), circ(3.5, 20).map((q) => ({ ...q, u: q.u + STAMP_X, v: q.v + 19 }))];

  function drawArm(drop: number) {
    const zArm = 21 - drop * 9.5;
    put(arm, prism(P, front, armR, armI, zArm, zArm + 4));
    put(plunger, prism(P, front, plR, plI, zArm - 3, zArm));
    const active = drop > 0.45;
    arm.sil.classList.toggle("hi", active);
    plunger.sil.classList.toggle("hi", active);
  }

  function drawJob(idx: number, u: number, stampDrop: number) {
    const x = BX0 + 10 + u * SPAN;
    const underStamp = Math.abs(x - STAMP_X) < 8 ? stampDrop : 0;
    const h = 5.5 - underStamp * 1.4;
    const j = jobs[idx];
    if (x === j.drawnX && h === j.drawnZ) return;
    j.drawnX = x; j.drawnZ = h;
    const [jr, ji] = rings(x - 6, 13, x + 6, 25, 2.2, 0.7);
    put(j.el, prism(P, front, jr, ji, BH, BH + h));
    const zt = BH + h;
    j.mark.setAttribute("d", seg(P(x - 3, 17, zt), P(x + 3, 17, zt)) + seg(P(x - 3, 21, zt), P(x + 1, 21, zt)));
    place(j.pip, P(x + 3.5, 22, zt + 0.2));
    const stamped = x > STAMP_X + 2;
    j.pip.classList.toggle("dot", stamped);
    j.pip.classList.toggle("off", !stamped);
  }

  function drawHands(deg: number) {
    const a1 = rad(deg), a2 = rad(deg * 0.25 - 40);
    handMin.setAttribute("d", seg(P(cx, -5, zc), P(cx + 6.5 * Math.cos(a1), -5, zc + 6.5 * Math.sin(a1))));
    handHr.setAttribute("d", seg(P(cx, -5, zc), P(cx + 4.5 * Math.cos(a2), -5, zc + 4.5 * Math.sin(a2))));
  }

  const spRate = spring(1, { k: 90, c: 16, eps: 0.01 });
  const spStamp = spring(0, { k: 240, c: 18, eps: 0.005 });
  let drawnDeg = NaN;

  const B = register(stage, (dt) => {
    spRate.t = over ? 0.12 : 1;
    const m1 = stepS(spRate, dt);
    if (!reducedMotion()) phase = (phase + dt * 0.16 * speed * spRate.x) % 1;
    let closest = Infinity;
    for (let i = 0; i < JOBS; i++) {
      const x = BX0 + 10 + ((phase + i / JOBS) % 1) * SPAN;
      closest = Math.min(closest, Math.abs(x - STAMP_X));
    }
    spStamp.t = closest < 5.5 ? 1 - closest / 5.5 : 0;
    const m2 = stepS(spStamp, dt);
    const deg = phase * 360;
    if (deg !== drawnDeg) { drawnDeg = deg; drawHands(deg); }
    for (let i = 0; i < JOBS; i++) drawJob(i, (phase + i / JOBS) % 1, spStamp.x);
    drawArm(spStamp.x);
    return m1 || m2 || !reducedMotion();
  });
  bag.add(B.unregister);

  function sync() {
    jobs.forEach((j, i) => j.el.sil.classList.toggle("hi", hoveredJob === i));
    tower.sil.classList.toggle("hi", !over || hoveredJob < 0);
    read.textContent = !over ? "rest" : hoveredJob >= 0 ? `job 0${hoveredJob + 1}` : "stamping";
    B.wake();
  }
  drawHands(0);
  for (let i = 0; i < JOBS; i++) drawJob(i, i / JOBS, 0);
  drawArm(0);
  sync();

  bag.add(pointer(stage, {
    move: (p) => {
      const [ux, uy] = unproj(C, p[0], p[1], BH + 3);
      over = ux >= BX0 - 10 && ux <= BX1 + 10 && uy >= -34 && uy <= BY1 + 10;
      if (!over || uy < 4) { hoveredJob = -1; sync(); return; }
      let best = -1, bd = 14;
      for (let i = 0; i < JOBS; i++) {
        const jx = BX0 + 10 + ((phase + i / JOBS) % 1) * SPAN;
        const d = Math.abs(ux - jx);
        if (d < bd) { bd = d; best = i; }
      }
      hoveredJob = best;
      sync();
    },
    leave: () => { over = false; hoveredJob = -1; sync(); },
  }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { speed = clamp(v, 0.3, 3); B.wake(); }, destroy: bag.dispose };
};
