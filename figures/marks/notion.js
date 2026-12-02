/**
 * Notion: the mark's cube built as a box with a lid, its serif N a relief on
 * the front face, inside a framed panel. The lid is hinged on the far edge and
 * the pointer's height opens it, on a spring: low closes it, high throws it
 * back. Inside there is nothing: a bare well whose floor seam is the bright
 * mark at rest. Under the pointer the lid takes the bright stroke and the
 * read-out gives its angle and what the box holds, none. The slider is how far
 * the lid can open, in degrees.
 *
 * The pattern: a continuous position on one spring, read from the pointer's
 * own height (never from the moving lid), and an empty state built from a mark.
 */
const {
  Cam, clamp, facing, fillet, fit, hull, open, poly, proj, rad, ringAt, rrect, run, spring, stepS,
  disposer, mk, pointer, register,
} = PX;

const L = 96, H = 86, LT = 10, T = 9, F = 52, R = 12, RD = 3, REST = 58, WIDEST = 125;

/** A run of points ordered left to right on screen. */
const LR = (pts) => (pts[0][0] <= pts[pts.length - 1][0] ? pts : pts.slice().reverse());

/** The N, serif, thin stems and a thick diagonal, in a 100 × 100 box: s to the right, t up. */
const NG = [
  [0, 100], [38, 100], [79, 28], [79, 93], [68, 93], [68, 100], [100, 100], [100, 93], [88, 93], [88, 0],
  [68, 0], [21, 72], [21, 7], [33, 7], [33, 0], [0, 0], [0, 7], [12, 7], [12, 93], [0, 93],
];
const NW = 52, NH = 46;

/** A point of the lid, hinged on the far edge (x 0, z H): u away from the hinge, v along it, w through its thickness. */
const lidPt = (u, v, w, th) => {
  const c = Math.cos(rad(th)), s = Math.sin(rad(th));
  return [u * c - w * s, v, H + u * s + w * c];
};

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let widest = value, over = false;

  // Fitted to the box with the lid at rest, upright and thrown back as far as the slider allows.
  const C = Cam(45, 0.5, 1.12), ext = [];
  for (const th of [0, REST, 90, WIDEST]) for (const [u, v, w] of [[0, 0, LT], [0, L, LT], [L, 0, 0], [L, L, 0], [L, 0, LT], [L, L, LT]]) ext.push(lidPt(u, v, w, th));
  fit(C, ext.concat([[0, 0, 0], [L, 0, 0], [0, L, 0], [L, L, 0]]), 200, 166);
  const P = proj(C), front = facing(C);

  // Toward the camera, from the projection itself: the cross of its two screen rows, pointing up.
  const o = P(0, 0, 0), ax = [0, 1, 2].map((k) => [k === 0, k === 1, k === 2].map(Number));
  const a = ax.map((e) => P(...e)[0] - o[0]), b = ax.map((e) => P(...e)[1] - o[1]);
  let V = [a[1] * b[2] - a[2] * b[1], a[2] * b[0] - a[0] * b[2], a[0] * b[1] - a[1] * b[0]];
  if (V[2] < 0) V = V.map((n) => -n);

  const outer = rrect(0, 0, L, L, R, 6), inner = rrect(T, T, L - T, L - T, R - T, 4);
  const g = mk("g", {}, svg);

  // The box, far half: body, the opening, and the floor seam along the far walls.
  mk("path", { d: poly(hull(ringAt(P, outer, 0).concat(ringAt(P, outer, H)))), class: "sil" }, g);
  mk("path", { d: poly(ringAt(P, inner, H)), class: "nf" }, g);
  const seam = mk("path", { d: open(ringAt(P, run(inner, (q) => !front(q)), F)), class: "nf hi" }, g);

  // Near half: one opaque piece from the opening's near edge down to the foot, which hides the floor behind the near walls.
  const iF = LR(ringAt(P, run(inner, front), H)), oT = LR(ringAt(P, run(outer, front), H)), oB = LR(ringAt(P, run(outer, front), 0));
  mk("path", { d: poly([...iF, oT[oT.length - 1], ...oB.slice().reverse(), oT[0]]), class: "fo" }, g);
  mk("path", { d: open(oT), class: "nf lo" }, g);
  mk("path", { d: open(iF), class: "nf" }, g);
  mk("path", { d: open([oT[0], ...oB, oT[oT.length - 1]]), class: "nf sil" }, g);

  // The front face (x = L), seen from outside: s runs left to right on screen, which is y from L down to 0.
  const onFace = (s, z, d) => P(L + d, L - s, z);
  const panel = rrect(14, 11, L - 14, H - 11, 7, 5).map((q) => onFace(q.u, q.v, 0));
  mk("path", { d: poly(panel), class: "nf lo" }, g);
  const glyph = fillet(NG, NG.map(() => 1.6), 2).map(([s, t]) => [L / 2 - NW / 2 + (s * NW) / 100, H / 2 - NH / 2 + (t * NH) / 100]);
  mk("path", { d: poly(glyph.map(([s, z]) => onFace(s, z, 0))), class: "lo" }, g);
  mk("path", { d: poly(glyph.map(([s, z]) => onFace(s, z, RD))) }, g);

  // The lid, painted last: past 39° it stands beyond the hinge and covers nothing of the box.
  const lidRing = rrect(0, 0, L, L, R, 6), lidIn = rrect(1.2, 1.2, L - 1.2, L - 1.2, R - 1.2, 6);
  const lidSil = mk("path", { class: "sil" }, g), lidCr = mk("path", { class: "nf lo" }, g);
  const sp = spring(REST, { eps: 0.05 });
  let drawn = NaN;

  function drawLid() {
    const th = sp.x;
    if (th === drawn) return;
    drawn = th;
    const c = Math.cos(rad(th)), s = Math.sin(rad(th));
    const W = (q, w) => P(...lidPt(q.u, q.v, w, th));
    // which face is toward us, and which of its edges have the lid's thickness showing below them
    const wf = -s * V[0] + c * V[2] > 0 ? LT : 0;
    const side = (q) => q.nu * c * V[0] + q.nv * V[1] + q.nu * s * V[2] > 0;
    lidSil.setAttribute("d", poly(hull(lidRing.map((q) => W(q, 0)).concat(lidRing.map((q) => W(q, LT))))));
    lidCr.setAttribute("d", open(run(lidIn, side).map((q) => W(q, wf))));
  }
  drawLid();

  const B = register(stage, (dt) => {
    const m = stepS(sp, dt);
    drawLid();
    return m;
  });
  bag.add(B.unregister);

  // The pointer's height, between the closed lip and the lip held upright, is how far the lid opens.
  const yShut = P(L, L / 2, H + LT)[1], yUp = P(0, L / 2, H + L)[1];
  let py = null;
  function retarget() {
    over = py !== null;
    sp.t = over ? clamp((yShut - py) / (yShut - yUp), 0, 1) * widest : REST;
    lidSil.classList.toggle("hi", over);
    seam.classList.toggle("hi", !over);
    seam.classList.toggle("lo", over);
    read.textContent = over ? `lid ${Math.round(sp.t)}° · 0` : "rest";
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => { py = p[1]; retarget(); },
    leave: () => { py = null; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { widest = v; if (over) retarget(); },
    destroy: bag.dispose,
  };
}

parallax({
  name: "notion",
  means: "Notion's cube as a box: the pointer's height lifts the lid on a spring, and inside there are no pages.",
  rules: [1, 5, 6, 9],
  range: [75, 100, 125],
  tour: [[200, 40], [200, 120], [200, 160], [200, 200], null],
  mount,
});
