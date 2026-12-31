import { Cam, clamp, facing, fit, prism, proj, rings, seg, type Ring, type Vec2, type Vec3 } from "../core/iso";
import { tdone, tset, tval, tween } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";
import { TABLE } from "../intensity";

/**
 * Breadcrumbs: five stepped path tiles descending across a slotted plinth,
 * linked by dim dashes underneath. Hovering any tile elevates it and its
 * entire ancestor trail in staggered order while trailing steps drop down.
 * The slider sets the maximum elevation, in viewBox units.
 */

const N = 5, TW = 18, TD = 26, GAP = 5, PITCH = TW + GAP, TH = 4, BH = 4;
const W = N * TW + (N - 1) * GAP + 16, D = TD + 18, S = 2.05;

export const TOUR: Tour = [[126, 146], [200, 166], [274, 186], null];

type Step = { x: number; ring: Ring; inner: Ring; el: Solid; pip: SVGEllipseElement; tw: ReturnType<typeof tween>; drawn: number };

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let lift = value, picked = -2;
  const MAX = TABLE.breadcrumbs[2];

  const C = Cam(45, 0.5, S);
  const ext: Vec3[] = [[-W / 2, -D / 2, 0], [W / 2, D / 2, 0], [-W / 2, -D / 2, BH + MAX + TH], [W / 2, D / 2, BH + MAX + TH]];
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [bR, bI] = rings(-W / 2, -D / 2, W / 2, D / 2, 5, 1.4);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, BH));

  const xOf = (i: number) => (i - (N - 1) / 2) * PITCH;
  const link = mk("path", { class: "nf dash" }, g);
  link.setAttribute("d", seg(P(xOf(0), 0, BH + 0.1), P(xOf(N - 1), 0, BH + 0.1)));

  const steps: Step[] = Array.from({ length: N }, (_, i) => {
    const x = xOf(i), [ring, inner] = rings(x - TW / 2, -TD / 2, x + TW / 2, TD / 2, 3, 1);
    const sg = mk("g", {}, g);
    return { x, ring, inner, el: solid(sg), pip: flatDot(sg, C, 1.3, "dot off"), tw: tween(0), drawn: NaN };
  });

  function drawStep(st: Step, z: number) {
    if (z === st.drawn) return;
    st.drawn = z;
    put(st.el, prism(P, front, st.ring, st.inner, z, z + TH));
    place(st.pip, P(st.x, 0, z + TH + 0.2));
  }

  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const st of steps) { drawStep(st, tval(st.tw, now)); if (!tdone(st.tw, now)) m = true; }
    return m;
  });
  bag.add(B.unregister);

  const zTarget = (f: number, i: number) => {
    const a = f < 0 ? N - 1 : f;
    if (i > a) return BH + 1.2;
    const base = f < 0 ? lift * 0.45 : lift;
    return BH + 2 + base * (0.35 + 0.65 * ((i + 1) / (a + 1)));
  };

  function choose(f: number, now: number) {
    if (f === picked) return;
    picked = f;
    const a = f < 0 ? N - 1 : f;
    steps.forEach((st, i) => {
      tset(st.tw, zTarget(f, i), now, Math.abs(i - a) * 35);
      st.el.sil.classList.toggle("hi", i === a);
      st.pip.classList.toggle("dot", i === a);
      st.pip.classList.toggle("m", f >= 0 && i < a);
      st.pip.classList.toggle("off", f < 0 ? i !== a : i > a);
    });
    read.textContent = f < 0 ? "rest" : f === 0 ? "root" : `step 0${f + 1}`;
    B.wake();
  }

  steps.forEach((st, i) => { st.tw = tween(zTarget(-1, i)); drawStep(st, zTarget(-1, i)); });
  choose(-1, -1e9);

  const mids = steps.map((st, i) => P(st.x, 0, zTarget(-1, i) + TH / 2)[0]);
  function pick(p: Vec2): number {
    if (p[1] < 50 || p[1] > 270) return -1;
    let best = -1, bd = 28;
    mids.forEach((mx, i) => { const d = Math.abs(p[0] - mx); if (d < bd) { bd = d; best = i; } });
    return best;
  }

  bag.add(pointer(stage, {
    move: (p) => choose(pick(p), performance.now()),
    leave: () => choose(-1, performance.now()),
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { lift = clamp(v, 6, MAX); const f = picked; picked = -2; choose(f, performance.now()); },
    destroy: bag.dispose,
  };
};
