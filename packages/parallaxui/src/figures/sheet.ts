import { Cam, clamp, facing, fit, hull, open, poly, prism, proj, rings, seg, unproj } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Tour } from "../core/stage";

const PW = 88, PD = 72, PR = 6, PB = 2.0, PH = 16;
const TW = 72, TD = 58, TR = 4, TB = 1.2, TH = 5.0;

export const TOUR: Tour = [[180, 160], [220, 190], [250, 220], null];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let maxTravel = value;

  const C = Cam(45, 0.5, 2.18);
  fit(C, [
    [-PW / 2 - 8, -PD / 2 - 8, 0],
    [PW / 2 + 36, PD / 2 + 36, 0],
    [-PW / 2 - 8, -PD / 2 - 8, PH + 6],
    [PW / 2 + 36, PD / 2 + 36, PH + 6],
  ], 200, 168);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const [pRing, pIn] = rings(-PW / 2, -PD / 2, PW / 2, PD / 2, PR, PB);
  reflect(svg, g, P, front, pRing, 0, 10);
  const pSolid = solid(g);
  put(pSolid, prism(P, front, pRing, pIn, 0, PH));

  const pocketMouth = mk("path", { class: "nf lo" }, g);
  pocketMouth.setAttribute("d", seg(P(-TW / 2, PD / 2 + 0.1, 2), P(TW / 2, PD / 2 + 0.1, 2)));

  const tGrp = mk("g", {}, g);
  const tSolid = solid(tGrp);
  const rib1 = mk("path", { class: "nf lo" }, tGrp);
  const rib2 = mk("path", { class: "nf lo" }, tGrp);
  const pullNotch = mk("path", { class: "nf lo" }, tGrp);
  const pullPip = flatDot(tGrp, C, 1.1, "dot off");

  const [tRing, tIn] = rings(-TW / 2, -TD / 2, TW / 2, TD / 2, TR, TB);

  const spSlide = spring(0.2, { k: 110, c: 17, eps: 0.005 });
  const spTilt = spring(0, { k: 160, c: 18, eps: 0.001 });

  function drawTray(ext: number, tilt: number) {
    const dist = ext * maxTravel;
    const dx = dist * 0.707;
    const dy = dist * 0.707;
    const z0 = 2.5;
    const z1 = z0 + TH;

    const w = (x: number, y: number, z: number) => P(x + dx, y + dy, z + ((y + TD / 2) / TD) * tilt);

    const topPts = tRing.map((q) => w(q.u, q.v, z1));
    const botPts = tRing.map((q) => w(q.u, q.v, z0));
    const inTop = tIn.map((q) => w(q.u, q.v, z1));

    tSolid.sil.setAttribute("d", poly(hull(topPts.concat(botPts))));
    tSolid.cr.setAttribute("d", open(inTop));

    rib1.setAttribute("d", seg(w(-TW / 2 + 6, 0, z1 - 0.4), w(TW / 2 - 6, 0, z1 - 0.4)));
    rib2.setAttribute("d", seg(w(0, -TD / 2 + 6, z1 - 0.4), w(0, TD / 2 - 6, z1 - 0.4)));
    pullNotch.setAttribute("d", seg(w(-10, TD / 2, z1 - 1.2), w(10, TD / 2, z1 - 1.2)));
    place(pullPip, w(0, TD / 2 - 2, z1 + 0.4));
  }

  let userActive = false;

  const B = register(stage, (dt, now) => {
    if (!userActive) {
      spSlide.t = 0.22 + 0.15 * Math.sin(now * 0.002);
    }
    const m1 = stepS(spSlide, dt);
    const m2 = stepS(spTilt, dt);
    drawTray(spSlide.x, spTilt.x);
    return m1 || m2 || !userActive;
  });
  bag.add(B.unregister);

  function setActive(on: boolean, ratio: number) {
    spSlide.t = on ? clamp(ratio, 0.4, 1.0) : 0.15;
    spTilt.t = on ? 1.8 : 0;
    tSolid.sil.classList.toggle("hi", on);
    pullPip.classList.toggle("dot", on);
    pullPip.classList.toggle("off", !on);

    if (on) {
      const pct = Math.round(spSlide.t * 100);
      read.textContent = `tray · open ${pct}%`;
    } else {
      read.textContent = "rest";
    }
    B.wake();
  }

  drawTray(0.15, 0);

  bag.add(pointer(stage, {
    move: (p) => {
      userActive = true;
      const u = unproj(C, p[0], p[1], PH / 2);
      const pullDist = (u[0] + u[1]) / 2;
      if (pullDist < -10 || pullDist > maxTravel + 40 || Math.abs(u[0] - u[1]) > PW) {
        setActive(false, 0.15);
        return;
      }
      const ratio = clamp((pullDist - 10) / maxTravel, 0.35, 1.0);
      setActive(true, ratio);
    },
    leave: () => {
      userActive = false;
      setActive(false, 0.15);
    },
  }));

  let kExt = 0.15;
  bag.on(stage, "keydown", (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key === "ArrowDown" || ke.key === "ArrowRight") {
      kExt = clamp(kExt + 0.25, 0.15, 1.0);
      setActive(true, kExt);
      ke.preventDefault();
    } else if (ke.key === "ArrowUp" || ke.key === "ArrowLeft") {
      kExt = clamp(kExt - 0.25, 0.15, 1.0);
      setActive(kExt > 0.2, kExt);
      ke.preventDefault();
    } else if (ke.key === "Escape") {
      kExt = 0.15;
      setActive(false, 0.15);
      ke.preventDefault();
    }
  });

  bag.on(stage, "blur", () => setActive(false, 0.15));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { maxTravel = v; drawTray(spSlide.x, spTilt.x); },
    destroy: bag.dispose,
  };
};
