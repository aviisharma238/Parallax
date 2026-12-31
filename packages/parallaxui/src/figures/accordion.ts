import { Cam, clamp, facing, fit, hull, open, poly, prism, proj, rad, rings, rrect, run, seg, type Sample, type Vec2, type Vec3 } from "../core/iso";
import { tdone, tset, tval, tween } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";

/**
 * Accordion: five pleated folio leaves standing in a slotted spine trough.
 * At rest the middle leaf stands open and bright. Moving across picks a leaf;
 * it opens upright while neighbours fold outward in staggered ripples. The
 * slider sets the ripple stagger, in ms.
 */

const N = 5, PITCH = 18, W = 94, D = 54, BH = 6, LH = 42, LD = 38, LT = 2.6, S = 1.9;
const REST_IDX = 2;

export const TOUR: Tour = [[134, 154], [200, 148], [266, 154], null];

type Leaf = { x: number; el: Solid; rib: SVGPathElement; pip: SVGEllipseElement; tw: ReturnType<typeof tween>; drawn: number };

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let step = value, picked = -2;

  const C = Cam(45, 0.5, S);
  const ext: Vec3[] = [];
  for (const x of [-W / 2 - 12, W / 2 + 12]) for (const y of [-D / 2, D / 2]) for (const z of [0, BH + LH + 6]) ext.push([x, y, z]);
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);
  const sw = Math.sqrt(1 - C.k * C.k), cam: Vec3 = [Math.sin(C.az) * sw, Math.cos(C.az) * sw, C.k];

  const [bR, bI] = rings(-W / 2, -D / 2, W / 2, D / 2, 5, 1.5);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, BH));

  const slots = mk("path", { class: "nf lo" }, g);
  const slotX = (i: number) => (i - (N - 1) / 2) * PITCH;
  slots.setAttribute("d", Array.from({ length: N }, (_, i) => seg(P(slotX(i), -LD / 2, BH + 0.1), P(slotX(i), LD / 2, BH + 0.1))).join(""));

  const [fRing, fIn] = rings(-LT / 2, -LD / 2, LT / 2, LD / 2, 1.1, 0.5);

  const leaves: Leaf[] = Array.from({ length: N }, (_, i) => {
    const lg = mk("g", {}, g);
    return {
      x: slotX(i),
      el: solid(lg),
      rib: mk("path", { class: "nf lo" }, lg),
      pip: flatDot(lg, C, 1.1, "dot off"),
      tw: tween(0),
      drawn: NaN,
    };
  });

  function drawLeaf(L: Leaf, deg: number) {
    if (deg === L.drawn) return;
    L.drawn = deg;
    const th = rad(deg), c = Math.cos(th), s = Math.sin(th);
    const at = (lx: number, ly: number, lz: number): Vec2 => P(L.x + lx * c + lz * s, ly, BH + (-lx * s + lz * c));
    const vis = (q: Sample) => (q.nu * c) * cam[0] + q.nv * cam[1] + (-q.nu * s) * cam[2] >= -1e-6;
    const top = fRing.map((q) => at(q.u, q.v, LH)), bot = fRing.map((q) => at(q.u, q.v, 0));
    put(L.el, {
      sil: poly(hull(top.concat(bot))),
      crease: open(run(fIn, vis).map((q) => at(q.u, q.v, LH))),
    });
    L.rib.setAttribute("d", seg(at(LT / 2 + 0.1, -LD / 2 + 6, LH - 7), at(LT / 2 + 0.1, LD / 2 - 6, LH - 7)));
    place(L.pip, at(0, LD / 2 - 5, LH + 0.4));
  }

  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const L of leaves) {
      drawLeaf(L, tval(L.tw, now));
      if (!tdone(L.tw, now)) m = true;
    }
    return m;
  });
  bag.add(B.unregister);

  const angleFor = (f: number, i: number) => {
    const a = f < 0 ? REST_IDX : f;
    if (i === a) return f < 0 ? -4 : 0;
    const sign = i < a ? -1 : 1, dist = Math.abs(i - a);
    return sign * (f < 0 ? 12 + dist * 4 : 18 + (dist === 1 ? 8 : dist * 4));
  };

  function choose(f: number, now: number) {
    if (f === picked) return;
    picked = f;
    const a = f < 0 ? REST_IDX : f;
    leaves.forEach((L, i) => {
      tset(L.tw, angleFor(f, i), now, Math.abs(i - a) * step);
      L.el.sil.classList.toggle("hi", i === a);
      L.pip.classList.toggle("dot", i === a);
      L.pip.classList.toggle("off", i !== a);
    });
    read.textContent = f < 0 ? "rest" : `pane 0${f + 1}`;
    B.wake();
  }

  leaves.forEach((L, i) => { L.tw = tween(angleFor(-1, i)); drawLeaf(L, angleFor(-1, i)); });
  choose(-1, -1e9);

  const mids = leaves.map((L) => P(L.x, 0, BH + LH / 2)[0]);
  function pick(p: Vec2): number {
    if (p[1] < 40 || p[1] > 280) return -1;
    let best = -1, bd = 32;
    mids.forEach((mx, i) => { const d = Math.abs(p[0] - mx); if (d < bd) { bd = d; best = i; } });
    return best;
  }

  bag.add(pointer(stage, {
    move: (p) => choose(pick(p), performance.now()),
    leave: () => choose(-1, performance.now()),
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { step = clamp(v, 0, 120); const f = picked; picked = -2; choose(f, performance.now()); },
    destroy: bag.dispose,
  };
};
