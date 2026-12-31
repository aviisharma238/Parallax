import { Cam, circ, clamp, facing, fit, prism, proj, rings, type Vec2 } from "../core/iso";
import { tdone, tset, tval, tween } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";
import { smoothSpline } from "../slab";

/**
 * Switchboard: a six-port upright jack panel with recessed socket bezels
 * above a lower plug shelf holding cylindrical TRS plugs and arched patch
 * cords. Hovering a port lifts its plug up to seat in the socket.
 */

const N = 6, PITCH = 14, W = 98, D = 58, BH = 5, BOARD_H = 38, SHELF_H = 5, REST_IDX = 2, S = 1.9;

export const TOUR: Tour = [[138, 152], [200, 146], [262, 166], null];

type Cord = { x: number; jackPip: SVGEllipseElement; cordEl: SVGPathElement; barrel: Solid; tip: Solid; tw: ReturnType<typeof tween>; drawn: number };

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let step = value, picked = -2;

  const C = Cam(45, 0.5, S);
  fit(C, [[-W / 2, -D / 2, 0], [W / 2, D / 2, 0], [-W / 2, D / 2, BH + BOARD_H + 10], [W / 2, -D / 2, BH + BOARD_H + 10]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [bR, bI] = rings(-W / 2, -D / 2, W / 2, D / 2, 5, 1.5);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, BH));

  // Lower plug shelf + upright jack panel
  const [shR, shI] = rings(-W / 2 + 5, 8, W / 2 - 5, D / 2 - 6, 2.5, 0.9);
  put(solid(g), prism(P, front, shR, shI, BH, BH + SHELF_H));
  const [boardR, boardI] = rings(-W / 2 + 5, -D / 2 + 4, W / 2 - 5, -D / 2 + 12, 2.5, 0.9);
  put(solid(g), prism(P, front, boardR, boardI, BH, BH + BOARD_H));

  const xOf = (i: number) => (i - (N - 1) / 2) * PITCH;
  const cords: Cord[] = Array.from({ length: N }, (_, i) => {
    const x = xOf(i);
    const jackPip = flatDot(g, C, 1.7, "dot off");
    place(jackPip, P(x, -D / 2 + 12.2, BH + BOARD_H - 9));
    const cordEl = mk("path", { class: "nf lo" }, g);
    const barrel = solid(g), tip = solid(g);
    return { x, jackPip, cordEl, barrel, tip, tw: tween(0), drawn: NaN };
  });

  function drawCord(c: Cord, u: number) {
    if (u === c.drawn) return;
    c.drawn = u;
    const zBase = BH + SHELF_H + u * (BOARD_H - 18);
    const yPlug = 15 - u * (D / 2 + 1);
    const bRing = circ(2.6, 18).map((q) => ({ ...q, u: q.u + c.x, v: q.v + yPlug }));
    const bIn = circ(1.8, 18).map((q) => ({ ...q, u: q.u + c.x, v: q.v + yPlug }));
    const tRing = circ(1.1, 14).map((q) => ({ ...q, u: q.u + c.x, v: q.v + yPlug }));
    const tIn = circ(0.7, 14).map((q) => ({ ...q, u: q.u + c.x, v: q.v + yPlug }));
    put(c.barrel, prism(P, front, bRing, bIn, zBase, zBase + 6.5));
    put(c.tip, prism(P, front, tRing, tIn, zBase + 6.5, zBase + 10.5));
    const anchorY = D / 2 - 4, sagZ = BH + 1.5 + u * 5;
    c.cordEl.setAttribute("d", smoothSpline([P(c.x, anchorY, BH + 0.8), P(c.x, (anchorY + yPlug) / 2, sagZ), P(c.x, yPlug, zBase + 1.2)]));
  }

  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const c of cords) { drawCord(c, tval(c.tw, now)); if (!tdone(c.tw, now)) m = true; }
    return m;
  });
  bag.add(B.unregister);

  function choose(f: number, now: number) {
    if (f === picked) return;
    picked = f;
    const a = f < 0 ? REST_IDX : f;
    cords.forEach((c, i) => {
      const dist = Math.abs(i - a);
      const u = i === a ? (f < 0 ? 0.45 : 1) : Math.max(0, 0.22 - dist * 0.07);
      tset(c.tw, u, now, dist * step);
      c.barrel.sil.classList.toggle("hi", i === a);
      c.tip.sil.classList.toggle("hi", i === a);
      c.cordEl.classList.toggle("hi", i === a);
      c.cordEl.classList.toggle("lo", i !== a);
      c.jackPip.classList.toggle("dot", i === a);
      c.jackPip.classList.toggle("off", i !== a);
    });
    read.textContent = f < 0 ? "rest" : `jack 0${f + 1}`;
    B.wake();
  }

  cords.forEach((c, i) => {
    const u0 = i === REST_IDX ? 0.45 : Math.max(0, 0.22 - Math.abs(i - REST_IDX) * 0.07);
    c.tw = tween(u0);
    drawCord(c, u0);
  });
  choose(-1, -1e9);

  const mids = cords.map((c) => P(c.x, 0, BH + 14)[0]);
  function pick(p: Vec2): number {
    if (p[1] < 45 || p[1] > 275) return -1;
    let best = -1, bd = 24;
    mids.forEach((mx, i) => { const d = Math.abs(p[0] - mx); if (d < bd) { bd = d; best = i; } });
    return best;
  }

  bag.add(pointer(stage, { move: (p) => choose(pick(p), performance.now()), leave: () => choose(-1, performance.now()) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { step = clamp(v, 0, 120); const f = picked; picked = -2; choose(f, performance.now()); }, destroy: bag.dispose };
};
