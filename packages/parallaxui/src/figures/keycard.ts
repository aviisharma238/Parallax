import { Cam, clamp, facing, fit, poly, prism, proj, ringAt, rings, rrect, seg, unproj } from "../core/iso";
import { spring, stepS } from "../core/motion";
import { disposer, flatDot, mk, place, pointer, put, reflect, register, solid, type FigureMount, type Tour } from "../core/stage";

/**
 * Keycard: a desktop magnetic-stripe swipe reader with a front-to-back guide
 * channel and three status LEDs. Moving across the reader swipes the beveled
 * keycard horizontally through the channel; crossing the read head lights the
 * LEDs. The slider sets the swipe travel range.
 */

const W = 74, D = 46, BH = 11, SLOT_Z = 4.5, CW = 44, CD = 28, REST_X = -22, S = 1.98;

export const TOUR: Tour = [[138, 174], [200, 162], [262, 152], null];

export const mount: FigureMount = ({ stage, svg, read }, value) => {
  const bag = disposer();
  let reach = value, over = false, aimX = REST_X;

  const C = Cam(45, 0.5, S);
  fit(C, [[-W / 2 - 22, -D / 2, 0], [W / 2 + 22, D / 2, 0], [-W / 2 - 22, D / 2, SLOT_Z + CD + 6], [W / 2 + 22, -D / 2, SLOT_Z + CD + 6]], 200, 166);
  const P = proj(C), front = facing(C), g = mk("g", {}, svg);

  // Base + back reader wall
  const [bR, bI] = rings(-W / 2, -D / 2, W / 2, D / 2, 5, 1.5);
  reflect(svg, g, P, front, bR, 0, 8);
  put(solid(g), prism(P, front, bR, bI, 0, SLOT_Z));
  const [backR, backI] = rings(-W / 2, -D / 2, W / 2, -3.5, 4, 1.2);
  put(solid(g), prism(P, front, backR, backI, SLOT_Z, BH));

  // Sliding keycard inside the horizontal swipe channel (y in [-2, 2])
  const cg = mk("g", {}, g), card = solid(cg);
  const stripe = mk("path", { class: "nf lo" }, cg);
  const chip = mk("path", { class: "nf lo" }, cg);
  const cardPip = flatDot(cg, C, 1.2, "dot");

  // Front reader wall with 3 status LEDs (covers card lower edge in channel!)
  const [frR, frI] = rings(-W / 2, 3.5, W / 2, D / 2, 4, 1.2);
  const frontWall = solid(g);
  put(frontWall, prism(P, front, frR, frI, SLOT_Z, BH));
  const leds = [-12, 0, 12].map((x) => {
    const p = flatDot(g, C, 1.4, "dot off");
    place(p, P(x, D / 2 - 7, BH + 0.25));
    return p;
  });
  const pad = rrect(-20, 7, 20, D / 2 - 11, 2.2, 4);
  mk("path", { class: "nf lo", d: poly(ringAt(P, pad, BH + 0.05)) }, g);

  const spX = spring(REST_X, { k: 120, c: 17, eps: 0.02 });
  let drawnX = NaN;

  function drawCard(x: number) {
    if (x === drawnX) return;
    drawnX = x;
    const [cR, cI] = rings(x - CW / 2, -1.8, x + CW / 2, 1.8, 1.2, 0.45);
    put(card, prism(P, front, cR, cI, SLOT_Z + 0.5, SLOT_Z + CD));
    stripe.setAttribute("d", seg(P(x - CW / 2 + 3, 1.9, SLOT_Z + 5.5), P(x + CW / 2 - 3, 1.9, SLOT_Z + 5.5)) + seg(P(x - CW / 2 + 3, 1.9, SLOT_Z + 8.5), P(x + CW / 2 - 3, 1.9, SLOT_Z + 8.5)));
    chip.setAttribute("d", poly([P(x - 12, 1.9, SLOT_Z + 14), P(x - 4, 1.9, SLOT_Z + 14), P(x - 4, 1.9, SLOT_Z + 20), P(x - 12, 1.9, SLOT_Z + 20)]));
    place(cardPip, P(x + CW / 2 - 6, 0, SLOT_Z + CD + 0.25));

    const reading = Math.abs(x) < 16 && over;
    const passed = x > 14 && over;
    leds.forEach((l, i) => {
      l.classList.toggle("dot", passed || (reading && i <= 1));
      l.classList.toggle("m", reading && i === 2);
      l.classList.toggle("off", !passed && !(reading && i <= 2));
    });
    frontWall.sil.classList.toggle("hi", passed);
    card.sil.classList.toggle("hi", !passed);
  }

  const B = register(stage, (dt) => {
    const m = stepS(spX, dt);
    drawCard(spX.x);
    return m;
  });
  bag.add(B.unregister);

  function retarget() {
    const maxSlide = 30 * reach;
    spX.t = over ? clamp(aimX, -maxSlide, maxSlide) : REST_X * reach;
    read.textContent = !over ? "rest" : spX.t > 14 ? "verified" : Math.abs(spX.t) < 14 ? "reading" : "swipe";
    B.wake();
  }
  drawCard(REST_X * reach);
  retarget();

  bag.add(pointer(stage, {
    move: (p) => {
      const [ux, uy] = unproj(C, p[0], p[1], BH);
      over = Math.abs(ux) <= W / 2 + 24 && Math.abs(uy) <= D / 2 + 16;
      aimX = ux;
      retarget();
    },
    leave: () => { over = false; retarget(); },
  }));
  bag.add(() => svg.replaceChildren());

  return { set: (v) => { reach = clamp(v, 0.4, 1.1); retarget(); }, destroy: bag.dispose };
};
