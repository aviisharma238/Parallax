import { Cam, clamp, facing, fit, hull, open, poly, prism, proj, rings, seg, unproj } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Tour } from "../core/stage";

const PW = 86, PD = 68, PR = 6, PB = 1.8, PH = 16;
const TW = 70, TD = 56, TR = 4, TB = 1.2, TH = 5.0, REST_EXT = 0.28;

export const TOUR: Tour = [[180, 160], [220, 192], [252, 224], null];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let maxTravel = value;

  const C = Cam(45, 0.5, 2.15);
  fit(C, [
    [-PW / 2 - 8, -PD / 2 - 8, 0], [PW / 2 + 36, PD / 2 + 36, 0],
    [-PW / 2 - 8, -PD / 2 - 8, PH + 6], [PW / 2 + 36, PD / 2 + 36, PH + 6],
  ], 200, 168);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [pRing, pIn] = rings(-PW / 2, -PD / 2, PW / 2, PD / 2, PR, PB);
  reflect(svg, g, P, front, pRing, 0, 10);
  const pSolid = solid(g);
  put(pSolid, prism(P, front, pRing, pIn, 0, PH));

  mk("path", { class: "nf lo", d: seg(P(-TW / 2, PD / 2 + 0.1, 2.2), P(TW / 2, PD / 2 + 0.1, 2.2)) }, g);

  const tGrp = mk("g", {}, g);
  const railL = mk("path", { class: "nf lo" }, tGrp), railR = mk("path", { class: "nf lo" }, tGrp);
  const tSolid = solid(tGrp);
  const rib1 = mk("path", { class: "nf lo" }, tGrp), rib2 = mk("path", { class: "nf lo" }, tGrp);
  const pullNotch = mk("path", { class: "nf lo" }, tGrp);
  const pullPip = flatDot(tGrp, C, 1.2, "dot");

  const [tRing, tIn] = rings(-TW / 2, -TD / 2, TW / 2, TD / 2, TR, TB);
  const spSlide = spring(REST_EXT, { k: 110, c: 18, eps: 0.002 });
  const spTilt = spring(0, { k: 140, c: 18, eps: 0.002 });
  let drawnE = NaN, drawnT = NaN;

  function drawTray(ext: number, tilt: number) {
    if (ext === drawnE && tilt === drawnT) return;
    drawnE = ext; drawnT = tilt;
    const dist = ext * maxTravel, dx = dist * 0.707, dy = dist * 0.707;
    const z0 = 2.6, z1 = z0 + TH;
    const w = (x: number, y: number, z: number) => P(x + dx, y + dy, z + ((y + TD / 2) / TD) * tilt);

    railL.setAttribute("d", seg(P(-TW / 2 + 1, 0, z0 + 1.5), w(-TW / 2 + 1, 0, z0 + 1.5)));
    railR.setAttribute("d", seg(P(TW / 2 - 1, 0, z0 + 1.5), w(TW / 2 - 1, 0, z0 + 1.5)));

    tSolid.sil.setAttribute("d", poly(hull(tRing.map((q) => w(q.u, q.v, z1)).concat(tRing.map((q) => w(q.u, q.v, z0))))));
    tSolid.cr.setAttribute("d", open(tIn.map((q) => w(q.u, q.v, z1))));

    rib1.setAttribute("d", seg(w(-TW / 2 + 8, -4, z1), w(TW / 2 - 8, -4, z1)));
    rib2.setAttribute("d", seg(w(0, -TD / 2 + 8, z1), w(0, TD / 2 - 8, z1)));
    pullNotch.setAttribute("d", seg(w(-10, TD / 2, z1 - 1.2), w(10, TD / 2, z1 - 1.2)));
    place(pullPip, w(0, TD / 2 - 3, z1 + 0.3));
  }

  const B = register(stage, (dt) => {
    const m1 = stepS(spSlide, dt), m2 = stepS(spTilt, dt);
    drawTray(spSlide.x, spTilt.x);
    return m1 || m2;
  });
  bag.add(B.unregister);

  function setActive(on: boolean, ratio: number) {
    spSlide.t = on ? clamp(ratio, 0.28, 1.0) : REST_EXT;
    spTilt.t = on ? 2.4 : 0;
    tSolid.sil.classList.toggle("hi", on);
    pSolid.sil.classList.toggle("hi", !on);
    pullPip.classList.toggle("dot", true);
    read.textContent = on ? `tray · open ${Math.round(spSlide.t * 100)}%` : "rest";
    B.wake();
  }

  drawTray(REST_EXT, 0);
  setActive(false, REST_EXT);

  bag.add(pointer(stage, {
    move: (p) => {
      const u = unproj(C, p[0], p[1], PH / 2);
      const pullDist = (u[0] + u[1]) / 2;
      if (pullDist < -16 || pullDist > maxTravel + 44 || Math.abs(u[0] - u[1]) > PW) {
        setActive(false, REST_EXT);
        return;
      }
      setActive(true, clamp((pullDist + 8) / (maxTravel + 24), 0.28, 1.0));
    },
    leave: () => setActive(false, REST_EXT),
  }));

  let kExt = REST_EXT;
  bag.on(stage, "keydown", (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key === "ArrowDown" || ke.key === "ArrowRight") { kExt = clamp(kExt + 0.22, REST_EXT, 1.0); setActive(true, kExt); ke.preventDefault(); }
    else if (ke.key === "ArrowUp" || ke.key === "ArrowLeft") { kExt = clamp(kExt - 0.22, REST_EXT, 1.0); setActive(kExt > REST_EXT + 0.05, kExt); ke.preventDefault(); }
    else if (ke.key === "Escape") { kExt = REST_EXT; setActive(false, REST_EXT); ke.preventDefault(); }
  });

  bag.on(stage, "blur", () => setActive(false, REST_EXT));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { maxTravel = v; drawnE = NaN; drawTray(spSlide.x, spTilt.x); },
    destroy: bag.dispose,
  };
};
