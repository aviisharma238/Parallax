<p align="center">
  <img src="https://raw.githubusercontent.com/aviisharma238/Parallax/main/apps/site/public/logo.png" alt="Parallax Logo" width="88" height="88" style="border-radius: 20px;" />
</p>

<h1 align="center">Parallax</h1>

<p align="center">
  <strong>Interactive Components. Motion. Depth.</strong><br />
  Forty-nine isometric line figures that answer the pointer. Built for React and vanilla DOM.
</p>

<p align="center">
  <a href="https://parallaxui.vercel.app/"><strong>Explore Live Showcase →</strong></a>
</p>

<p align="center">
  <a href="https://www.npmjs.com/package/parallax-ui"><img src="https://img.shields.io/npm/v/parallax-ui?style=flat-square&color=black" alt="npm" /></a>
  <a href="https://github.com/aviisharma238/Parallax"><img src="https://img.shields.io/badge/github-aviisharma238%2FParallax-black?style=flat-square" alt="GitHub" /></a>
  <a href="./LICENSE"><img src="https://img.shields.io/badge/license-MIT-blue?style=flat-square" alt="license" /></a>
</p>

---

## Overview

**Parallax** is a library of precision isometric line figures that react physically to cursor motion. Rather than static illustrations or looped CSS keyframes, each figure acts as an interactive physical instrument powered by damped harmonic spring dynamics, radial falloff, and tactile geometry.

- **Zero dependencies** — Pure SVG geometry rendered directly to the DOM.
- **Microscopic footprint** — A single figure (`terrain`) bundles at 6.85 kB; all 49 figures together weigh 54.61 kB in vanilla and 55.10 kB in React (minified + brotlied).
- **Hardware-accelerated springs** — Continuous 60 FPS animation loop with critical damping and zero overshoot jitter.
- **Theme reactive** — Seamlessly responds to light, dark, system preferences, or shadcn/Tailwind design tokens.
- **Accessible** — Full ARIA semantics, live status regions, keyboard controls, and `prefers-reduced-motion` compliance.

---

## Installation

```sh
npm i parallax-ui
```

```sh
pnpm add parallax-ui
# or yarn add parallax-ui
# or bun add parallax-ui
```

### With shadcn / CLI

You can also install Parallax directly into your shadcn-enabled project:

```sh
npx shadcn@latest add https://parallaxui.vercel.app/r/parallax.json
```

---

## Quickstart

### React

Every figure is available as a first-class React component with typed props and ref forwarding:

```tsx
import { Terrain } from "parallax-ui/react";

export default function Hero() {
  return (
    <div style={{ width: 480, maxWidth: "100%" }}>
      <Terrain intensity={0.7} theme="auto" play={false} />
    </div>
  );
}
```

*Note: The React export is an ESM client module. You can import and render it directly in Next.js Server Components without needing to add `"use client"` to your page.*

### Vanilla JavaScript / TypeScript

In plain DOM environments, Svelte, Vue, or Angular:

```ts
import { terrain } from "parallax-ui";

const container = document.getElementById("figure");
const instance = terrain(container, {
  intensity: 0.8,
  theme: "auto",
  play: true,
});

// Update runtime options anytime
instance.update({ intensity: 0.5 });

// Tear down listeners and spring loops on unmount
instance.destroy();
```

### Direct Browser / CDN

No bundler or build step required:

```html
<div id="figure" style="width: 400px;"></div>

<script type="module">
  import { terrain } from "https://esm.sh/parallax-ui";

  terrain(document.getElementById("figure"), {
    intensity: 0.7,
  });
</script>
```

### Static CSS (Strict CSP Environments)

By default, Parallax injects its zero-specificity `:where()` stylesheet automatically via `adoptedStyleSheets` (or a `<style>` fallback). For strict `style-src` CSP environments, import the standalone static stylesheet once; runtime injection automatically detects it and skips duplicate injection:

```js
import "parallax-ui/styles.css";
import { Terrain } from "parallax-ui/react";
```

Or via CDN:

```html
<link rel="stylesheet" href="https://esm.sh/parallax-ui/styles.css" />
```

---

## Figures Catalog

Parallax ships with forty-nine figures grouped across eight package shelves:

| Figure | React Component | Interaction & Physical Metaphor | Stronger `intensity` |
| :--- | :--- | :--- | :--- |
| `terrain` | `<Terrain />` | 81 hexagonal pillars on a plinth rising in a Gaussian bell under the pointer | Wider radial lift |
| `riffle` | `<Riffle />` | Tray of 8 cards that stand and lean dynamically; supports arrow keys | Ripple spreads further |
| `exploded` | `<Exploded />` | Multi-layer app window separated in depth; X opens gap, Y selects tier | Layers space further |
| `phosphor` | `<Phosphor />` | 7×7 dot matrix with glowing decay and phosphor persistence trail | Afterglow lingers longer |
| `slow` | `<Slow />` | Crates riding an inspection conveyor; hovering slows time gracefully | Time decelerates more |
| `turntable` | `<Turntable />` | Inertial turntable that spins with flick velocity and catches detents | Spin coasts longer |
| `keyboard` | `<Keyboard />` | 60 mechanical keycaps depressing on harmonic springs with acoustic falloff | Sinks surrounding keys |
| `elevator` | `<Elevator />` | Open elevator shaft with four stopping decks; pointer height sets destination | Faster car transit |
| `phone` | `<Phone />` | Deconstructed smartphone showing glass, logic board, cell, and chassis | Layers open further |
| `laptop` | `<Laptop />` | Ultra-thin notebook on a tension hinge following cursor elevation | Lid opens wider |
| `terminal` | `<Terminal />` | Console log with historical rows lifting on Catmull-Rom cubic curves | Lift spreads further |
| `cabinet` | `<Cabinet />` | Server blade chassis with sliding trays extending toward the pointer | Trays reach further |
| `branches` | `<Branches />` | Commit tree with feature branch fork and merge topology | More ancestry rises |
| `vault` | `<Vault />` | High-security door with rotary combination dial and retractable locking pins | Dial coasts longer |
| `lockers` | `<Lockers />` | Bank of 12 storage lockers with sprung doors reacting to cursor proximity | Wider door opening |
| `padlock` | `<Padlock />` | Hardened padlock; cursor proximity pulls the shackle and swings it open | Wider shackle swing |
| `patch` | `<Patch />` | 24-port patch bay with flexible patch cords shifting to clear access | Cables lean further |
| `dish` | `<Dish />` | Satellite receiver dish on a dual-axis motorized gimbal aiming at cursor | Dish angles further |
| `router` | `<Router />` | Enterprise wireless hub with responsive beamforming antennas | Antennas tilt further |
| `loupe` | `<Loupe />` | Optical stand loupe magnifying underlying coordinate rule grid | Greater magnification |
| `sieve` | `<Sieve />` | Three particulate sieves lifting sequentially off a collection pan | Tiers separate wider |
| `rail` | `<Rail />` | Garment display rail with hanging coat hooks rocking in momentum | Brush reaches more hooks |
| `plug` | `<Plug />` | Wall outlet with grounded cable reaching upward before falling slack | Comes closer to socket |
| `query` | `<Query />` | Stylized query glyph with detached sphere rolling in orbital track | Hook turns further |
| `drawer` | `<Drawer />` | Office storage pedestal with partitioned drawers extending on ball slides | Extends further |
| `basket` | `<Basket />` | Wire storage hopper tilting on swivel bail handle | Tilts steeper |
| `plot` | `<Plot />` | 7-bar histogram with kinetic capacitive spring rebound | Higher bar jump |
| `hub` | `<Hub />` | Central node surrounded by satellite network tiles on dashed links | Satellites lift higher |
| `relay` | `<Relay />` | Tree network routing packets hop-by-hop along illuminated paths | Longer hop delay |
| `settle` | `<Settle />` | 12 disordered nodes converging into a balanced binary tree on hover | Forms from further away |
| `format` | `<Format />` | Unformatted source lines snapped square as code passes under cursor | Greater initial angle |
| `rebuild` | `<Rebuild />` | Dependency graph elevating dependent packages in topological order | Blocks lift higher |
| `stack` | `<Stack />` | Execution call stack parting upper frames to inspect inner scope | Frames part wider |
| `modal` | `<Modal />` | Viewport dialog sheet hovering over a docked backdrop | Sheet hovers higher |
| `dropdown` | `<Dropdown />` | Four cascading menu plates unrolling along a spine | Tiers open wider |
| `segmented` | `<Segmented />` | Three-position rocker shuttle snapping between detents | Livelier bounce |
| `sheet` | `<Sheet />` | Precision drawer tray sliding outward from a docked plinth | Travels further |
| `histogram` | `<Histogram />` | Twelve density bars lifting with an illuminated crest line | Wider neighbour spread |
| `terrainV2` | `<TerrainV2 />` | Seventy pillars in a five by fourteen undulating ridge wave | Wider radial lift |
| `sparkline` | `<Sparkline />` | 24-station trend wire deflected by a scrubbed read caliper | Greater wire stretch |
| `funnel` | `<Funnel />` | Four stepped trays with beads rising in staggered sequence | Longer stage stagger |
| `storm` | `<Storm />` | Steerable storm cloud raining selectively onto city roofs | Wider cloud span |
| `geneva` | `<Geneva />` | Six-slot Geneva drive indexing forward with rotor motion | Faster rotor speed |
| `pipeline` | `<Pipeline />` | Four canal locks opening gates and stepping pools down | Longer lock stagger |
| `cluster` | `<Cluster />` | Seven container pods routing traffic pulses outward on a bus | Longer hop stagger |
| `sidings` | `<Sidings />` | Trunk line and three rail sidings checking out rolling cars | Higher wagon lift |
| `deployLiftoff` | `<DeployLiftoff />` | Launch pad rocket lifting off on continuous thrust elevation | Higher altitude |
| `clearance` | `<Clearance />` | Request bursts rising beneath an enforced rate-limit bar | Higher burst lift |
| `hopper` | `<Hopper />` | Industrial intake hopper stirring baffles over a bare runway | Higher lift amplitude |

---

## API Reference

### Options

Every figure accepts the same clean option schema:

| Option | Type | Default | Description |
| :--- | :--- | :--- | :--- |
| `intensity` | `number` | `0.5` | Magnitude of the figure's response to the pointer, from `0` (subtle) to `1` (strong). Values outside are clamped. |
| `theme` | `"auto" \| "light" \| "dark"` | `"auto"` | `"auto"` automatically detects `.dark` classes, `data-theme="dark"`, or system `prefers-color-scheme`. |
| `label` | `string` | `"a description"` | Accessible screen-reader label for the SVG container. In React, `aria-label` also works. |
| `onRead` | `(text: string) => void` | `undefined` | Callback invoked whenever the figure's internal state read-out changes. |
| `play` | `boolean` | `false` | When true, autonomously cycles through a curated motion tour until user interaction resumes. |

### Theming Tokens

Parallax components are styled via 6 CSS custom properties. You can declare them globally on `:root`, on a `.dark` container, or inline on the component:

```css
:root {
  --hairline-plate: #ffffff;   /* Fill of base plates hiding background objects */
  --hairline-hi: #232327;      /* Primary highlighted strokes & active states */
  --hairline-edge: #a4a4ac;    /* Silhouette boundaries and secondary lines */
  --hairline-mid: #c3c3c9;     /* Tertiary strokes and passive framework */
  --hairline-lo: #e0e0e4;      /* Receding guides, dots, and inactive paths */
  --hairline-stroke: 0.9;      /* Global stroke width in CSS pixels */
}

.dark {
  --hairline-plate: #0a0a0a;
  --hairline-hi: #ededed;
  --hairline-edge: #737373;
  --hairline-mid: #404040;
  --hairline-lo: #262626;
  --hairline-stroke: 0.9;
}
```

---

## Autonomous Agent Skills

Parallax includes autonomous AI creation skills located in `skills/`:

- **`/hairline-create <idea>`** — Automatically constructs a new isometric line figure adhering to Parallax's 10 aesthetic rules, validates geometry, tests spring timing, and outputs a self-contained HTML/JS bundle.
- **`/hairline-adopt <file.svg>`** — Deconstructs an existing SVG asset or brand logo and translates its silhouette into a reactive isometric 3D component.

---

## Repository Structure

```
parallax/
├── apps/
│   └── site/                # Next.js documentation and interactive catalogue (parallaxui.vercel.app)
├── packages/
│   └── parallaxui/          # Core npm package (parallax-ui) containing engines, React bindings, and styles.css
├── figures/                 # Modular figure definitions by domain
│   ├── coding/              # Git branches, cluster, pipeline, deployment
│   ├── data/                # Histograms, sparklines, funnels, terrain
│   ├── interfaces/          # Modals, dropdowns, segmented controls, sheets
│   ├── machines/            # Geneva wheels, mechanical linkages
│   └── marks/               # Adapted brand marks and tributes
├── skills/                  # Autonomous agent creation skills (create & adopt)
└── registry/                # shadcn registry distribution generator
```

---

## Authors & Attribution

- **Project:** Parallax
- **Author & Maintainer:** **Ayush Sharma** ([@aviisharma238](https://github.com/aviisharma238))
- **Official Repository:** [https://github.com/aviisharma238/Parallax](https://github.com/aviisharma238/Parallax)
- **Official Website:** [https://parallaxui.vercel.app/](https://parallaxui.vercel.app/)
- **Upstream Attribution:** Built upon the original isometric research, core math, and foundation developed by Lucas Marques ([lucasmarkes.com](https://lucasmarkes.com)).

## License

Parallax is released under the **[MIT License](./LICENSE)**.
All original contributions Copyright © 2026 Ayush Sharma.
Upstream foundation Copyright © 2026 Lucas Marques.
