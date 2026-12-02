import { Cam, facing, fit, hull, open, poly, prism, proj, rings, seg, unproj } from "../core/iso";
import { spring, stepS, type Spring } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";

const PW = 74, PD = 24, PR = 4, PB = 1.2, PTH = 3.2;
const BW = 86, BD = 38, BR = 6, BB = 1.8;
const POST_R = 4;

export const TOUR: Tour = [[200, 204], [200, 180], [200, 156], [200, 132], null];

type Plate = {
  grp: SVGGElement;
  sol: Solid;
  seam: SVGPathElement;
  dot: SVGEllipseElement;
  spZ: Spring;
  spSlide: Spring;
  spTilt: Spring;
};

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let gap = value;

  const C = Cam(45, 0.5, 2.45);
  fit(C, [[-BW / 2 - 8, -BD / 2 - 8, 0], [BW / 2 + 8, BD / 2 + 8, 0], [-PW / 2, -PD / 2, 75], [PW / 2 + 18, PD / 2, 75]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const [bRing, bIn] = rings(-BW / 2, -BD / 2, BW / 2, BD / 2, BR, BB);
  reflect(svg, g, P, front, bRing, 0, 10);
  const bSolid = solid(g);
  put(bSolid, prism(P, front, bRing, bIn, 0, 4));

  const [postRing, postIn] = rings(-POST_R, -POST_R, POST_R, POST_R, 1.5, 0.5);
  const postSolid = solid(g);
  put(postSolid, prism(P, front, postRing, postIn, 4, 68));

  const N = 4;
  const [pRing, pIn] = rings(-PW / 2, -PD / 2, PW / 2, PD / 2, PR, PB);

  const plates: Plate[] = [];
  for (let i = 0; i < N; i++) {
    const grp = mk("g", {}, g);
    const sol = solid(grp);
    const seam = mk("path", { class: "nf lo" }, grp);
    const dot = flatDot(grp, C, 1.1, "dot off");
    const spZ = spring(8 + i * 5, { k: 120, c: 16, eps: 0.01 });
    const spSlide = spring(0, { k: 130, c: 15, eps: 0.01 });
    const spTilt = spring(0, { k: 180, c: 18, eps: 0.001 });
    plates.push({ grp, sol, seam, dot, spZ, spSlide, spTilt });
  }

  function drawPlate(i: number, zBase: number, slide: number, tilt: number) {
    const pl = plates[i];
    const z0 = zBase;
    const z1 = z0 + PTH;
    const dx = slide * 22;
    const dy = -slide * 4;
    const w = (x: number, y: number, z: number) => P(x + dx, y + dy, z + (y / (PD / 2)) * tilt);

    const topPts = pRing.map((q) => w(q.u, q.v, z1));
    const botPts = pRing.map((q) => w(q.u, q.v, z0));
    const inTop = pIn.map((q) => w(q.u, q.v, z1));

    pl.sol.sil.setAttribute("d", poly(hull(topPts.concat(botPts))));
    pl.sol.cr.setAttribute("d", open(inTop));

    pl.seam.setAttribute("d", seg(w(-PW / 2 + 10, -PD / 2 + 4, z1 + 0.1), w(-PW / 2 + 22, -PD / 2 + 4, z1 + 0.1)));
    place(pl.dot, P(PW / 2 - 8 + dx, dy, z1 + 0.8));
  }

  let activeIdx = -1;

  function updateTargets(now: number, unrollRatio: number) {
    const baseZ = 8;
    for (let i = 0; i < N; i++) {
      if (activeIdx >= 0) {
        plates[i].spZ.t = baseZ + i * (5.5 + gap * unrollRatio);
      } else {
        const wave = 0.22 + 0.14 * Math.sin(now * 0.0022 + i * 0.75);
        plates[i].spZ.t = baseZ + i * (5.5 + gap * wave);
      }
    }
  }

  const B = register(stage, (dt, now) => {
    if (activeIdx < 0) updateTargets(now, 0.2);
    let moving = false;
    for (let i = 0; i < N; i++) {
      const pl = plates[i];
      if (stepS(pl.spZ, dt)) moving = true;
      if (stepS(pl.spSlide, dt)) moving = true;
      if (stepS(pl.spTilt, dt)) moving = true;
      drawPlate(i, pl.spZ.x, pl.spSlide.x, pl.spTilt.x);
    }
    return moving || activeIdx < 0;
  });
  bag.add(B.unregister);

  function setActive(idx: number) {
    if (activeIdx === idx) return;
    activeIdx = idx;
    for (let i = 0; i < N; i++) {
      const pl = plates[i];
      const isSel = i === activeIdx;
      pl.spTilt.t = isSel ? 5.5 : 0;
      pl.spSlide.t = isSel ? 1.0 : 0;
      pl.sol.sil.classList.toggle("hi", isSel);
      pl.dot.classList.toggle("dot", isSel);
      pl.dot.classList.toggle("off", !isSel);
    }
    read.textContent = activeIdx >= 0 ? `tier 0${activeIdx + 1} · opt` : "rest";
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => {
      const u = unproj(C, p[0], p[1], 20);
      if (Math.abs(u[0]) > BW / 2 + 15 || Math.abs(u[1]) > BD / 2 + 15) {
        setActive(-1);
        return;
      }
      updateTargets(performance.now(), 1.0);

      let best = -1, minDist = 26;
      for (let i = 0; i < N; i++) {
        const center = P(0, 0, plates[i].spZ.t);
        const dy = Math.abs(p[1] - center[1]);
        if (dy < minDist && Math.abs(p[0] - center[0]) < PW / 2 + 15) {
          minDist = dy;
          best = i;
        }
      }
      setActive(best >= 0 ? best : 1);
    },
    leave: () => setActive(-1),
  }));

  let kSel = -1;
  bag.on(stage, "keydown", (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key === "ArrowDown" || ke.key === "ArrowRight") {
      kSel = (kSel + 1) % N;
      setActive(kSel);
      updateTargets(performance.now(), 0.9);
      ke.preventDefault();
    } else if (ke.key === "ArrowUp" || ke.key === "ArrowLeft") {
      kSel = (kSel - 1 + N) % N;
      setActive(kSel);
      updateTargets(performance.now(), 0.9);
      ke.preventDefault();
    } else if (ke.key === "Escape") {
      kSel = -1;
      setActive(-1);
      updateTargets(performance.now(), 0.15);
      ke.preventDefault();
    }
  });

  bag.on(stage, "blur", () => {
    kSel = -1;
    setActive(-1);
  });

  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { gap = v; if (activeIdx >= 0) updateTargets(performance.now(), 1.0); },
    destroy: bag.dispose,
  };
};
