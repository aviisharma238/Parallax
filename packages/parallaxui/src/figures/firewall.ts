import { Cam, clamp, facing, fit, prism, proj, rings, seg, type Vec2 } from "../core/iso";
import { reducedMotion, tdone, tset, tval, tween } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";

/**
 * Firewall: three staggered armored gate baffles over a three-lane channel.
 * Pulses ride toward the gates and bounce back if shut; hovering a gate lifts
 * it open to let that lane's packet pass. The slider sets how high gates lift.
 */

const LANES = [-16, 0, 16] as const;
const W = 104, D = 56, BH = 4.5, GH = 15, GT = 4.5, S = 1.9;

export const TOUR: Tour = [[178, 134], [200, 166], [224, 196], null];

type Gate = { y: number; gx: number; el: Solid; ribs: SVGPathElement; tw: ReturnType<typeof tween>; drawn: number };

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let lift = value, picked = -2;

  const C = Cam(45, 0.5, S);
  fit(C, [[-W / 2, -D / 2, 0], [W / 2, D / 2, 0], [-W / 2, D / 2, BH + GH + 26], [W / 2, -D / 2, BH + GH + 26]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [bR, bI] = rings(-W / 2, -D / 2, W / 2, D / 2, 6, 1.5);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, BH));

  mk("path", { class: "nf lo", d: LANES.map((y) => seg(P(-W / 2 + 8, y, BH + 0.1), P(W / 2 - 8, y, BH + 0.1))).join("") }, g);

  const pulses = LANES.map((y, i) => ({ x: -34 + i * 9, vx: 28, y, el: solid(g), drawn: NaN }));
  const gates: Gate[] = LANES.map((y, i) => ({
    y, gx: (i - 1) * 10, el: solid(g), ribs: mk("path", { class: "nf lo" }, g), tw: tween(BH), drawn: NaN,
  }));
  const pips = LANES.map((y, i) => {
    const p = flatDot(g, C, 1.4, "dot off");
    place(p, P((i - 1) * 10, y, BH + 0.25));
    return p;
  });

  function drawGate(gt: Gate, z: number) {
    if (z === gt.drawn) return;
    gt.drawn = z;
    const [ring, inner] = rings(gt.gx - GT / 2, gt.y - 7, gt.gx + GT / 2, gt.y + 7, 1.2, 0.45);
    put(gt.el, prism(P, front, ring, inner, z, z + GH));
    gt.ribs.setAttribute("d", [4, 8, 12].map((dz) => seg(P(gt.gx - GT / 2 + 1, gt.y + 7.1, z + dz), P(gt.gx + GT / 2 - 1, gt.y + 7.1, z + dz))).join(""));
  }

  function drawPulse(p: (typeof pulses)[number]) {
    if (p.x === p.drawn) return;
    p.drawn = p.x;
    const [ring, inner] = rings(p.x - 4, p.y - 3.5, p.x + 4, p.y + 3.5, 1.4, 0.5);
    put(p.el, prism(P, front, ring, inner, BH, BH + 4.5));
  }

  const B = register(stage, (dt, now) => {
    let m = false;
    gates.forEach((gt) => { drawGate(gt, tval(gt.tw, now)); if (!tdone(gt.tw, now)) m = true; });
    if (!reducedMotion()) {
      pulses.forEach((p, i) => {
        const limit = gates[i].gx - GT / 2 - 5;
        const isOpen = picked === i;
        p.x += dt * p.vx;
        if (!isOpen && p.vx > 0 && p.x >= limit && p.x < limit + 6) p.vx = -22;
        if (p.vx < 0 && p.x <= -38) p.vx = 28;
        if (p.x > 40) p.x = -38;
        drawPulse(p);
      });
      m = true;
    }
    return m;
  });
  bag.add(B.unregister);

  function choose(f: number, now: number) {
    if (f === picked) return;
    picked = f;
    const a = f < 0 ? 1 : f;
    gates.forEach((gt, i) => {
      const z = f >= 0 && i === a ? BH + lift : BH + 1;
      tset(gt.tw, z, now, Math.abs(i - a) * 35);
      gt.el.sil.classList.toggle("hi", i === a);
      pips[i].classList.toggle("dot", i === a);
      pips[i].classList.toggle("off", i !== a);
    });
    read.textContent = f < 0 ? "rest" : `gate 0${f + 1} · open`;
    B.wake();
  }

  gates.forEach((gt) => drawGate(gt, BH + 1));
  pulses.forEach(drawPulse);
  choose(-1, -1e9);

  const mids = gates.map((gt) => P(gt.gx, gt.y, BH + GH / 2)[1]);
  function pick(p: Vec2): number {
    if (p[0] < 90 || p[0] > 310) return -1;
    let best = -1, bd = 26;
    mids.forEach((my, i) => { const d = Math.abs(p[1] - my); if (d < bd) { bd = d; best = i; } });
    return best;
  }

  bag.add(pointer(stage, { move: (p) => choose(pick(p), performance.now()), leave: () => choose(-1, performance.now()) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { lift = clamp(v, 8, 24); const f = picked; picked = -2; choose(f, performance.now()); }, destroy: bag.dispose };
};
