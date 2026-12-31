import { Cam, clamp, facing, fit, poly, prism, proj, ringAt, rings, rrect, seg, unproj, type Vec3 } from "../core/iso";
import { tdone, tset, tval, tween } from "../core/motion";
import { disposer, mk, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";

/**
 * Ingest: a storage chassis with an open front display window and three right-end
 * drive slits, topped by a three-lane intake chute. Three cubes hover poised
 * above the chute and drop down inside the bottom box, visible through the front
 * cutout window. The slider sets the hover height above the chute.
 */

const W = 82, D = 38, CH = 26, CW = 48, CD = 18, CHUTE_H = 16, S = 1.9;
const CUBES = [-14, 0, 14] as const;

export const TOUR: Tour = [[182, 118], [200, 152], [218, 186], null];

type Cube = { x: number; el: Solid; mark: SVGPathElement; tw: ReturnType<typeof tween>; drawn: number };

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let hoverAlt = value, over = false, picked = -2;

  const C = Cam(45, 0.5, S);
  const ext: Vec3[] = [[-W / 2, -D / 2, 0], [W / 2, D / 2, 0], [-W / 2, D / 2, CH + CHUTE_H + 34], [W / 2, -D / 2, CH + CHUTE_H + 34]];
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  // 1. Bottom box base floor & back shell (behind the interior window cavity)
  const [bR, bI] = rings(-W / 2, -D / 2, W / 2, D / 2, 5, 1.5);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, 7));

  const [backR, backI] = rings(-W / 2, -D / 2, W / 2, -4, 4, 1.2);
  put(solid(g), prism(P, front, backR, backI, 7, CH));

  // Left pillar beside cutout window
  const [lpR, lpI] = rings(-W / 2, -3.5, -31, D / 2, 2.5, 0.8);
  put(solid(g), prism(P, front, lpR, lpI, 7, 20));

  // 2. Three cubes (painted INSIDE the chamber so they drop cleanly behind the top bar & right pillar!)
  const cx = -7, cy = 4;
  const cubes: Cube[] = CUBES.map((dx) => ({
    x: cx + dx,
    el: solid(g),
    mark: mk("path", { class: "nf lo" }, g),
    tw: tween(0),
    drawn: NaN,
  }));

  // 3. Right pillar + 3 drive bay slits (frames the right side of the front cutout!)
  const [rpR, rpI] = rings(17, -3.5, W / 2, D / 2, 2.5, 0.8);
  put(solid(g), prism(P, front, rpR, rpI, 7, 20));
  mk("path", { class: "nf lo", d: [8, 13.5, 19].map((z) => seg(P(W / 2 + 0.1, -10, z), P(W / 2 + 0.1, 10, z))).join("") }, g);

  // 4. Top cap rim of the bottom box (z = 20..26, leaving the front cutout 7..20 genuinely open!)
  put(solid(g), prism(P, front, bR, bI, 20, CH));

  // 5. Top intake chute behind the cubes' upper hover path
  const [chR, chI] = rings(cx - CW / 2, cy - CD / 2 - 4, cx + CW / 2, cy + CD / 2 - 4, 3.5, 1.2);
  put(solid(g), prism(P, front, chR, chI, CH, CH + CHUTE_H));
  mk("path", {
    class: "nf lo",
    d: poly(ringAt(P, rrect(cx - CW / 2 + 3, cy - CD / 2 - 1, cx + CW / 2 - 3, cy + CD / 2 - 7, 2, 3), CH + CHUTE_H + 0.05)) +
      [-7, 7].map((dx) => seg(P(cx + dx, cy - CD / 2 - 1, CH + CHUTE_H + 0.05), P(cx + dx, cy + CD / 2 - 7, CH + CHUTE_H + 0.05))).join(""),
  }, g);

  // Vertical dashed drop tracks down into the bottom box window
  mk("path", { class: "nf dash", d: CUBES.map((dx) => seg(P(cx + dx, cy, 12), P(cx + dx, cy, CH + CHUTE_H + 22))).join("") }, g);

  function drawCube(c: Cube, z: number) {
    if (z === c.drawn) return;
    c.drawn = z;
    const [r, i] = rings(c.x - 5.2, cy - 5.2, c.x + 5.2, cy + 5.2, 1.8, 0.6);
    put(c.el, prism(P, front, r, i, z, z + 7));
    c.mark.setAttribute("d", seg(P(c.x - 2.5, cy, z + 7.05), P(c.x + 2.5, cy, z + 7.05)));
  }

  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const c of cubes) { drawCube(c, tval(c.tw, now)); if (!tdone(c.tw, now)) m = true; }
    return m;
  });
  bag.add(B.unregister);

  const zRest = () => CH + CHUTE_H + hoverAlt * 0.45;
  const zPoised = () => CH + CHUTE_H + hoverAlt;
  const zStored = 9; // inside the bottom box's open front cutout window (7..20)!

  function choose(f: number, now: number) {
    if (f === picked) return;
    picked = f;
    const a = f < 0 ? 1 : f;
    cubes.forEach((c, i) => {
      const target = !over ? zRest() : i === a ? zStored : zPoised();
      tset(c.tw, target, now, Math.abs(i - a) * 40);
      c.el.sil.classList.toggle("hi", !over || i === a);
    });
    read.textContent = !over ? "rest" : `slot 0${a + 1} · stored`;
    B.wake();
  }

  cubes.forEach((c) => { c.tw = tween(zRest()); drawCube(c, zRest()); });
  choose(-1, -1e9);

  const mids = cubes.map((c) => P(c.x, cy, CH)[0]);
  bag.add(pointer(stage, {
    move: (p) => {
      const [ux, uy] = unproj(C, p[0], p[1], CH);
      over = Math.abs(ux) <= W / 2 + 10 && Math.abs(uy) <= D / 2 + 16;
      if (!over) { choose(-1, performance.now()); return; }
      let best = 1, bd = Infinity;
      mids.forEach((mx, i) => { const d = Math.abs(p[0] - mx); if (d < bd) { bd = d; best = i; } });
      choose(best, performance.now());
    },
    leave: () => { over = false; choose(-1, performance.now()); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { hoverAlt = clamp(v, 8, 28); const f = picked; picked = -2; choose(f, performance.now()); },
    destroy: bag.dispose,
  };
};
