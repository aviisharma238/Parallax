import { Cam, circ, clamp, facing, fit, poly, prism, proj, rad, rings, seg, unproj, type Ring, type Vec2, type Vec3 } from "../core/iso";
import { spring, stepS, tdone, tset, tval, tween } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";

/**
 * Cache: eight stepped memory cells arranged around a recessed bus ring,
 * scanned by a pivoting rotary read arm from the central hub. Hovering a slot
 * aims the arm and promotes that slot with radial ripples. The slider sets the
 * ripple stagger, in ms.
 */

const N = 8, R_PLAT = 44, R_RING = 28, BH = 5, SH = 6, LIFT = 12, REST_IDX = 2, S = 2.02;

export const TOUR: Tour = [[142, 146], [200, 122], [258, 178], null];

type Slot = { i: number; a: number; x: number; y: number; ring: Ring; inner: Ring; link: SVGPathElement; el: Solid; pip: SVGEllipseElement; tw: ReturnType<typeof tween>; drawn: number };

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let step = value, picked = -2;

  const C = Cam(45, 0.5, S);
  const ext: Vec3[] = [[-R_PLAT, -R_PLAT, 0], [R_PLAT, R_PLAT, 0], [-R_PLAT, R_PLAT, BH + SH + LIFT + 6], [R_PLAT, -R_PLAT, BH + SH + LIFT + 6]];
  fit(C, ext, 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const platR = circ(R_PLAT, 64), platI = circ(R_PLAT - 2.4, 64);
  reflect(svg, g, P, front, platR, 0, 8);
  put(solid(g), prism(P, front, platR, platI, 0, BH));

  // Recessed circular bus track on platter
  mk("path", { class: "nf lo", d: poly(circ(R_RING, 48).map((q): Vec2 => P(q.u, q.v, BH + 0.05))) }, g);

  const links = Array.from({ length: N }, (_, i) => {
    const a = (i / N) * Math.PI * 2 + Math.PI / 8;
    return mk("path", { class: "nf dash", d: seg(P(0, 0, BH + 0.1), P(R_RING * Math.cos(a), R_RING * Math.sin(a), BH + 0.1)) }, g);
  });

  const slots: Slot[] = [];
  for (let i = 0; i < N; i++) {
    const a = (i / N) * Math.PI * 2 + Math.PI / 8, x = R_RING * Math.cos(a), y = R_RING * Math.sin(a);
    const [ring, inner] = rings(x - 6.2, y - 6.2, x + 6.2, y + 6.2, 2.0, 0.7);
    slots.push({ i, a, x, y, ring, inner, link: links[i], el: solid(g), pip: null as unknown as SVGEllipseElement, tw: tween(BH), drawn: NaN });
  }
  slots.sort((a, b) => (a.x + a.y) - (b.x + b.y));
  for (const s of slots) {
    s.el.g.parentNode?.appendChild(s.el.g);
    s.pip = flatDot(s.el.g, C, 1.2, "dot off");
  }

  // Central hub & rotary read/write arm
  const hub = solid(g), [hR, hI] = [circ(8.5, 28), circ(7.1, 28)];
  put(hub, prism(P, front, hR, hI, BH, BH + 9));
  const arm = mk("path", { class: "sil hi" }, g);
  const armHead = flatDot(g, C, 1.4, "dot");

  const spArm = spring((REST_IDX / N) * 360 + 22.5, { k: 140, c: 18, eps: 0.05 });
  let drawnArm = NaN;

  function drawArm(deg: number) {
    if (deg === drawnArm) return;
    drawnArm = deg;
    const a = rad(deg), ca = Math.cos(a), sa = Math.sin(a), nx = -sa * 2.2, ny = ca * 2.2;
    const zArm = BH + 9.5;
    arm.setAttribute("d", poly([P(nx, ny, zArm), P(ca * 21 + nx * 0.5, sa * 21 + ny * 0.5, zArm), P(ca * 21 - nx * 0.5, sa * 21 - ny * 0.5, zArm), P(-nx, -ny, zArm)]));
    place(armHead, P(ca * 20, sa * 20, zArm + 0.2));
  }

  function drawSlot(s: Slot, z: number) {
    if (z === s.drawn) return;
    s.drawn = z;
    put(s.el, prism(P, front, s.ring, s.inner, z, z + SH));
    place(s.pip, P(s.x, s.y, z + SH + 0.25));
  }

  const B = register(stage, (dt, now) => {
    let m = stepS(spArm, dt);
    drawArm(spArm.x);
    for (const s of slots) { drawSlot(s, tval(s.tw, now)); if (!tdone(s.tw, now)) m = true; }
    return m;
  });
  bag.add(B.unregister);

  const ringDist = (i: number, a: number) => { const d = Math.abs(i - a); return Math.min(d, N - d); };
  const shortest = (from: number, to: number) => from + ((((to - from) % 360) + 540) % 360 - 180);

  function choose(f: number, now: number) {
    if (f === picked) return;
    picked = f;
    const a = f < 0 ? REST_IDX : f;
    spArm.t = shortest(spArm.x, (a / N) * 360 + 22.5);
    for (const s of slots) {
      const d = ringDist(s.i, a);
      const z = d === 0 ? (f < 0 ? BH + LIFT * 0.55 : BH + LIFT) : BH + Math.max(0, (2 - d) * 2.5);
      tset(s.tw, z, now, d * step);
      const active = s.i === a;
      s.el.sil.classList.toggle("hi", active);
      s.link.classList.toggle("dash", !active);
      s.link.classList.toggle("hi", active);
      s.pip.classList.toggle("dot", active);
      s.pip.classList.toggle("off", !active);
    }
    hub.sil.classList.toggle("hi", f >= 0);
    read.textContent = f < 0 ? "rest" : `slot 0${f + 1} · hit`;
    B.wake();
  }

  for (const s of slots) {
    const d = ringDist(s.i, REST_IDX);
    const z0 = d === 0 ? BH + LIFT * 0.55 : BH + Math.max(0, (2 - d) * 2.5);
    s.tw = tween(z0);
    drawSlot(s, z0);
  }
  drawArm(spArm.x);
  choose(-1, -1e9);

  function pick(p: Vec2): number {
    const [ux, uy] = unproj(C, p[0], p[1], BH + SH);
    if (Math.hypot(ux, uy) > R_PLAT + 8) return -1;
    let best = -1, bd = 18;
    for (const s of slots) {
      const d = Math.hypot(ux - s.x, uy - s.y);
      if (d < bd) { bd = d; best = s.i; }
    }
    return best;
  }

  bag.add(pointer(stage, { move: (p) => choose(pick(p), performance.now()), leave: () => choose(-1, performance.now()) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { step = clamp(v, 0, 140); const f = picked; picked = -2; choose(f, performance.now()); }, destroy: bag.dispose };
};
