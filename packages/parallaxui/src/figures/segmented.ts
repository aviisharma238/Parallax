import { Cam, clamp, facing, fit, hull, open, poly, prism, proj, ringAt, rings, rrect, seg, unproj } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Tour } from "../core/stage";

const BW = 114, BD = 42, BR = 6, BB = 1.8, BH = 5.5;
const CW = 90, CD = 22, CR = 3.5, CH = 2.4;
const SW = 26, SD = 18, SR = 3.5, SB = 0.9, SH = 4.2;
const STOPS = [-26, 0, 26];

export const TOUR: Tour = [[156, 150], [200, 166], [244, 182], null];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let bounceAmp = value;

  const C = Cam(45, 0.5, 2.4);
  fit(C, [[-BW / 2 - 8, -BD / 2 - 8, 0], [BW / 2 + 8, BD / 2 + 8, 0], [-BW / 2, -BD / 2, 28], [BW / 2, BD / 2, 28]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const [bRing, bIn] = rings(-BW / 2, -BD / 2, BW / 2, BD / 2, BR, BB);
  reflect(svg, g, P, front, bRing, 0, 10);
  const bSolid = solid(g);
  put(bSolid, prism(P, front, bRing, bIn, 0, BH));

  const cTop = rrect(-CW / 2, -CD / 2, CW / 2, CD / 2, CR, 10);
  const channelRim = mk("path", { class: "nf lo" }, g);
  channelRim.setAttribute("d", poly(ringAt(P, cTop, BH + 0.1)));

  const runner = mk("path", { class: "nf lo" }, g);
  runner.setAttribute("d", seg(P(-CW / 2 + 6, 0, BH - CH + 0.2), P(CW / 2 - 6, 0, BH - CH + 0.2)));

  const pips = STOPS.map(() => flatDot(g, C, 1.0, "dot off"));
  STOPS.forEach((x, i) => place(pips[i], P(x, -CD / 2 + 3.2, BH + 0.4)));

  const [sRing, sIn] = rings(-SW / 2, -SD / 2, SW / 2, SD / 2, SR, SB);
  const sGrp = mk("g", {}, g);
  const sSolid = solid(sGrp);
  const shuttleGroove = mk("path", { class: "nf lo" }, sGrp);
  const indicatorPip = flatDot(sGrp, C, 1.2, "dot");

  const spX = spring(STOPS[1], { k: 280, c: 24, eps: 0.01 });
  const spTilt = spring(0, { k: 320, c: 22, eps: 0.001 });
  const spLift = spring(0, { k: 300, c: 20, eps: 0.01 });

  function drawShuttle(sx: number, tilt: number, lft: number) {
    const z0 = BH - CH + 0.6 + lft;
    const z1 = z0 + SH;
    const w = (x: number, y: number, z: number) => P(sx + x, y, z + (x / (SW / 2)) * tilt);

    const topPts = sRing.map((q) => w(q.u, q.v, z1));
    const botPts = sRing.map((q) => w(q.u, q.v, z0));
    const inTop = sIn.map((q) => w(q.u, q.v, z1));

    sSolid.sil.setAttribute("d", poly(hull(topPts.concat(botPts))));
    sSolid.cr.setAttribute("d", open(inTop));

    shuttleGroove.setAttribute("d", seg(w(0, -SD / 2 + 4, z1 + 0.1), w(0, SD / 2 - 4, z1 + 0.1)));
    place(indicatorPip, P(sx, SD / 2 - 4, z1 + 0.6));
  }

  let targetIdx = 1;
  let userActive = false;
  let autoTimer = 0;
  const cycle = [1, 2, 1, 0];
  let cycleIdx = 0;

  const B = register(stage, (dt) => {
    if (!userActive) {
      autoTimer += dt;
      if (autoTimer > 1.7) {
        autoTimer = 0;
        cycleIdx = (cycleIdx + 1) % cycle.length;
        setIndex(cycle[cycleIdx], false);
      }
    }
    const m1 = stepS(spX, dt);
    const m2 = stepS(spTilt, dt);
    const m3 = stepS(spLift, dt);
    drawShuttle(spX.x, spTilt.x, spLift.x);
    return m1 || m2 || m3 || !userActive;
  });
  bag.add(B.unregister);

  function setIndex(idx: number, isHover: boolean) {
    targetIdx = clamp(idx, 0, 2);
    const targetX = STOPS[targetIdx];
    const dx = targetX - spX.x;
    spX.t = targetX;
    if (Math.abs(dx) > 2) {
      spTilt.v = clamp(dx * 2.5 * bounceAmp, -25, 25);
      spLift.v = 14 * bounceAmp;
    }

    for (let i = 0; i < 3; i++) {
      pips[i].classList.toggle("dot", i === targetIdx);
      pips[i].classList.toggle("off", i !== targetIdx);
    }
    sSolid.sil.classList.toggle("hi", isHover);
    indicatorPip.classList.toggle("dot", isHover);
    indicatorPip.classList.toggle("off", !isHover);

    if (isHover) {
      const labels = ["mode 01 · manual", "mode 02 · auto", "mode 03 · sync"];
      read.textContent = labels[targetIdx];
    } else {
      read.textContent = "rest";
    }
    B.wake();
  }

  setIndex(1, false);

  bag.add(pointer(stage, {
    move: (p) => {
      userActive = true;
      const u = unproj(C, p[0], p[1], BH);
      if (Math.abs(u[0]) > BW / 2 + 10 || Math.abs(u[1]) > BD / 2 + 10) {
        setIndex(targetIdx, false);
        return;
      }
      let best = 1, minDist = 999;
      for (let i = 0; i < 3; i++) {
        const d = Math.abs(u[0] - STOPS[i]);
        if (d < minDist) { minDist = d; best = i; }
      }
      setIndex(best, true);
    },
    leave: () => {
      userActive = false;
      autoTimer = 0;
      setIndex(targetIdx, false);
    },
  }));

  bag.on(stage, "keydown", (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key === "ArrowRight" || ke.key === "ArrowDown") {
      setIndex((targetIdx + 1) % 3, true);
      ke.preventDefault();
    } else if (ke.key === "ArrowLeft" || ke.key === "ArrowUp") {
      setIndex((targetIdx + 2) % 3, true);
      ke.preventDefault();
    } else if (ke.key === "Escape") {
      setIndex(1, false);
      ke.preventDefault();
    }
  });

  bag.on(stage, "blur", () => setIndex(targetIdx, false));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { bounceAmp = v; },
    destroy: bag.dispose,
  };
};
