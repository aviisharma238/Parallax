import * as figures from "parallax-ui";
import type { Figure } from "parallax-ui";

/** No framework: forty-nine elements, forty-nine figures. */
const el = (id: string) => document.getElementById(id)!;
const read = el("read");

const cards: Figure = figures.riffle(el("riffle"), {
  intensity: 1,
  onRead: (text) => { read.textContent = text; },
});
figures.terrain(el("terrain"), { intensity: 0.75 });
figures.phosphor(el("phosphor"), { theme: "dark" });

for (const [id, mount] of Object.entries(figures)) {
  if (id === "riffle" || id === "terrain" || id === "phosphor") continue;
  if (typeof mount === "function") mount(el(id));
}

cards.update({ intensity: 0.8 });
