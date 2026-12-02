import { Cam, clamp, facing, fit, open, poly, prism, proj, ringAt, rings, seg, unproj } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Tour } from "../core/stage";

const BW = 114, BH = 88, BR = 8, BCR = 2.4;
const MW = 74, MH = 56, MR = 5, MCR = 1.6, MTH = 4.5, LIFT = 12;

export const TOUR: Tour = [[165, 140], [235, 120], [130, 205], null];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let elev = value;

  const C = Cam(45, 0.5, 1.82);
  fit(C, [[-BW / 2 - 6, -BH / 2 - 6, 0], [BW / 2 + 6, BH / 2 + 6, 0], [-MW / 2, -MH / 2, 42], [MW / 2, MH / 2, 42]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  const [baseRing] = rings(-BW / 2, -BH / 2, BW / 2, BH / 2, BR, BCR);
  reflect(svg, g, P, front, baseRing, 0, 12);

  const [bRing, bIn] = rings(-BW / 2, -BH / 2, BW / 2, BH / 2, BR, BCR);
  const bSolid = solid(g);
  put(bSolid, prism(P, front, bRing, bIn, 0, 4));

  const [sRing] = rings(-MW / 2, -MH / 2, MW / 2, MH / 2, MR, MCR);
  mk("path", { d: poly(ringAt(P, sRing, 4.2)), class: "dash" }, g);

  const mGrp = mk("g", {}, g), mSolid = solid(mGrp);
  const pip = flatDot(mGrp, C, 1.1, "dot off");
  const headerLine = mk("path", { class: "nf lo" }, mGrp);
  const guideLine1 = mk("path", { class: "nf lo" }, mGrp);
  const guideLine2 = mk("path", { class: "nf lo" }, mGrp);

  const spTiltX = spring(0, { k: 120, c: 16, eps: 0.001 });
  const spTiltY = spring(0, { k: 120, c: 16, eps: 0.001 });
  const spLift = spring(0, { k: 110, c: 15, eps: 0.01 });
  const spBounce = spring(0, { k: 160, c: 14, eps: 0.01 });

  const [mInner] = rings(-MW / 2 + MCR, -MH / 2 + MCR, MW / 2 - MCR, MH / 2 - MCR, MR - MCR, 0.6);

  function drawSheet(tx: number, ty: number, lft: number, bnc: number) {
    const zBase = elev + lft + bnc, zTop = zBase + MTH;
    const w = (x: number, y: number, z: number) => P(x, y, z + (x / (MW / 2)) * tx + (y / (MH / 2)) * ty);

    mSolid.sil.setAttribute("d", poly(sRing.map((q) => w(q.u, q.v, zTop))));
    mSolid.cr.setAttribute("d", open(mInner.map((q) => w(q.u, q.v, zTop))));

    place(pip, w(MW / 2 - 8, MH / 2 - 8, zTop + 0.3));
    headerLine.setAttribute("d", seg(w(-MW / 2 + 6, MH / 2 - 14, zTop + 0.3), w(MW / 2 - 6, MH / 2 - 14, zTop + 0.3)));
    guideLine1.setAttribute("d", seg(w(-MW / 2 + 8, MH / 2 - 24, zTop + 0.3), w(MW / 2 - 8, MH / 2 - 24, zTop + 0.3)));
    guideLine2.setAttribute("d", seg(w(-MW / 2 + 8, MH / 2 - 34, zTop + 0.3), w(4, MH / 2 - 34, zTop + 0.3)));
  }

  function hit(pt: [number, number]) {
    const w = unproj(C, pt[0], pt[1], elev);
    if (Math.abs(w[0]) <= MW / 2 && Math.abs(w[1]) <= MH / 2) {
      return Math.hypot(w[0] - (MW / 2 - 8), w[1] - (MH / 2 - 8)) < 8 ? 2 : 1;
    }
    const wb = unproj(C, pt[0], pt[1], 0);
    return Math.abs(wb[0]) <= BW / 2 && Math.abs(wb[1]) <= BH / 2 ? 3 : 0;
  }

  const B = register(stage, (dt) => {
    const moving = [stepS(spTiltX, dt), stepS(spTiltY, dt), stepS(spLift, dt), stepS(spBounce, dt)].some(Boolean);
    drawSheet(spTiltX.x, spTiltY.x, spLift.x, spBounce.x);
    return moving;
  });
  bag.add(B.unregister);

  drawSheet(0, 0, 0, 0);
  read.textContent = "rest";

  function setMode(target: number) {
    if (target === 1 || target === 2) {
      spTiltX.t = target === 2 ? 4.0 : 0;
      spTiltY.t = target === 2 ? 3.0 : 0;
      spLift.t = LIFT;
      spBounce.t = 0;
      mSolid.sil.classList.add("hi");
      bSolid.sil.classList.remove("hi");
      pip.classList.toggle("dot", target === 2);
      pip.classList.toggle("off", target !== 2);
      read.textContent = target === 2 ? "action · close" : "sheet 1 · top";
    } else if (target === 3) {
      spTiltX.t = 0; spTiltY.t = 0; spLift.t = 0; spBounce.t = -5.5;
      mSolid.sil.classList.remove("hi");
      bSolid.sil.classList.add("hi");
      pip.classList.remove("dot");
      pip.classList.add("off");
      read.textContent = "backdrop";
    } else {
      spTiltX.t = 0; spTiltY.t = 0; spLift.t = 0; spBounce.t = 0;
      mSolid.sil.classList.remove("hi");
      bSolid.sil.classList.remove("hi");
      pip.classList.remove("dot");
      pip.classList.add("off");
      read.textContent = "rest";
    }
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (pt) => {
      const target = hit(pt);
      if (target === 1 || target === 2) {
        const w = unproj(C, pt[0], pt[1], elev);
        spTiltX.t = clamp((w[0] / (MW / 2)) * 4.5, -5.5, 5.5);
        spTiltY.t = clamp((w[1] / (MH / 2)) * 4.5, -5.5, 5.5);
        spLift.t = LIFT; spBounce.t = 0;
        mSolid.sil.classList.add("hi"); bSolid.sil.classList.remove("hi");
        pip.classList.toggle("dot", target === 2); pip.classList.toggle("off", target !== 2);
        read.textContent = target === 2 ? "action · close" : "sheet 1 · top";
      } else if (target === 3) setMode(3);
      else setMode(0);
      B.wake();
    },
    leave: () => setMode(0),
  }));

  let kState = 0;
  bag.on(stage, "keydown", (e) => {
    const ke = e as KeyboardEvent;
    if (ke.key === "ArrowRight" || ke.key === "ArrowDown") { kState = kState === 1 ? 2 : 1; setMode(kState); ke.preventDefault(); }
    else if (ke.key === "ArrowLeft" || ke.key === "ArrowUp") { kState = kState === 2 ? 1 : 2; setMode(kState); ke.preventDefault(); }
    else if (ke.key === "Escape") { kState = 0; setMode(0); ke.preventDefault(); }
  });
  bag.on(stage, "blur", () => { kState = 0; setMode(0); });
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { elev = v; drawSheet(spTiltX.x, spTiltY.x, spLift.x, spBounce.x); },
    destroy: bag.dispose,
  };
};
