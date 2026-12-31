import { Cam, circ, clamp, facing, fit, poly, prism, proj, rad, rings, seg, unproj, type Ring, type Vec2 } from "../core/iso";
import { reducedMotion, spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";

/**
 * Cron: a twelve-tooth escapement wheel meshing with a rocking pawl above a
 * chute of four task blocks. The wheel advances on rhythmic detents; hovering
 * slows and inspects the tooth under the pointer. The slider sets the tick
 * rate multiplier.
 */

const N = 12, R_W = 28, BH = 5, WH = 4.5, S = 1.95;
const W = 94, D = 66;

export const TOUR: Tour = [[148, 142], [200, 166], [248, 198], null];

type Job = { ring: Ring; inner: Ring; el: Solid; sp: ReturnType<typeof spring>; drawn: number };

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let speed = value, over = false, held = -1, accum = 0, stepIdx = 0;

  const C = Cam(45, 0.5, S);
  fit(C, [[-W / 2, -D / 2, 0], [W / 2, D / 2, 0], [-W / 2, D / 2, BH + 22], [W / 2, -D / 2, BH + 22]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const flat = (pts: readonly Vec2[], z: number) => poly(pts.map(([x, y]) => P(x, y, z)));

  const [bR, bI] = rings(-W / 2, -D / 2, W / 2, D / 2, 6, 1.5);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, BH));

  const cx = -12, cy = 0, zWheel = BH + 4;
  const wheelBack = mk("path", { class: "lo" }, g), wheelFace = mk("path", { class: "sil" }, g);
  const wheelSpokes = mk("path", { class: "nf lo" }, g);
  const hub = solid(g), [hR, hI] = [circ(7, 20).map((q) => ({ ...q, u: q.u + cx, v: q.v + cy })), circ(5.5, 20).map((q) => ({ ...q, u: q.u + cx, v: q.v + cy }))];
  put(hub, prism(P, front, hR, hI, zWheel, zWheel + WH + 2));

  const pawl = mk("path", { class: "sil" }, g);
  const pips = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2, p = flatDot(g, C, 1.1, "dot off");
    place(p, P(cx + (R_W + 6) * Math.cos(a), cy + (R_W + 6) * Math.sin(a), BH + 0.2));
    return p;
  });

  const jobs: Job[] = Array.from({ length: 4 }, (_, i) => {
    const y = (i - 1.5) * 13, [ring, inner] = rings(24, y - 4.5, 38, y + 4.5, 1.6, 0.5);
    return { ring, inner, el: solid(g), sp: spring(BH + 1.5), drawn: NaN };
  });

  const spAng = spring(0, { k: 180, c: 20, eps: 0.05 });
  const spPawl = spring(0, { k: 220, c: 18, eps: 0.05 });
  let drawnA = NaN, drawnP = NaN;

  function wheelPts(deg: number): Vec2[] {
    const pts: Vec2[] = [];
    for (let i = 0; i < N * 2; i++) {
      const a = rad(deg) + (i / (N * 2)) * Math.PI * 2;
      const r = i % 2 === 0 ? R_W : R_W - 4.5;
      pts.push([cx + r * Math.cos(a), cy + r * Math.sin(a)]);
    }
    return pts;
  }

  function drawWheel(deg: number, pDeg: number) {
    if (deg !== drawnA) {
      drawnA = deg;
      const pts = wheelPts(deg);
      wheelBack.setAttribute("d", flat(pts, zWheel));
      wheelFace.setAttribute("d", flat(pts, zWheel + WH));
      let sd = "";
      for (let i = 0; i < 6; i++) {
        const a = rad(deg) + (i / 6) * Math.PI * 2;
        sd += seg(P(cx + 7 * Math.cos(a), cy + 7 * Math.sin(a), zWheel + WH), P(cx + (R_W - 6) * Math.cos(a), cy + (R_W - 6) * Math.sin(a), zWheel + WH));
      }
      wheelSpokes.setAttribute("d", sd);
    }
    if (pDeg !== drawnP) {
      drawnP = pDeg;
      const a = rad(pDeg), px = cx + R_W + 4, py = cy - 12;
      const arm: Vec2[] = [[px, py - 12], [px + 3, py - 12], [px + 3 - Math.sin(a) * 14, py + Math.cos(a) * 14], [px - 3 - Math.sin(a) * 14, py + Math.cos(a) * 14]];
      pawl.setAttribute("d", flat(arm, zWheel + WH + 0.5));
    }
  }

  const B = register(stage, (dt) => {
    if (!over && !reducedMotion()) {
      accum += dt * speed;
      if (accum >= 0.85) {
        accum = 0;
        stepIdx = (stepIdx + 1) % N;
        spAng.t = stepIdx * (360 / N);
        spPawl.v = 120;
        syncLabels();
      }
    }
    const m1 = stepS(spAng, dt), m2 = stepS(spPawl, dt);
    drawWheel(spAng.x, spPawl.x);
    let m3 = false;
    jobs.forEach((j, i) => {
      const active = (over && held >= 0 ? held : stepIdx) % 4 === i;
      j.sp.t = active ? BH + 8 : BH + 2;
      if (stepS(j.sp, dt)) m3 = true;
      if (j.sp.x !== j.drawn) { j.drawn = j.sp.x; put(j.el, prism(P, front, j.ring, j.inner, BH, j.sp.x)); }
    });
    return m1 || m2 || m3 || (!over && !reducedMotion());
  });
  bag.add(B.unregister);

  function syncLabels() {
    const active = over && held >= 0 ? held : stepIdx;
    pips.forEach((p, i) => { p.classList.toggle("dot", i === active); p.classList.toggle("off", i !== active); });
    jobs.forEach((j, i) => j.el.sil.classList.toggle("hi", i === active % 4));
    wheelFace.classList.toggle("hi", !over);
    pawl.classList.toggle("hi", over);
    read.textContent = over && held >= 0 ? `hold ${String(held + 1).padStart(2, "0")}` : "rest";
  }
  drawWheel(0, 0);
  syncLabels();

  bag.add(pointer(stage, {
    move: (p) => {
      const [ux, uy] = unproj(C, p[0], p[1], zWheel);
      if (Math.abs(ux) > W / 2 + 8 || Math.abs(uy) > D / 2 + 8) { over = false; held = -1; syncLabels(); B.wake(); return; }
      over = true;
      const a = (((Math.atan2(uy - cy, ux - cx) * 180) / Math.PI) + 360) % 360;
      held = Math.round(a / (360 / N)) % N;
      spAng.t = held * (360 / N);
      syncLabels();
      B.wake();
    },
    leave: () => { over = false; held = -1; syncLabels(); B.wake(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { speed = clamp(v, 0.3, 3); B.wake(); },
    destroy: bag.dispose,
  };
};
