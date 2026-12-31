<p align="center">
  <img src="https://raw.githubusercontent.com/aviisharma238/Parallax/main/apps/site/public/logo.png" alt="Parallax Logo" width="88" height="88" style="border-radius: 20px;" />
</p>

<h1 align="center">Parallax</h1>

<p align="center">
  <strong>Interactive Components. Motion. Depth.</strong><br />
  Seventy-eight pure mathematical SVG isometric line figures that answer the pointer, built for React and vanilla DOM.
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


## Highlights


- **Zero runtime dependencies** — Pure vector `<svg>` geometry rendered via direct DOM math with damped spring and easing physics.
- **Small tree-shakeable bundles** — A single figure (`terrain`) weighs **6.85 kB** minified + brotlied; all 49 figures weigh **54.39 kB** (`parallax-ui`) and **54.94 kB** (`parallax-ui/react`).
- **SSR & RSC safe** — Prerenders a zero-CLS `5 / 4` box on the server and mounts the SVG strictly in client layout effects.
- **Zero-specificity theming** — Driven by six `--parallax-*` CSS custom properties with automatic `.dark`, `data-theme="dark"`, and `light-dark()` color-scheme support, plus an optional `parallax-ui/styles.css` static stylesheet for strict CSP setups.
- **Accessible by default** — Full ARIA semantics (`role="img"` / interactive `role="group"` with polite live region on `Riffle`), keyboard controls, and `prefers-reduced-motion` support.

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


### shadcn Registry

Install the theme-mapped React wrapper directly into your project (`components/ui/parallax.tsx`):

```sh
npx shadcn@latest add https://parallaxui.vercel.app/r/parallax.json
```

---

## Quickstart


### React / Next.js Server Components

`parallax-ui/react` ships as a `"use client"` ESM module, so you can render components directly from Server Components:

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


### Vanilla JS / TypeScript

```ts
import { terrain, type Figure, type ParallaxOptions } from "parallax-ui";

const options: ParallaxOptions = { intensity: 0.8, theme: "auto", play: true };
const figure: Figure = terrain(document.getElementById("figure")!, options);

figure.update({ intensity: 0.5 });
figure.destroy();
```


### Direct CDN

```html
<div id="figure" style="width: 400px"></div>
<script type="module">
  import { terrain } from "https://esm.sh/parallax-ui";
  terrain(document.getElementById("figure"));
</script>
```


### Static CSS (Strict CSP)

```ts
import "parallax-ui/styles.css";
import { Terrain } from "parallax-ui/react";
````

When `parallax-ui/styles.css` is loaded (`--hl-css: 1`), runtime style injection skips automatically.

---


## Figures Catalog (78 Exports across 8 Package Shelves)

| Figure | React Component | Metaphor | Stronger `intensity` |
| :--- | :--- | :--- | :--- |
| `riffle` | `<Riffle />` | Tray of 8 cards standing and leaning in sequence | Ripple spreads further |
| `terrain` | `<Terrain />` | 81 pillars rising in a radial Gaussian bell | Wider radial lift |
| `exploded` | `<Exploded />` | Multi-layer app window separating along Z | Layers space further |
| `phosphor` | `<Phosphor />` | 7x7 dot matrix with persistence decay | Afterglow lingers longer |
| `slow` | `<Slow />` | Inspection conveyor whose clock slows on hover | Time decelerates more |
| `turntable` | `<Turntable />` | Inertial platter snapping to quarter-turn detents | Spin coasts longer |
| `keyboard` | `<Keyboard />` | 60 keycaps depressing on springs | Sinks surrounding keys |
| `elevator` | `<Elevator />` | 4-floor open shaft tracking pointer elevation | Faster car transit |
| `phone` | `<Phone />` | Layered smartphone internals opening with pointer | Layers open further |
| `laptop` | `<Laptop />` | Tension-hinge notebook opening to pointer height | Lid opens wider |
| `terminal` | `<Terminal />` | Console lines lifting along smooth spline curves | Lift spreads further |
| `cabinet` | `<Cabinet />` | Server blade trays pulling out toward pointer | Trays reach further |
| `branches` | `<Branches />` | Commit graph elevating selected branch ancestry | More ancestry rises |
| `vault` | `<Vault />` | Security dial coasting and retracting locking bolts | Dial coasts longer |
| `lockers` | `<Lockers />` | 12 lockers swinging open on cursor proximity | Wider door opening |
| `padlock` | `<Padlock />` | Shackle springing and swinging open on hover | Wider shackle swing |
| `patch` | `<Patch />` | 24-port patch bay parting cords around pointer | Cables lean further |
| `dish` | `<Dish />` | Parabolic dish tracking cursor on 2-axis gimbal | Dish angles further |
| `router` | `<Router />` | Beamforming router antennas tilting toward pointer | Antennas tilt further |
| `loupe` | `<Loupe />` | Stand loupe magnifying ruled lines beneath glass | Greater magnification |
| `sieve` | `<Sieve />` | Three empty sieves separating sequentially | Tiers separate wider |
| `rail` | `<Rail />` | Seven bare hangers rocking across a rail | Brush reaches more hooks |
| `plug` | `<Plug />` | Corded plug straining toward an unlit socket | Comes closer to socket |
| `query` | `<Query />` | Query hook tracking with an orbiting loose sphere | Hook turns further |
| `drawer` | `<Drawer />` | Storage drawers gliding out to show empty dividers | Extends further |
| `basket` | `<Basket />` | Wire hopper tilting on its bail handle | Tilts steeper |
| `plot` | `<Plot />` | 7-bar empty chart bouncing tabs under the pointer | Higher bar jump |
| `hub` | `<Hub />` | Central node raising satellite tiles on dashed links | Satellites lift higher |
| `relay` | `<Relay />` | Tree network pulsing hops along active paths | Longer hop delay |
| `settle` | `<Settle />` | Disordered tiles sliding into a linked tree | Forms from further away |
| `format` | `<Format />` | Crooked code lines snapping square to indent | Greater initial tilt |
| `rebuild` | `<Rebuild />` | Dependency tree elevating downstream packages | Blocks lift higher |
| `stack` | `<Stack />` | Call stack parting upper frames around active slot | Frames part wider |
| `modal` | `<Modal />` | Modal plate hovering above a docked backdrop | Sheet hovers higher |
| `dropdown` | `<Dropdown />` | Four menu plates unfolding down a spine | Tiers open wider |
| `segmented` | `<Segmented />` | Three-position rocker shuttle snapping detents | Livelier bounce |
| `sheet` | `<Sheet />` | Drawer tray gliding out from a docked plinth | Travels further |
| `histogram` | `<Histogram />` | Twelve density bars lifting with crest trace | Wider neighbour spread |
| `terrainV2` | `<TerrainV2 />` | 70 pillars in a 5x14 ridge wave field | Wider radial lift |
| `sparkline` | `<Sparkline />` | 24-station trend wire deflected by pointer caliper | Greater wire stretch |
| `funnel` | `<Funnel />` | Four stepped trays elevating beads in stagger | Longer stage stagger |
| `storm` | `<Storm />` | Steerable storm cloud raining on city roofs | Wider cloud span |
| `geneva` | `<Geneva />` | Six-slot Geneva drive indexing rotor motion | Faster rotor speed |
| `pipeline` | `<Pipeline />` | Four canal locks stepping pools down stage | Longer lock stagger |
| `cluster` | `<Cluster />` | Seven hexagonal pods routing traffic pulses outward | Longer hop stagger |
| `sidings` | `<Sidings />` | Trunk track and three sidings routing rail cars | Higher wagon lift |
| `deployLiftoff` | `<DeployLiftoff />` | Launch pad rocket ascending with thrust height | Higher altitude |
| `clearance` | `<Clearance />` | Request bursts rising beneath a rate-limit bar | Higher burst lift |
| `hopper` | `<Hopper />` | Intake hopper stirring baffles over empty runway | Higher lift amplitude |
| `inbox` | `<Inbox />` | Stacked open desk letter trays with bare floors | Higher upper tray lift |
| `diskette` | `<Diskette />` | Exploded 3.5-inch floppy disk with sliding shutter | Wider layer separation |
| `burger` | `<Burger />` | Exploded seven-layer burger with seeded top bun | Wider layer separation |
| `cassette` | `<Cassette />` | Exploded compact audio cassette with dual reels | Wider layer separation |
| `macropad` | `<Macropad />` | Exploded single-key hardware module with screws | Wider layer separation |
| `watch` | `<Watch />` | Exploded mechanical wristwatch in six layers | Wider layer separation |
| `lens` | `<Lens />` | Exploded camera prime lens with iris aperture | Wider layer separation |
| `cartridge` | `<Cartridge />` | Exploded game cartridge with PCB edge fingers | Wider layer separation |
| `espresso` | `<Espresso />` | Exploded espresso portafilter assembly | Wider layer separation |
| `sneaker` | `<Sneaker />` | Exploded athletic sneaker in five layers | Wider layer separation |
| `accordion` | `<Accordion />` | Five pleated folio leaves in a spine trough | Longer ripple stagger |
| `toast` | `<Toast />` | Three cantilevered notification cards | Further card slide |
| `breadcrumbs` | `<Breadcrumbs />` | Five stepped path tiles elevating ancestor trail | Higher trail lift |
| `gauge` | `<Gauge />` | Machined circular dial tracking pointer angle | Wider angular sweep |
| `heatmap` | `<Heatmap />` | 6x8 tile matrix with decaying thermal imprints | Wider influence radius |
| `compass` | `<Compass />` | Gimballed compass rose tracking cursor bearing | Higher spring stiffness |
| `diff` | `<Diff />` | Twin parallel code plates lifting changed blocks | Higher diff lift |
| `cache` | `<Cache />` | Eight-slot circular buffer platter with radial ripple | Longer ripple stagger |
| `cron` | `<Cron />` | Twelve-tooth escapement wheel indexing task blocks | Faster tick rate |
| `keycard` | `<Keycard />` | Slotted badge reader seating keycard on approach | Deeper slot seat |
| `firewall` | `<Firewall />` | Three staggered gate baffles over pulse stream | Higher gate lift |
| `prism` | `<Prism />` | Optical prism splitting beam into three channels | Wider dispersion fan |
| `switchboard` | `<Switchboard />` | Six-port jack panel lifting weighted patch cords | Longer ripple stagger |
| `mailbox` | `<Mailbox />` | Empty postbox with side flag and hinged flap | Wider flap opening |
| `bookcase` | `<Bookcase />` | Three-shelf cabinet rocking bookends on bare tiers | Wider bookend rock |
| `filing` | `<Filing />` | Two-drawer upright filing cabinet on feet | Drawer opens further |
| `scheduler` | `<Scheduler />` | Clock pedestal & dropper feeding job blocks on belt | Faster clock & belt |
| `migration` | `<Migration />` | Old/new tables with sliding record & schema stamp | Higher stamp hover |
| `ingest` | `<Ingest />` | Storage chassis & top chute accepting cube blocks | Higher cube hover |

_(On `parallaxui.vercel.app`, 7 additional standalone company tributes drawn via the agent skills appear on the **Marks** shelf alongside these 78 package exports = 85 total catalogue entries.)_

---

## API & Theming

### Options (`ParallaxOptions` / `ParallaxProps`)

| Option      | Type                          | Default           | Description                                                                                                       |
| :---------- | :---------------------------- | :---------------- | :---------------------------------------------------------------------------------------------------------------- |
| `intensity` | `number`                      | `0.5`             | Pointer response amplitude from `0` to `1` (clamped).                                                             |
| `theme`     | `"auto" \| "light" \| "dark"` | `"auto"`          | Follows `.dark` / `data-theme="dark"` / `color-scheme`, or forces light/dark.                                     |
| `label`     | `string`                      | Figure default    | Accessible `aria-label` on the host container.                                                                    |
| `onRead`    | `(text: string) => void`      | `undefined`       | Fired at mount and whenever the figure's read-out string changes.                                                 |
| `play`      | `boolean`                     | `false`           | Runs an autonomous tour loop when `true` until pointer/focus arrives (`prefers-reduced-motion` stays at rest).    |

### CSS Custom Properties & DOM Attributes

Each figure renders `[data-parallax="<id>"]` (with optional `data-parallax-theme="light" | "dark"` and `[data-parallax-live]` on `Riffle`) and reads:

```css
:root {
  --parallax-plate: #ffffff;
  --parallax-hi: #232327;
  --parallax-edge: #a4a4ac;
  --parallax-mid: #c3c3c9;
  --parallax-lo: #e0e0e4;
  --parallax-stroke: 0.9;
}
```

---

## Agent Skills (`skills/`)


- **`skills/parallax-create`** (`/parallax-create <idea>`) — Generates a self-contained HTML figure using the `PX` kernel (`kernel.js` + `bench.html`), validated statically with `validate.mjs` and visually with `look.mjs`.
- **`skills/parallax-adopt`** (`/parallax-adopt <file.svg>`) — Reads an existing SVG asset via `read.mjs` / `source.md` and rebuilds it as a reactive isometric figure via `/parallax-create`.

---

## Repository Structure

```text
.
├── apps/
│   └── site/                 # Next.js 16 documentation, showcase, llms.txt & sitemap (@parallax/site)
├── packages/
│   └── parallaxui/           # Published npm package (parallax-ui): core engines, React wrapper, CSS & tests
├── figures/                  # 23 standalone skill-authored figure scripts & mark tributes (PX kernel + parallax())
├── fixtures/                 # End-to-end tarball consumer verification apps (next-app, vite-vanilla, vite-react)
├── skills/                   # parallax-create & parallax-adopt agent skills, kernel generator target, bench & validator
├── registry/                 # shadcn registry generator & AJV schema validator (apps/site/public/r/parallax.json)
└── scripts/                  # Release gate (release.mjs), consumer runner (consumers.mjs), kernel builder (kernel.mjs) & OG capture
````

## Development Commands

```sh
pnpm kernel --check           # Verify skills/parallax-create/kernel.js matches packages/parallaxui/src/core
pnpm build                    # Build parallax-ui and @parallax/site
pnpm typecheck                # TypeScript + dts checks across workspaces
pnpm test                     # Run 553 Vitest unit & component tests (442 parallax-ui + 111 @parallax/site)
pnpm --filter parallax-ui lint:package
pnpm --filter parallax-ui size
pnpm --filter parallax-ui test:browser -- --workers=2
pnpm --filter @parallax/site test:browser -- --workers=2
node scripts/consumers.mjs    # Pack tarball & verify next-app, vite-vanilla, vite-react
```

---

## Author & License

- **Author & Maintainer:** **Ayush Sharma** ([@aviisharma238](https://github.com/aviisharma238))
- **Repository:** [https://github.com/aviisharma238/Parallax](https://github.com/aviisharma238/Parallax)
- **Website:** [https://parallaxui.vercel.app/](https://parallaxui.vercel.app/)
- **License:** [MIT](./LICENSE)
