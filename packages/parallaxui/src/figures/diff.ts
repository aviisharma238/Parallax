import { Cam, clamp, facing, fit, prism, proj, rings, seg, type Ring, type Vec2, type Vec3 } from "../core/iso";
import { tdone, tset, tval, tween } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Solid, type Tour } from "../core/stage";
import { TABLE } from "../intensity";

/**
 * Diff: twin parallel code plates comparing six lines of varying widths —
 * unchanged (=), modified (~), removed (-), and added (+). Hovering lifts
 * changed lines along z with dashed comparison guides.
 */

const N = 6, PW = 36, PD = 72, GAP_X = 16, BH = 4.5, TH = 3.2, S = 1.92;
const LINES: readonly { kind: "=" | "~" | "-" | "+"; lw: number; rw: number }[] = [
  { kind: "=", lw: 22, rw: 22 },
  { kind: "~", lw: 16, rw: 26 },
  { kind: "-", lw: 24, rw: 0 },
  { kind: "+", lw: 0, rw: 25 },
  { kind: "~", lw: 27, rw: 15 },
  { kind: "=", lw: 19, rw: 19 },
];
const REST_IDX = 1;

export const TOUR: Tour = [[180, 130], [200, 166], [220, 200], null];

type Row = {
  y: number;
  kind: "=" | "~" | "-" | "+";
  lw: number; rw: number;
  leftRing: Ring | null; leftIn: Ring | null;
  rightRing: Ring | null; rightIn: Ring | null;
  leftEl: Solid | null; rightEl: Solid | null;
  link: SVGPathElement;
  pip: SVGEllipseElement;
  tw: ReturnType<typeof tween>;
  drawn: number;
};

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let lift = value, picked = -2;
  const MAX = TABLE.diff[2], BW = PW * 2 + GAP_X + 16, BD = PD + 14;

  const C = Cam(45, 0.5, S);
  fit(C, [[-BW / 2, -BD / 2, 0], [BW / 2, BD / 2, 0], [-BW / 2, -BD / 2, BH + MAX + 8], [BW / 2, BD / 2, BH + MAX + 8]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  const [bR, bI] = rings(-BW / 2, -BD / 2, BW / 2, BD / 2, 5, 1.5);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, BH));

  const lx = -(PW + GAP_X) / 2, rx = (PW + GAP_X) / 2;
  const [lPR, lPI] = rings(lx - PW / 2, -PD / 2, lx + PW / 2, PD / 2, 3, 1.1);
  const [rPR, rPI] = rings(rx - PW / 2, -PD / 2, rx + PW / 2, PD / 2, 3, 1.1);
  put(solid(g), prism(P, front, lPR, lPI, BH, BH + 2.4));
  put(solid(g), prism(P, front, rPR, rPI, BH, BH + 2.4));

  const pitch = (PD - 12) / N;
  const rows: Row[] = LINES.map(({ kind, lw, rw }, i) => {
    const y = (i - (N - 1) / 2) * pitch;
    const link = mk("path", { class: "nf dash" }, g);
    const lx0 = lx - PW / 2 + 4, rx0 = rx - PW / 2 + 4;
    const [leftRing, leftIn] = lw ? rings(lx0, y - 3.4, lx0 + lw, y + 3.4, 1.2, 0.45) : [null, null];
    const [rightRing, rightIn] = rw ? rings(rx0, y - 3.4, rx0 + rw, y + 3.4, 1.2, 0.45) : [null, null];
    const leftEl = lw ? solid(g) : null;
    const rightEl = rw ? solid(g) : null;
    const pip = flatDot(g, C, 1.1, "dot off");
    return { y, kind, lw, rw, leftRing, leftIn, rightRing, rightIn, leftEl, rightEl, link, pip, tw: tween(0), drawn: NaN };
  });

  function drawRow(r: Row, dz: number) {
    if (dz === r.drawn) return;
    r.drawn = dz;
    const z0 = BH + 2.4 + (r.kind === "-" ? dz : dz * 0.45);
    const z1 = BH + 2.4 + (r.kind === "-" ? 0 : dz);
    if (r.leftEl && r.leftRing && r.leftIn) put(r.leftEl, prism(P, front, r.leftRing, r.leftIn, z0, z0 + TH));
    if (r.rightEl && r.rightRing && r.rightIn) put(r.rightEl, prism(P, front, r.rightRing, r.rightIn, z1, z1 + TH));
    const xL = r.lw ? lx - PW / 2 + 4 + r.lw : lx + PW / 2 - 4;
    const xR = rx - PW / 2 + 4;
    r.link.setAttribute("d", seg(P(xL, r.y, z0 + TH / 2), P(xR, r.y, z1 + TH / 2)));
    place(r.pip, P(r.rw ? rx + PW / 2 - 4 : lx + PW / 2 - 4, r.y, (r.rw ? z1 : z0) + TH + 0.2));
  }

  const B = register(stage, (_dt, now) => {
    let m = false;
    for (const r of rows) { drawRow(r, tval(r.tw, now)); if (!tdone(r.tw, now)) m = true; }
    return m;
  });
  bag.add(B.unregister);

  const dzFor = (f: number, i: number) => {
    const a = f < 0 ? REST_IDX : f, kind = rows[i].kind;
    if (kind === "=") return i === a ? (f < 0 ? 1 : 3) : 0.6;
    if (i === a) return f < 0 ? lift * 0.55 : lift;
    return f < 0 ? 3.5 : Math.max(1, lift * 0.25);
  };

  function choose(f: number, now: number) {
    if (f === picked) return;
    picked = f;
    const a = f < 0 ? REST_IDX : f;
    rows.forEach((r, i) => {
      tset(r.tw, dzFor(f, i), now, Math.abs(i - a) * 35);
      r.rightEl?.sil.classList.toggle("hi", i === a);
      r.leftEl?.sil.classList.toggle("hi", i === a);
      r.pip.classList.toggle("dot", i === a);
      r.pip.classList.toggle("m", r.kind !== "=" && i !== a);
      r.pip.classList.toggle("off", r.kind === "=" && i !== a);
    });
    read.textContent = f < 0 ? "rest" : `ln 0${f + 1} · ${rows[f].kind}`;
    B.wake();
  }

  rows.forEach((r, i) => { r.tw = tween(dzFor(-1, i)); drawRow(r, dzFor(-1, i)); });
  choose(-1, -1e9);

  const mids = rows.map((r) => P(0, r.y, BH + 4)[1]);
  function pick(p: Vec2): number {
    if (p[0] < 95 || p[0] > 305) return -1;
    let best = -1, bd = 22;
    mids.forEach((my, i) => { const d = Math.abs(p[1] - my); if (d < bd) { bd = d; best = i; } });
    return best;
  }

  bag.add(pointer(stage, { move: (p) => choose(pick(p), performance.now()), leave: () => choose(-1, performance.now()) }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { lift = clamp(v, 6, MAX); const f = picked; picked = -2; choose(f, performance.now()); }, destroy: bag.dispose };
};
