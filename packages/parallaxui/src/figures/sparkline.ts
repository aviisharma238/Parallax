import { Cam, clamp, facing, fit, hull, lerp, open, poly, prism, proj, rings, seg, unproj, type Vec2 } from "../core/iso";
import { reducedMotion, spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Tour } from "../core/stage";
import { smoothSpline } from "../slab";

const BW = 124, BD = 40, BR = 6, BB = 1.8, BH = 5.0, N = 24, POST_H = 26, POST_R = 3.5;

export const TOUR: Tour = [[160, 160], [200, 150], [240, 160], null];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let elasticity = value, userActive = false;

  const C = Cam(45, 0.5, 2.35);
  fit(C, [[-BW / 2 - 8, -BD / 2 - 8, 0], [BW / 2 + 8, BD / 2 + 8, 0], [-BW / 2, -BD / 2, POST_H + 6], [BW / 2, BD / 2, POST_H + 6]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [bRing, bIn] = rings(-BW / 2, -BD / 2, BW / 2, BD / 2, BR, BB);
  reflect(svg, g, P, front, bRing, 0, 10);
  put(solid(g), prism(P, front, bRing, bIn, 0, BH));

  const p1 = rings(-50 - POST_R, -POST_R, -50 + POST_R, POST_R, 1.2, 0.4);
  const p2 = rings(50 - POST_R, -POST_R, 50 + POST_R, POST_R, 1.2, 0.4);
  put(solid(g), prism(P, front, p1[0], p1[1], BH, BH + POST_H));
  put(solid(g), prism(P, front, p2[0], p2[1], BH, BH + POST_H));

  const xStations: number[] = [], baseHeights: number[] = [];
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
  const spX = spring(0, { k: 120, c: 20, eps: 0.01 });
  const spDeflect = spring(0, { k: 120, c: 19, eps: 0.01 });

  /** Smoothly interpolated curve height at continuous world x so the caliper never steps discretely. */
  const heightAt = (cx: number) => {
    const f = clamp(((cx + 46) / 92) * (N - 1), 0, N - 1);
    const i0 = Math.floor(f), i1 = Math.min(N - 1, i0 + 1);
    return lerp(baseHeights[i0], baseHeights[i1], f - i0);
  };

  function drawScene(cx: number, defl: number, now: number) {
    const pts: Vec2[] = [];
    const waveAmp = reducedMotion() ? 0 : 1.1;
    for (let i = 0; i < N; i++) {
      const x = xStations[i], dist = Math.abs(x - cx);
      const falloff = Math.exp(-(dist * dist) / 140);
      const wave = waveAmp * Math.sin(now * 0.002 - i * 0.42);
      const z = baseHeights[i] + wave - defl * falloff * elasticity;
      pts.push(P(x, 0, z));
      struts[i].setAttribute("d", seg(P(x, 0, BH + 0.2), P(x, 0, z)));
    }
    wirePath.setAttribute("d", smoothSpline(pts, 1));

    const waveAtC = waveAmp * Math.sin(now * 0.002 - ((cx + 46) / 92) * (N - 1) * 0.42);
    const calZ = heightAt(cx) + waveAtC - defl * elasticity;
    const w = (x: number, y: number, z: number) => P(cx + x, y, calZ + z);
    cSolid.sil.setAttribute("d", poly(hull(cRing.map((q) => w(q.u, q.v, 2.5)).concat(cRing.map((q) => w(q.u, q.v, -1.5))))));
    cSolid.cr.setAttribute("d", open(cIn.map((q) => w(q.u, q.v, 2.5))));
    plumbLine.setAttribute("d", seg(P(cx, 0, calZ - 1.5), P(cx, 0, BH + 0.4)));
    place(groundPip, P(cx, 0, BH + 0.6));
  }

  const B = register(stage, (dt, now) => {
    if (!userActive && !reducedMotion()) {
      spX.t = 32 * Math.sin(now * 0.0012);
      spDeflect.t = 3.2;
    }
    const m1 = stepS(spX, dt), m2 = stepS(spDeflect, dt);
    drawScene(spX.x, spDeflect.x, now);
    return m1 || m2 || !reducedMotion();
  });
  bag.add(B.unregister);

  function setActive(on: boolean, targetX: number) {
    spX.t = clamp(targetX, -46, 46);
    spDeflect.t = on ? 4.5 : 0;
    cSolid.sil.classList.toggle("hi", on);
    plumbLine.classList.toggle("hi", on);
    groundPip.classList.toggle("dot", on);
    groundPip.classList.toggle("off", !on);
    restPip.classList.toggle("off", on);
    restPip.classList.toggle("dot", !on);

    if (on) {
      const nearest = clamp(Math.round(((spX.t + 46) / 92) * (N - 1)), 0, N - 1);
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
      if (Math.abs(u[0]) > BW / 2 + 10 || Math.abs(u[1]) > BD / 2 + 10) { setActive(false, 0); return; }
      setActive(true, u[0]);
    },
    leave: () => { userActive = false; setActive(false, 0); },
  }));

  let kIdx = 11;
  bag.on(stage, "keydown", (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key === "ArrowRight") { kIdx = clamp(kIdx + 1, 0, N - 1); setActive(true, xStations[kIdx]); ke.preventDefault(); }
    else if (ke.key === "ArrowLeft") { kIdx = clamp(kIdx - 1, 0, N - 1); setActive(true, xStations[kIdx]); ke.preventDefault(); }
    else if (ke.key === "Escape") { kIdx = 11; userActive = false; setActive(false, 0); ke.preventDefault(); }
  });

  bag.on(stage, "blur", () => { userActive = false; setActive(false, 0); });
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { elasticity = v; B.wake(); }, destroy: bag.dispose };
};
