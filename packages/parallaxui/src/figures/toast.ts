import { Cam, clamp, facing, fit, hull, poly, prism, proj, ringAt, rings, seg, type Vec2, type Vec3 } from "../core/iso";
import { tdone, tset, tval, tween } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";
import { TABLE } from "../intensity";

/**
 * Toast: three rounded notification plates cantilevered off a corner anchor
 * post. At rest the top card sits slightly pulled forward, bright. Hovering a
 * card slides it forward on its rail while nudging the others back. The
 * slider sets how far the picked card slides out.
 */

const N = 3, W = 74, D = 32, TH = 4.2, PITCH = 15, Z0 = 10, REST_PULL = 8, S = 2.05;
const NAMES = ["toast 01", "toast 02", "toast 03"];

export const TOUR: Tour = [[200, 126], [200, 160], [200, 196], null];

type Card = { z: number; el: Solid; lines: SVGPathElement; badge: SVGEllipseElement; tw: ReturnType<typeof tween>; drawn: number };

function inside(pt: Vec2, pg: readonly Vec2[]) {
  let c = false;
  for (let i = 0, j = pg.length - 1; i < pg.length; j = i++) {
    const [xi, yi] = pg[i], [xj, yj] = pg[j];
    if ((yi > pt[1]) !== (yj > pt[1]) && pt[0] < ((xj - xi) * (pt[1] - yi)) / (yj - yi) + xi) c = !c;
  }
  return c;
}

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let pull = value, picked = -2;
  const MAX = TABLE.toast[2];

  const C = Cam(45, 0.5, S);
  const ext: Vec3[] = [[-W / 2 - 8, -D / 2 - 8, 0], [W / 2 + MAX + 6, D / 2 + 8, 0], [-W / 2 - 8, -D / 2 - 8, Z0 + N * PITCH], [W / 2 + MAX + 6, D / 2 + 8, Z0 + N * PITCH]];
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [bR, bI] = rings(-W / 2 - 6, -D / 2 - 6, W / 2 + 6, D / 2 + 6, 6, 1.5);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, 4.5));

  const [postR, postI] = rings(-W / 2 - 2, -D / 2 - 2, -W / 2 + 6, -D / 2 + 6, 2, 0.7);
  put(solid(g), prism(P, front, postR, postI, 4.5, Z0 + (N - 1) * PITCH + TH + 2));

  const [cR, cI] = rings(-W / 2, -D / 2, W / 2, D / 2, 5, 1.3);
  const cards: Card[] = Array.from({ length: N }, (_, i) => {
    const cg = mk("g", {}, g);
    return {
      z: Z0 + i * PITCH,
      el: solid(cg),
      lines: mk("path", { class: "nf lo" }, cg),
      badge: flatDot(cg, C, 2.2, "dot off"),
      tw: tween(i === N - 1 ? REST_PULL : 0),
      drawn: NaN,
    };
  });

  function drawCard(c: Card, dx: number) {
    if (dx === c.drawn) return;
    c.drawn = dx;
    const shift = cR.map((q) => ({ ...q, u: q.u + dx })), shiftIn = cI.map((q) => ({ ...q, u: q.u + dx }));
    put(c.el, prism(P, front, shift, shiftIn, c.z, c.z + TH));
    const zt = c.z + TH;
    c.lines.setAttribute(
      "d",
      seg(P(dx - W / 2 + 18, -5, zt), P(dx + W / 2 - 10, -5, zt)) +
      seg(P(dx - W / 2 + 18, 4, zt), P(dx + W / 2 - 20, 4, zt)),
    );
    place(c.badge, P(dx - W / 2 + 10, 0, zt + 0.2));
  }

  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const c of cards) { drawCard(c, tval(c.tw, now)); if (!tdone(c.tw, now)) m = true; }
    return m;
  });
  bag.add(B.unregister);

  function choose(f: number, now: number) {
    if (f === picked) return;
    picked = f;
    const a = f < 0 ? N - 1 : f;
    cards.forEach((c, i) => {
      const target = f < 0 ? (i === a ? REST_PULL : 0) : (i === a ? pull : -2);
      tset(c.tw, target, now, Math.abs(i - a) * 35);
      c.el.sil.classList.toggle("hi", i === a);
      c.badge.classList.toggle("dot", i === a);
      c.badge.classList.toggle("off", i !== a);
    });
    read.textContent = f < 0 ? "rest" : NAMES[N - 1 - f];
    B.wake();
  }

  cards.forEach((c, i) => drawCard(c, i === N - 1 ? REST_PULL : 0));
  choose(-1, -1e9);

  function pick(p: Vec2): number {
    for (let i = N - 1; i >= 0; i--) {
      const dx = i === N - 1 ? REST_PULL : 0;
      const r = cR.map((q) => ({ ...q, u: q.u + dx }));
      const shape = hull(ringAt(P, r, cards[i].z + TH).concat(ringAt(P, r, cards[i].z)));
      if (inside(p, shape)) return i;
    }
    return -1;
  }

  bag.add(pointer(stage, {
    move: (p) => choose(pick(p), performance.now()),
    leave: () => choose(-1, performance.now()),
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { pull = clamp(v, 8, MAX); const f = picked; picked = -2; choose(f, performance.now()); },
    destroy: bag.dispose,
  };
};
