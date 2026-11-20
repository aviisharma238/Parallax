/**
 * Firecrawl, reader: a browser page stands on the ground, and the flame floats
 * in front of it, a reading head over its read-line. The pointer's height over
 * the page sets how far down it reads. Each part it passes peels off the face
 * like tape, twists flat and settles in order on a sheet that feeds out at the
 * page's foot, growing as it fills: the page, read into markdown. The heading
 * lands as a thick bar, list items behind a dash, the picture as a strip behind
 * a square. Where a part was, a dashed ghost stays. Going back up puts them back.
 * At rest the head has read the heading. The slider is how long a part flies, in ms.
 */
const {
  Cam, clamp, facing, fit, open, poly, prism, proj, rad, rings, rrect, seg, solid, put,
  spring, stepS, tween, tset, tval, tdone, disposer, mk, pointer, register,
} = HL;

const PW = 96, PH = 130, D = 3, T0 = 16, T1 = 126, REST = 30, FS = 2.2, UF = PW - 22, XF = 8;
const DX0 = 18, YL = 20, YR = -40, DT = 2, K = 0.5, N = 10, LAG = 0.55;
/** What the page holds, top to bottom: [kind, u0, u1, t]; kind 0 heading, 1 text, 2 picture, 3 list item. */
const ITEMS = [[0, 8, 62, 24], [1, 8, 88, 35], [1, 8, 84, 42], [1, 8, 58, 49], [2, 8, 52, 69],
  [3, 16, 70, 91], [3, 16, 80, 98], [3, 16, 60, 105], [1, 8, 86, 115], [1, 8, 64, 122]];
/** Each kind: half width on the page, half width on the sheet, where on the sheet it starts, its length there (0: as on the page). */
const KIND = [[1.8, 2.1, 14, 0], [0, 0, 14, 0], [12, 1.6, 9, 16], [0, 0, 10, 0]];

/** The flame of the mark, read from its own path (a 20 square, y down), cubics sampled finely. */
const F = (() => {
  const d = "M13.7605 6.61389C13.138 6.79867 12.6687 7.21667 12.3251 7.67073C12.2513 7.76819 12.0975 7.69495 12.1268 7.57552C12.7848 4.86978 11.9155 2.6209 9.20582 1.51393C9.06836 1.4576 8.92527 1.58097 8.96132 1.72519C10.1939 6.67417 5.00941 6.25673 5.66459 11.8671C5.67585 11.9634 5.56769 12.0293 5.48882 11.973C5.2432 11.7967 4.96885 11.4288 4.78069 11.1702C4.72548 11.0942 4.60605 11.1156 4.5807 11.2063C4.43085 11.7482 4.35986 12.2586 4.35986 12.7656C4.35986 14.7373 5.37333 16.473 6.90734 17.4791C6.99522 17.5366 7.10789 17.4543 7.07804 17.3535C6.99917 17.0887 6.95466 16.8093 6.95128 16.5203C6.95128 16.3429 6.96255 16.1615 6.99015 15.9925C7.05438 15.5677 7.20197 15.1632 7.44985 14.7948C8.29995 13.5188 10.0041 12.2862 9.73199 10.6125C9.71453 10.5066 9.83959 10.4368 9.91846 10.5094C11.119 11.6063 11.3567 13.0817 11.1595 14.405C11.1426 14.5199 11.2868 14.5813 11.3595 14.4912C11.5432 14.2613 11.7674 14.0596 12.0113 13.9081C12.0722 13.8703 12.1533 13.8991 12.1764 13.9667C12.3121 14.3616 12.5138 14.7323 12.7042 15.1029C12.9318 15.5485 13.0529 16.0573 13.0338 16.5958C13.0242 16.8578 12.9808 17.1113 12.9082 17.3524C12.8772 17.4543 12.9887 17.5394 13.0783 17.4808C14.6134 16.4747 15.6275 14.739 15.6275 12.7662C15.6275 12.0806 15.5075 11.4085 15.2804 10.7787C14.8044 9.45766 13.5966 8.46561 13.9019 6.74403C13.9166 6.66178 13.8405 6.59023 13.7605 6.61389Z";
  const tok = d.match(/[A-Za-z]|-?[\d.]+/g), out = [], num = () => parseFloat(tok[i++]);
  let i = 0, cmd = "", x = 0, y = 0;
  while (i < tok.length && tok[i] !== "Z") {
    if (/[A-Za-z]/.test(tok[i])) cmd = tok[i++];
    if (cmd === "C") {
      const [x1, y1, x2, y2, x3, y3] = Array.from({ length: 6 }, num), b = (a, b, c, e, t) => (1 - t) ** 3 * a + 3 * (1 - t) ** 2 * t * b + 3 * (1 - t) * t * t * c + t ** 3 * e;
      for (let k = 1; k <= 12; k++) out.push([b(x, x1, x2, x3, k / 12), b(y, y1, y2, y3, k / 12)]);
      [x, y] = [x3, y3];
    } else { x = num(); y = num(); out.push([x, y]); }
  }
  // in its own plane: a across to the right, b down, its foot at b = 8
  return out.slice(0, -1).map(([px, py]) => [(px - 10) * FS, (py - 9.5) * FS]);
})();

/**
 * A thin slab from two outlines of the same points on screen, its front and its back: the back's outline,
 * the walls that face you (those whose outward edge points the way the back is shifted), their turning edges, the front.
 */
function slab(front, back) {
  const n = front.length, o = [back[0][0] - front[0][0], back[0][1] - front[0][1]];
  const area = front.reduce((a, p, i) => { const q = front[(i + 1) % n]; return a + p[0] * q[1] - q[0] * p[1]; }, 0);
  const vis = front.map((p, i) => { const q = front[(i + 1) % n], ex = q[0] - p[0], ey = q[1] - p[1]; return (area > 0 ? ey * o[0] - ex * o[1] : ex * o[1] - ey * o[0]) > 0; });
  let walls = "", turns = "";
  front.forEach((p, i) => {
    const j = (i + 1) % n;
    if (vis[i]) walls += poly([p, front[j], back[j], back[i]]);
    if (vis[i] !== vis[(i + n - 1) % n]) turns += seg(p, back[i]);
  });
  return [poly(back), walls, turns, poly(front)];
}

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let fly = value;

  const C = Cam(45, 0.5, 1.6);
  fit(C, [[0, PW / 2, 0], [0, -PW / 2, 0], [-D, PW / 2, PH], [XF, PW / 2 - UF, PH + 24], [100, YL, 0], [100, YR, 0], [DX0, YR, 0]], 200, 162);
  const P = proj(C), front = facing(C);
  /** A point on the page's face, or a plane x in front of or behind it, from the page's own (u right, t down). */
  const W = (u, t, x = 0) => P(x, PW / 2 - u, PH - t);
  const ring = (q, x = 0) => q.map((p) => W(p.u, p.v, x));

  const g = mk("g", {}, svg);
  /** Draws a slab's four strings into four paths under parent; returns them so a moving one can be redrawn. */
  const draw = (parent, s, cls = "sil") => {
    const els = [mk("path", { class: "sil" }, parent), mk("path", { class: "fo" }, parent), mk("path", { class: "sil nf" }, parent), mk("path", { class: cls }, parent)];
    if (s) els.forEach((el, i) => el.setAttribute("d", s[i]));
    return els;
  };

  // the page: a thin standing sheet, its top bar (three dots, the address pill), and the picture's drawing
  const edge = rrect(0, 0, PW, PH, 2, 3);
  draw(g, slab(ring(edge), ring(edge, -D)));
  const dot = (u, t, r) => poly(Array.from({ length: 12 }, (_, k) => W(u + r * Math.cos(rad(k * 30)), t + r * Math.sin(rad(k * 30)))));
  mk("path", { class: "nf lo", d: [7, 12, 17].map((u) => dot(u, 7, 1.3)).join("") + poly(ring(rrect(24, 4.5, 88, 9.5, 2.5))) + seg(W(0, 14), W(PW, 14)) }, g);
  const art = mk("path", { class: "nf lo", d: open([[11, 78], [21, 67], [27, 72], [36, 62], [49, 78]].map(([u, t]) => W(u, t))) + dot(18, 63, 2.4) }, g);

  // where each part was: a dashed ghost on the face, under the part itself
  const ghosts = mk("path", { class: "nf lo dash" }, g);
  // the read-line across the face, a tick standing at each edge
  const line = mk("path", { class: "sil" }, g);

  // the sheet at the page's foot, which feeds out as parts land on it
  const sheet = solid(g), rowX = ITEMS.map((_, k) => DX0 + 8 + k * 7 + (k ? 3 : 0)), grow = spring(rowX[0] + 7, { k: 40, c: 13 });
  let sheetAt = NaN;

  // each part: on the page it lies on the face; peeling, its far end leads, twisting flat; landed it lies on the sheet
  const strips = mk("g", {}, g);
  const items = ITEMS.map(([kind, u0, u1, t], k) => {
    const [r0, r1, y0, l1] = KIND[kind];
    return { kind, u0, u1, t, r0, r1, x1: rowX[k], y1: YL - y0, len: l1 || (u1 - u0) * K,
      el: mk("path", { class: kind === 0 ? "sil" : kind === 2 ? "nf lo" : "lo" }, strips), tw: tween(k === 0 ? 1 : 0, fly), drawn: NaN, read: k === 0 };
  });
  ghosts.setAttribute("d", items.map((it) => it.r0
    ? poly([[it.u0, it.t - it.r0], [it.u1, it.t - it.r0], [it.u1, it.t + it.r0], [it.u0, it.t + it.r0]].map(([u, t]) => W(u, t, 0.2)))
    : seg(W(it.u0, it.t, 0.2), W(it.u1, it.t, 0.2))).join(""));

  /** A point of a part at s along it (0 its near end, 1 its far end), q of the way from the page to the sheet, lifted on the way. */
  function at3(it, s, q, dp = 0, ds = 0) {
    const p = [0.3, PW / 2 - it.u0 - (it.u1 - it.u0) * s + dp, PH - it.t], w = [it.x1, it.y1 - it.len * s + ds, DT + 0.2];
    return p.map((v, i) => v + (w[i] - v) * q + (i === 2 ? 14 * Math.sin(Math.PI * q) : 0));
  }
  /** Across the part at q: upright on the page, lying on the sheet. */
  const across = (q, r) => [r * Math.sin((Math.PI / 2) * q), 0, r * Math.cos((Math.PI / 2) * q)];
  const off = (c, h, m = 1) => P(...c.map((v, i) => v + h[i] * m));
  function paintItem(it, e) {
    if (it.drawn === e) return;
    it.drawn = e;
    const side = [], back = [];
    for (let i = 0; i <= N; i++) {
      const s = i / N, q = clamp(e * (1 + LAG) - LAG * (1 - s), 0, 1), c = at3(it, s, q);
      const h = across(q, it.r0 + (it.r1 - it.r0) * q + 1.3 * Math.sin(Math.PI * q));
      side.push(off(c, h)); back.unshift(off(c, h, -1));
    }
    let d = poly([...side, ...back]);
    const q = clamp(e * (1 + LAG) - LAG, 0, 1);
    if (it.kind === 3 || (it.kind === 2 && q > 0)) {
      // its mark before it: a list item's bullet that becomes a dash; the picture's square, only once it leaves
      const c = at3(it, 0, q, 4, 4.5), h = across(q, 1);
      const [ml, mw] = it.kind === 3 ? [0.9 + 0.7 * q, 0.9 - 0.3 * q] : [2.2 * q, 2.2 * q];
      d += poly([[1, 1], [-1, 1], [-1, -1], [1, -1]].map(([a, b]) => P(c[0] + h[0] * mw * b, c[1] - ml * a, c[2] + h[2] * mw * b)));
    }
    it.el.setAttribute("d", d);
  }

  // the head: the read-line at t down the page, the flame floating in front over its right end
  const flame = draw(g, null, "sil hi");
  const pos = spring(REST, { k: 30, c: 11 });
  let hover = false, drawnT = NaN, count = -1;
  function paintHead(t) {
    if (t === drawnT) return;
    drawnT = t;
    line.setAttribute("d", seg(W(-3, t, 0.4), W(PW + 3, t, 0.4)) + seg(W(-3, t - 3, 0.4), W(-3, t + 3, 0.4)) + seg(W(PW + 3, t - 3, 0.4), W(PW + 3, t + 3, 0.4)));
    const z = PH - t + 4 + 8 * FS, y = PW / 2 - UF, r = Math.SQRT1_2;
    const pts = (n) => F.map(([a, b]) => P(XF + (a + n) * r, y - (a - n) * r, z - b));
    slab(pts(1.5), pts(-1.5)).forEach((d, i) => flame[i].setAttribute("d", d));
  }

  const B = register(stage, (dt, now) => {
    let moving = stepS(pos, dt);
    paintHead(pos.x);
    let n = 0;
    items.forEach((it) => {
      const r = pos.x >= it.t - 2;
      if (r !== it.read) { it.read = r; it.tw.dur = fly; tset(it.tw, r ? 1 : 0, now, 0); }
      if (it.read) n++;
      paintItem(it, tval(it.tw, now));
      if (!tdone(it.tw, now)) moving = true;
    });
    art.classList.toggle("dash", items[4].read);
    grow.t = rowX[Math.max(0, n - 1)] + 7;
    if (stepS(grow, dt)) moving = true;
    if (grow.x !== sheetAt) { sheetAt = grow.x; put(sheet, prism(P, front, ...rings(DX0, YR, sheetAt, YL, 4, 2), 0, DT)); }
    if (n !== count) { count = n; read.textContent = hover ? `${n} lines` : "rest"; }
    return moving;
  });
  bag.add(B.unregister);

  /** The pointer, put on the page's plane (x 0), which never moves: its height there is how far down to read. */
  const zf = Math.sqrt(1 - C.k * C.k), cs = Math.cos(C.az), sn = Math.sin(C.az);
  function aim(p) {
    hover = p !== null;
    if (hover) { const y = -(p[0] - C.ox) / (C.S * sn), z = (y * cs * C.k - (p[1] - C.oy) / C.S) / zf; pos.t = clamp(PH - z, T0, T1); }
    else pos.t = REST;
    flame[3].classList.toggle("hi", !hover);
    line.classList.toggle("hi", hover);
    count = -1;
    B.wake();
  }
  bag.add(pointer(stage, { move: (p) => aim(p), leave: () => aim(null) }));
  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { fly = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "firecrawl-reader",
  means: "The flame reads a page: point down the page, and every part it passes peels off and settles, in order, on a sheet of markdown.",
  rules: [1, 5, 8, 10],
  range: [400, 700, 1000],
  tour: [[200, 110], [200, 170], [200, 230], null],
  mount,
});
