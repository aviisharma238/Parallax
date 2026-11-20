/**
 * Dropdown: a cascading shelf of four menu plates on an elevator post.
 * Moving vertically unrolls the tiers along the column; hovering a plate
 * tilts it forward on its spring and lights its detent pip.
 * The slider scales the vertical unroll expansion gap.
 */
const {
  Cam, clamp, facing, fit, flatDot, mk, open, place, pointer, poly,
  prism, proj, reflect, register, ringAt, rings, rrect, run, seg,
  solid, spring, stepS, disposer, put, unproj,
} = HL;

const PW = 74, PD = 24, PR = 4, PB = 1.2, PTH = 3.2;
const BW = 86, BD = 38, BR = 6, BB = 1.8;
const POST_R = 4;

function mount({ stage, svg, read }, value) {
  const bag = disposer();
  let gap = value;

  const C = Cam(45, 0.5, 2.45);
  fit(C, [[-BW / 2 - 8, -BD / 2 - 8, 0], [BW / 2 + 8, BD / 2 + 8, 0], [-PW / 2, -PD / 2, 75], [PW / 2 + 18, PD / 2, 75]], 200, 166);
  const P = proj(C), front = facing(C);
  const g = mk("g", {}, svg);

  // Base plinth
  const [bRing, bIn] = rings(-BW / 2, -BD / 2, BW / 2, BD / 2, BR, BB);
  reflect(svg, g, P, front, bRing, 0, 10);
  const bSolid = solid(g);
  put(bSolid, prism(P, front, bRing, bIn, 0, 4));

  // Guide spine / post
  const [postRing, postIn] = rings(-POST_R, -POST_R, POST_R, POST_R, 1.5, 0.5);
  const postSolid = solid(g);
  put(postSolid, prism(P, front, postRing, postIn, 4, 68));

  // 4 plates
  const N = 4;
  const [pRing, pIn] = rings(-PW / 2, -PD / 2, PW / 2, PD / 2, PR, PB);

  const plates = [];
  for (let i = 0; i < N; i++) {
    const pGrp = mk("g", {}, g);
    const pSol = solid(pGrp);
    const seam = mk("path", { class: "nf lo" }, pGrp);
    const dot = flatDot(pGrp, C, 1.1, "dot off");
    const spZ = spring(8 + i * 5, { k: 120, c: 16, eps: 0.01 });
    const spSlide = spring(0, { k: 130, c: 15, eps: 0.01 });
    const spTilt = spring(0, { k: 180, c: 18, eps: 0.001 });
    plates.push({ grp: pGrp, sol: pSol, seam, dot, spZ, spSlide, spTilt });
  }

  function drawPlate(i, zBase, slide, tilt) {
    const pl = plates[i];
    const z0 = zBase;
    const z1 = z0 + PTH;
    const dx = slide * 22;
    const dy = -slide * 4;
    const w = (x, y, z) => P(x + dx, y + dy, z + (y / (PD / 2)) * tilt);

    const topPts = pRing.map((q) => w(q.u, q.v, z1));
    const botPts = pRing.map((q) => w(q.u, q.v, z0));
    const inTop = pIn.map((q) => w(q.u, q.v, z1));

    const hullPts = HL.hull ? HL.hull(topPts.concat(botPts)) : topPts;
    pl.sol.sil.setAttribute("d", poly(hullPts));
    pl.sol.cr.setAttribute("d", open(inTop));

    pl.seam.setAttribute("d", seg(w(-PW / 2 + 10, -PD / 2 + 4, z1 + 0.1), w(-PW / 2 + 22, -PD / 2 + 4, z1 + 0.1)));
    place(pl.dot, P(PW / 2 - 8 + dx, dy, z1 + 0.8));
  }

  let activeIdx = -1;

  function updateTargets(now, unrollRatio) {
    const baseZ = 8;
    for (let i = 0; i < N; i++) {
      if (activeIdx >= 0) {
        plates[i].spZ.t = baseZ + i * (5.5 + gap * unrollRatio);
      } else {
        // Living accordion breath at rest
        const wave = 0.22 + 0.14 * Math.sin(now * 0.0022 + i * 0.75);
        plates[i].spZ.t = baseZ + i * (5.5 + gap * wave);
      }
    }
  }

  function render(_dt, now) {
    if (activeIdx < 0) updateTargets(now, 0.2);
    let moving = false;
    for (let i = 0; i < N; i++) {
      const pl = plates[i];
      stepS(pl.spZ); stepS(pl.spSlide); stepS(pl.spTilt);
      drawPlate(i, pl.spZ.x, pl.spSlide.x, pl.spTilt.x);
      if (Math.abs(pl.spZ.v) > 0.01 || Math.abs(pl.spSlide.v) > 0.01 || Math.abs(pl.spTilt.v) > 0.001) moving = true;
    }
    return moving || activeIdx < 0;
  }

  const B = register(stage, render);

  function setActive(idx) {
    if (activeIdx === idx) return;
    activeIdx = idx;
    for (let i = 0; i < N; i++) {
      const pl = plates[i];
      const isSel = i === activeIdx;
      pl.spTilt.t = isSel ? 5.5 : 0;
      pl.spSlide.t = isSel ? 1.0 : 0;
      pl.sol.sil.classList.toggle("hi", isSel);
      pl.dot.classList.toggle("dot", isSel);
      pl.dot.classList.toggle("off", !isSel);
    }
    if (activeIdx >= 0) {
      read.textContent = `tier 0${activeIdx + 1} · opt`;
    } else {
      read.textContent = "rest";
    }
    B.wake();
  }

  bag.add(pointer(stage, {
    move: (p) => {
      // Fixed resting planes hit test (Rule 01)
      const u = unproj(C, p[0], p[1], 20);
      if (Math.abs(u[0]) > BW / 2 + 15 || Math.abs(u[1]) > BD / 2 + 15) {
        setActive(-1);
        return;
      }
      updateTargets(performance.now(), 1.0);

      // Hit test nearest tier
      let best = -1, minDist = 26;
      for (let i = 0; i < N; i++) {
        const center = P(0, 0, plates[i].spZ.t);
        const dy = Math.abs(p[1] - center[1]);
        if (dy < minDist && Math.abs(p[0] - center[0]) < PW / 2 + 15) {
          minDist = dy;
          best = i;
        }
      }
      setActive(best >= 0 ? best : 1);
    },
    leave: () => setActive(-1),
  }));

  // Keyboard navigation (Rule 07)
  let kSel = -1;
  bag.on(stage, "keydown", (e) => {
    if (e.key === "ArrowDown" || e.key === "ArrowRight") {
      kSel = (kSel + 1) % N;
      setActive(kSel);
      updateTargets(0.9);
      e.preventDefault();
    } else if (e.key === "ArrowUp" || e.key === "ArrowLeft") {
      kSel = (kSel - 1 + N) % N;
      setActive(kSel);
      updateTargets(0.9);
      e.preventDefault();
    } else if (e.key === "Escape") {
      kSel = -1;
      setActive(-1);
      updateTargets(0.15);
      e.preventDefault();
    }
  });

  bag.on(stage, "blur", () => {
    kSel = -1;
    setActive(-1);
  });

  bag.add(() => svg.replaceChildren());

  return {
    set: (v) => { gap = v; },
    destroy: bag.dispose,
  };
}

hairline({
  name: "dropdown",
  means: "Four cascading menu plates on a post: vertical motion unrolls the tiers, and hovering tilts a plate with detent pips.",
  rules: [1, 2, 4, 7, 9, 10],
  range: [8, 14, 22],
  tour: [[200, 204], [200, 180], [200, 156], [200, 132], null],
  mount,
});
