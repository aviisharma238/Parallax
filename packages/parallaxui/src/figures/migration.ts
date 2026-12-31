import { Cam, circ, clamp, facing, fit, poly, prism, proj, ringAt, rings, rrect, seg } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Migration: Old Table in front-left and New Table in back-right linked by a
 * dashed transfer path. One record card slides from Old Table into New Table,
 * where a T-shaped schema stamp presses down onto it. Pointer x scrubs the
 * migration. The slider sets the stamp lift height.
 */

const OX = -16, OY = 22, NX = 16, NY = -22, TW = 44, TD = 26, TH = 12, S = 1.85;
const REST_U = 0.45;

export const TOUR: Tour = [[142, 186], [200, 162], [254, 134], null];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let hoverZ = value, over = false, aimU = REST_U;

  const C = Cam(45, 0.5, S);
  fit(C, [[OX - TW / 2 - 4, NY - TD / 2 - 4, 0], [NX + TW / 2 + 4, OY + TD / 2 + 4, 0], [NX, NY, TH + 44]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  // Paint back-to-front: dashed track -> New Table (back) -> sliding card -> Old Table (front) -> Stamp
  mk("path", { class: "nf dash", d: seg(P(OX + 10, OY - 10, TH + 2), P(NX - 10, NY + 10, TH + 2)) }, g);

  const drawTable = (cx: number, cy: number) => {
    const [r, i] = rings(cx - TW / 2, cy - TD / 2, cx + TW / 2, cy + TD / 2, 4.5, 1.4);
    reflect(svg, g, P, front, r, 0, 7);
    const el = solid(g);
    put(el, prism(P, front, r, i, 0, TH));
    const well = rrect(cx - TW / 2 + 5, cy - TD / 2 + 5, cx + TW / 2 - 5, cy + TD / 2 - 5, 2.2, 4);
    mk("path", {
      class: "nf lo",
      d: poly(ringAt(P, well, TH + 0.05)) +
        seg(P(cx - 10, cy + TD / 2 + 0.1, 4.5), P(cx + 10, cy + TD / 2 + 0.1, 4.5)) +
        seg(P(cx - 10, cy + TD / 2 + 0.1, 8.5), P(cx + 10, cy + TD / 2 + 0.1, 8.5)),
    }, g);
    const pip = flatDot(g, C, 1.2, "dot off");
    place(pip, P(cx + TW / 2 - 6, cy - TD / 2 + 5, TH + 0.25));
    return { el, pip };
  };

  const newTbl = drawTable(NX, NY);
  const rec = solid(g), recMarks = mk("path", { class: "nf lo" }, g);
  const recPip = flatDot(g, C, 1.1, "dot off");
  const oldTbl = drawTable(OX, OY);

  const stamp = solid(g), stampStem = solid(g), stampKnob = solid(g);
  const spU = spring(REST_U, { k: 100, c: 16, eps: 0.002 });
  let drawnU = NaN, drawnZ = NaN;

  function drawState(u: number) {
    if (u === drawnU && hoverZ === drawnZ) return;
    drawnU = u; drawnZ = hoverZ;
    const rx = OX + (NX - OX) * u, ry = OY + (NY - OY) * u;
    const rz = TH - 1.5 + Math.sin(u * Math.PI) * 9;
    const [rR, rI] = rings(rx - 14, ry - 8, rx + 14, ry + 8, 2.2, 0.7);
    put(rec, prism(P, front, rR, rI, rz, rz + 4.5));
    recMarks.setAttribute("d", seg(P(rx - 7, ry - 3, rz + 4.55), P(rx + 7, ry - 3, rz + 4.55)) + seg(P(rx - 7, ry + 2, rz + 4.55), P(rx + 4, ry + 2, rz + 4.55)));
    place(recPip, P(rx + 9, ry, rz + 4.7));

    // Stamp drops cleanly onto the card once u passes 0.72
    const press = clamp((u - 0.72) / 0.28, 0, 1);
    const sz = TH + 4.5 + (1 - press) * hoverZ;
    const [sR, sI] = rings(NX - 16, NY - 10, NX + 16, NY + 10, 3, 1.0);
    put(stamp, prism(P, front, sR, sI, sz, sz + 3.6));
    const [stR, stI] = [circ(3.2, 18).map((q) => ({ ...q, u: q.u + NX, v: q.v + NY })), circ(2.2, 18).map((q) => ({ ...q, u: q.u + NX, v: q.v + NY }))];
    put(stampStem, prism(P, front, stR, stI, sz + 3.6, sz + 11));
    const [knR, knI] = [circ(6.5, 24).map((q) => ({ ...q, u: q.u + NX, v: q.v + NY })), circ(5.2, 24).map((q) => ({ ...q, u: q.u + NX, v: q.v + NY }))];
    put(stampKnob, prism(P, front, knR, knI, sz + 11, sz + 15.5));
  }

  const B = register(stage, (dt) => {
    const m = stepS(spU, dt);
    drawState(spU.x);
    return m;
  });
  bag.add(B.unregister);

  function sync() {
    spU.t = over ? aimU : REST_U;
    const t = spU.t, atNew = t > 0.75, atOld = t < 0.25;
    newTbl.el.sil.classList.toggle("hi", !over || atNew);
    newTbl.pip.classList.toggle("dot", !over || atNew);
    newTbl.pip.classList.toggle("off", over && !atNew);
    oldTbl.el.sil.classList.toggle("hi", atOld);
    oldTbl.pip.classList.toggle("dot", atOld);
    oldTbl.pip.classList.toggle("off", !atOld);
    rec.sil.classList.toggle("hi", over && !atNew && !atOld);
    recPip.classList.toggle("dot", over && !atNew && !atOld);
    recPip.classList.toggle("off", !(over && !atNew && !atOld));
    stamp.sil.classList.toggle("hi", !over || atNew);
    stampKnob.sil.classList.toggle("hi", !over || atNew);
    read.textContent = !over ? "rest" : atOld ? "old table" : atNew ? "stamped" : "migrating";
    B.wake();
  }
  drawState(REST_U);
  sync();

  bag.add(pointer(stage, {
    move: (p) => {
      over = p[0] >= 75 && p[0] <= 325 && p[1] >= 55 && p[1] <= 275;
      aimU = clamp((p[0] - 95) / 210, 0, 1);
      sync();
    },
    leave: () => { over = false; sync(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { hoverZ = clamp(v, 8, 28); drawnZ = NaN; drawState(spU.x); sync(); },
    destroy: bag.dispose,
  };
};
