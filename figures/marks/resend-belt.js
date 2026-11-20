/**
 * Resend, belt: the R lies on the top of a low rounded block, and the letters
 * it sends come out from under it, through a slot at the foot of its front,
 * onto a belt that runs on while the pointer is over the figure. At the end of
 * the belt each letter tips into a tray and lies on the ones before it. When
 * the pointer leaves, the belt runs down and stops. At rest one letter is on
 * the belt and two are in the tray. The slider is the belt's speed.
 */
const {
  Cam, clamp, facing, fit, open, poly, prism, proj, rad, seg, solid, put,
  spring, stepS, disposer, mk, pointer, register,
} = HL;

const T = 16, W = 48, BH = 7, BW = 17, GAP = 30, X0 = W - 11, XE = W + 96, LIFT = 1.2;
const TX0 = XE + 3, TX1 = XE + 47, TY = 24, RIM = 5, KEEP = 4, HOP = 560;

/** A rounded footprint as a ring of samples {u, v, nu, nv}, smooth at the corners. */
function rr(x0, y0, x1, y1, r, n = 16) {
  const out = [];
  for (const [cu, cv, a0] of [[x1 - r, y1 - r, 0], [x0 + r, y1 - r, 90], [x0 + r, y0 + r, 180], [x1 - r, y0 + r, 270]])
    for (let k = 0; k <= n; k++) { const a = rad(a0 + (90 * k) / n), c = Math.cos(a), s = Math.sin(a); out.push({ u: cu + r * c, v: cv + r * s, nu: c, nv: s }); }
  return out;
}

/** The R of the mark, read from its own path in the logo (411.6 square, y down), cubics sampled finely. */
const R = (() => {
  const d = "M251.761 0C331.485 0 378.9 47.4126 378.9 110.35C378.9 173.287 331.485 220.7 251.761 220.7H211.479L411.629 411.609H270.224L117.908 266.854C106.999 256.784 101.963 245.036 101.963 234.966C101.963 220.7 112.034 208.113 131.335 202.658L209.801 181.679C239.592 173.707 260.153 150.63 260.153 120.42C260.153 83.4968 229.941 62.0977 192.597 62.0977H0V0H251.761Z";
  const tok = d.match(/[A-Za-z]|-?[\d.]+/g), out = [], num = () => parseFloat(tok[i++]);
  let i = 0, cmd = "", x = 0, y = 0;
  while (i < tok.length && tok[i] !== "Z") {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    if (cmd === "C") {
      const [x1, y1, x2, y2, x3, y3] = Array.from({ length: 6 }, num), b = (a, b, c, e, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * e;
      for (let k = 1; k <= 20; k++) out.push([b(x, x1, x2, x3, k / 20), b(y, y1, y2, y3, k / 20)]);
      [x, y] = [x3, y3];
    } else { if (cmd !== "V") x = num(); if (cmd !== "H") y = num(); out.push([x, y]); }
  }
  const s = 56 / 411.6, c = 411.6 / 2;
  // lying on the panel: the mark's x along x, its top towards -y; the closing point repeats the first, so drop it
  return out.slice(0, -1).map(([px, py]) => [(px - c) * s, (py - c) * s]);
})();

/** A letter lying flat, in its own (a, b): 20 along the belt, 28 across it, its flap towards the slot. */
const BODY = rr(-10, -14, 10, 14, 2, 4).map((q) => [q.u, q.v]);
const FLAP = [[-8.6, -12.6], [2.4, 0], [-8.6, 12.6]];

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let speed = value;

  const C = Cam(45, 0.5, 1.4);
  fit(C, [[W, W, 0], [-W, -W, T + 4], [W, -W, 0], [-W, W, 0], [TX1, -TY, 0], [TX1, TY, 0], [TX0, -TY, RIM]], 200, 166);
  const P = proj(C), front = facing(C);
  const ring = (r, z) => r.map((q) => P(q.u, q.v, z));
  const frontRun = (r) => { const n = r.length, f = r.map(front); let s = f.findIndex((v, i) => v && !f[(i + n - 1) % n]); if (s < 0) return r; const o = []; for (let k = 0; k < n && f[(s + k) % n]; k++) o.push(r[(s + k) % n]); return o; };

  const g = mk("g", {}, svg);

  // the block: a rounded slab, its bevel along the front, and the panel inset in its top
  const block = mk("g", {}, g);
  const foot = rr(-W, -W, W, W, 14), bevel = rr(-W + 2.5, -W + 2.5, W - 2.5, W - 2.5, 11.5);
  put(solid(block), prism(P, front, foot, bevel, 0, T));
  mk("path", { class: "nf lo", d: poly(ring(rr(-W + 10, -W + 10, W - 10, W - 10, 8), T)) }, block);

  // the R, raised 4 from the panel: its foot, the walls that face you, their edges where they turn away, and its face
  const RH = 4, base = R.map(([x, y]) => P(x, y, T)), top = R.map(([x, y]) => P(x, y, T + RH)), up = top[0][1] - base[0][1];
  const area = base.reduce((a, p, i) => { const q = base[(i + 1) % base.length]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
  const faces = base.map((p, i) => { const q = base[(i + 1) % base.length], ex = q[0] - p[0]; return (area > 0 ? ex : -ex) > 0; });
  // a wall faces you when its outward normal points down the screen; with y down, that is its edge running one way along x
  let walls = "", turns = "";
  base.forEach((p, i) => {
    const j = (i + 1) % base.length, q = base[j];
    if (faces[i]) walls += poly([p, q, [q[0], q[1] + up], [p[0], p[1] + up]]);
    if (faces[i] !== faces[(i + base.length - 1) % base.length]) turns += seg(p, top[i]);
  });
  mk("path", { class: "sil", d: poly(base) }, block);
  mk("path", { class: "fo", d: walls }, block);
  mk("path", { class: "sil nf", d: turns }, block);
  const face = mk("path", { class: "sil hi", d: poly(top) }, block);

  // the slot at the foot of the front, and the dark inside just under its top edge
  mk("path", { class: "sil", d: poly([[-BW - 3, 0], [BW + 3, 0], [BW + 3, BH + 4], [-BW - 3, BH + 4]].map(([y, z]) => P(W, y, z))) }, block);
  mk("path", { class: "lo", d: seg(P(W, -BW - 1, BH + 2), P(W, BW + 1, BH + 2)) }, block);

  // the belt: a slab from the slot to the tray, and the slats across it that move as it runs
  const belt = mk("g", {}, g);
  put(solid(belt), prism(P, front, rr(W, -BW, XE, BW, 3, 4), null, 0, BH));
  const slats = Array.from({ length: Math.ceil((XE - W) / 12) + 1 }, () => mk("path", { class: "lo" }, belt));
  const onBelt = mk("g", {}, g);

  // the tray: an open box whose near walls are drawn again over what lies in it
  const tray = mk("g", {}, g);
  const outer = rr(TX0, -TY, TX1, TY, 5), inner = rr(TX0 + 3, -TY + 3, TX1 - 3, TY - 3, 2.5);
  put(solid(tray), prism(P, front, outer, null, 0, RIM));
  mk("path", { class: "nf lo", d: poly(ring(inner, RIM)) }, tray);
  const inTray = mk("g", {}, g);
  const lip = mk("g", {}, g), of = frontRun(outer), inf = frontRun(inner);
  mk("path", { class: "fo", d: poly([...ring(of, 0), ...ring(of, RIM).reverse()]) + poly([...ring(of, RIM), ...ring(inf, RIM).reverse()]) }, lip);
  mk("path", { class: "sil nf", d: open(ring(of, 0)) + seg(ring(of, 0)[0], ring(of, RIM)[0]) + seg(ring(of, 0)[of.length - 1], ring(of, RIM)[of.length - 1]) + open(ring(of, RIM)) }, lip);
  mk("path", { class: "nf lo", d: open(ring(inf, RIM)) }, lip);

  /** A letter: its three paths, drawn at (x, y, z) turned by h. */
  const letter = (parent) => { const grp = mk("g", {}, parent); return { grp, under: mk("path", { class: "lo" }, grp), body: mk("path", { class: "sil" }, grp), flap: mk("path", { class: "nf lo" }, grp) }; };
  function paint(L, x, y, z, h, slot) {
    const c = Math.cos(h), s = Math.sin(h), at = (pts) => pts.map(([a, b]) => [x + a * c - b * s, y + a * s + b * c]);
    // in the slot, what is still inside is pressed flat against its mouth: a straight cut, since the letter is square to it
    const hide = slot && x + 10 <= W, on = (pts, zz) => (hide ? "" : pts.map(([px, py]) => P(slot ? Math.max(px, W) : px, py, zz)));
    L.under.setAttribute("d", hide ? "" : poly(on(at(BODY), z - LIFT)));
    L.body.setAttribute("d", hide ? "" : poly(on(at(BODY), z)));
    L.flap.setAttribute("d", hide ? "" : open(on(at(FLAP), z)));
  }

  // letters: on the belt they ride at s - e; past its end they hop into the tray; in it they lie stacked
  let s = 0, sent = 0, hover = false;
  const vel = spring(0, { k: 30, c: 11 });
  const jitter = (k) => [((k * 37) % 11) - 5, ((k * 53) % 13) - 6, rad(((k * 29) % 17) - 8)];
  const riding = [{ e: -GAP, ...letter(onBelt) }], hopping = [], lying = [0, 1].map((k) => ({ ...letter(inTray), k }));
  sent = 2;

  // the letter d down a pile of n: the top ones askew, the deeper ones squared up under each other
  function trayAt(L, d, n) {
    const [jx, jy, jh] = jitter(L.k), f = clamp(1 - d / (KEEP - 1), 0, 1);
    return [(TX0 + TX1) / 2 + jx * f, jy * f, LIFT + 0.6 + Math.max(0, Math.min(n, KEEP) - 1 - d) * 1.2, jh * f];
  }
  const settle = (L, to, k) => { L.at = L.at ? L.at.map((v, i) => v + (to[i] - v) * k) : to; return to.some((v, i) => Math.abs(v - L.at[i]) > 0.02); };
  function lit() {
    const all = [...riding, ...hopping, ...lying];
    all.forEach((L) => L.body.classList.toggle("hi", false));
    face.classList.toggle("hi", !hover);
    if (hover && riding.length) riding[riding.length - 1].body.classList.toggle("hi", true);
  }

  function frame(dt, now) {
    let moving = stepS(vel, dt);
    s += vel.x * dt;
    // a new letter comes out as soon as the last one is a gap clear of the slot
    if (hover) {
      const last = riding[riding.length - 1];
      if (!last || s - last.e >= GAP) { riding.push({ e: last ? last.e + GAP : s, ...letter(onBelt) }); lit(); }
    }
    // a letter whose middle reaches the end of the belt leaves it for the tray
    while (riding.length && X0 + s - riding[0].e >= XE - 4) {
      const L = riding.shift();
      onBelt.removeChild(L.grp); inTray.append(L.grp);
      Object.assign(L, { k: sent++, t0: now, x0: XE - 4 });
      hopping.push(L);
    }
    // the slats come up out of the slot and go down over the far end: each narrows to nothing as it nears an end
    const slatPh = ((s % 12) + 12) % 12;
    slats.forEach((el, k) => { const x = W + slatPh + k * 12, hw = (BW - 2) * clamp(Math.min(x - W, XE - x) / 8, 0, 1);
      el.setAttribute("d", hw > 0.3 ? seg(P(x, -hw, BH), P(x, hw, BH)) : ""); });
    riding.forEach((L) => paint(L, X0 + s - L.e, 0, BH + LIFT, 0, true));
    // the hop: an arc over the rim, eased in and out, so it leaves the belt and lands on the pile without a knock
    hopping.slice().forEach((L) => {
      const p = clamp((now - L.t0) / HOP, 0, 1), e = p * p * (3 - 2 * p), [tx, ty, tz, th] = trayAt(L, 0, lying.length + 1);
      L.at = [L.x0 + (tx - L.x0) * e, ty * e, BH + LIFT + (tz - BH - LIFT) * e + 7 * Math.sin(Math.PI * e), th * e];
      if (p < 1) { moving = true; return; }
      hopping.splice(hopping.indexOf(L), 1);
      lying.push(L);
      // the tray keeps the last few: the oldest lies exactly under the next by now, so it goes unseen
      if (lying.length > KEEP + 1) lying.shift().grp.remove();
      read.textContent = hover ? `${sent} sent` : "rest";
    });
    // the pile eases to where it lies: each one settles down a step and squares up as a new one lands on it
    const n = lying.length, k = 1 - Math.exp(-dt * 7);
    lying.forEach((L, i) => { if (settle(L, trayAt(L, n - 1 - i, n), k)) moving = true; });
    [...hopping, ...lying].forEach((L) => paint(L, L.at[0], L.at[1], L.at[2], L.at[3], false));
    if (hover) moving = true;
    return moving;
  }

  const B = register(stage, frame);
  bag.add(B.unregister);

  function run(on) {
    if (on === hover) return;
    hover = on;
    vel.t = on ? speed : 0;
    read.textContent = on ? `${sent} sent` : "rest";
    lit();
    B.wake();
  }
  bag.add(pointer(stage, { move: () => run(true), leave: () => run(false) }));
  bag.add(() => svg.replaceChildren());
  lit();

  return {
    set: (v) => { speed = v; if (hover) { vel.t = v; B.wake(); } },
    destroy: bag.dispose,
  };
}

hairline({
  name: "resend-belt",
  means: "The R on its block: while the pointer is over it, the belt runs and the letters come out from under it into the tray.",
  rules: [5, 8, 10],
  range: [30, 45, 60],
  tour: [[200, 160], [260, 200], null],
  mount,
});
