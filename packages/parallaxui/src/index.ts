import { create, type Figure, type ParallaxOptions } from "./mount";
import { mount as accordionEngine, TOUR as accordionTour } from "./figures/accordion";
import { mount as basketEngine } from "./figures/basket";
import { mount as bookcaseEngine, TOUR as bookcaseTour } from "./figures/bookcase";
import { mount as branchesEngine } from "./figures/branches";
import { mount as breadcrumbsEngine, TOUR as breadcrumbsTour } from "./figures/breadcrumbs";
import { mount as burgerEngine, TOUR as burgerTour } from "./figures/burger";
import { mount as cabinetEngine } from "./figures/cabinet";
import { mount as cacheEngine, TOUR as cacheTour } from "./figures/cache";
import { mount as cartridgeEngine, TOUR as cartridgeTour } from "./figures/cartridge";
import { mount as cassetteEngine, TOUR as cassetteTour } from "./figures/cassette";
import { mount as clearanceEngine, TOUR as clearanceTour } from "./figures/clearance";
import { mount as clusterEngine, TOUR as clusterTour } from "./figures/cluster";
import { mount as compassEngine, TOUR as compassTour } from "./figures/compass";
import { mount as cronEngine, TOUR as cronTour } from "./figures/cron";
import { mount as deployLiftoffEngine, TOUR as deployLiftoffTour } from "./figures/deploy-liftoff";
import { mount as diffEngine, TOUR as diffTour } from "./figures/diff";
import { mount as disketteEngine, TOUR as disketteTour } from "./figures/diskette";
import { mount as dishEngine } from "./figures/dish";
import { mount as drawerEngine } from "./figures/drawer";
import { mount as dropdownEngine, TOUR as dropdownTour } from "./figures/dropdown";
import { mount as elevatorEngine } from "./figures/elevator";
import { mount as espressoEngine, TOUR as espressoTour } from "./figures/espresso";
import { mount as explodedEngine } from "./figures/exploded";
import { mount as filingEngine, TOUR as filingTour } from "./figures/filing";
import { mount as firewallEngine, TOUR as firewallTour } from "./figures/firewall";
import { mount as formatEngine } from "./figures/format";
import { mount as funnelEngine, TOUR as funnelTour } from "./figures/funnel";
import { mount as gaugeEngine, TOUR as gaugeTour } from "./figures/gauge";
import { mount as genevaEngine, TOUR as genevaTour } from "./figures/geneva";
import { mount as heatmapEngine, TOUR as heatmapTour } from "./figures/heatmap";
import { mount as histogramEngine, TOUR as histogramTour } from "./figures/histogram";
import { mount as hopperEngine, TOUR as hopperTour } from "./figures/hopper";
import { mount as hubEngine } from "./figures/hub";
import { mount as inboxEngine, TOUR as inboxTour } from "./figures/inbox";
import { mount as ingestEngine, TOUR as ingestTour } from "./figures/ingest";
import { mount as keycardEngine, TOUR as keycardTour } from "./figures/keycard";
import { mount as keyboardEngine } from "./figures/keyboard";
import { mount as laptopEngine } from "./figures/laptop";
import { mount as lensEngine, TOUR as lensTour } from "./figures/lens";
import { mount as lockersEngine } from "./figures/lockers";
import { mount as loupeEngine } from "./figures/loupe";
import { mount as macropadEngine, TOUR as macropadTour } from "./figures/macropad";
import { mount as mailboxEngine, TOUR as mailboxTour } from "./figures/mailbox";
import { mount as migrationEngine, TOUR as migrationTour } from "./figures/migration";
import { mount as modalEngine, TOUR as modalTour } from "./figures/modal";
import { mount as padlockEngine } from "./figures/padlock";
import { mount as patchEngine } from "./figures/patch";
import { mount as phoneEngine } from "./figures/phone";
import { mount as phosphorEngine } from "./figures/phosphor";
import { mount as pipelineEngine, TOUR as pipelineTour } from "./figures/pipeline";
import { mount as plotEngine } from "./figures/plot";
import { mount as plugEngine } from "./figures/plug";
import { mount as prismEngine, TOUR as prismTour } from "./figures/prism";
import { mount as queryEngine } from "./figures/query";
import { mount as railEngine } from "./figures/rail";
import { mount as rebuildEngine } from "./figures/rebuild";
import { mount as relayEngine } from "./figures/relay";
import { mount as riffleEngine } from "./figures/riffle";
import { mount as routerEngine } from "./figures/router";
import { mount as schedulerEngine, TOUR as schedulerTour } from "./figures/scheduler";
import { mount as segmentedEngine, TOUR as segmentedTour } from "./figures/segmented";
import { mount as settleEngine } from "./figures/settle";
import { mount as sheetEngine, TOUR as sheetTour } from "./figures/sheet";
import { mount as sidingsEngine, TOUR as sidingsTour } from "./figures/sidings";
import { mount as sieveEngine } from "./figures/sieve";
import { mount as slowEngine } from "./figures/slow";
import { mount as sneakerEngine, TOUR as sneakerTour } from "./figures/sneaker";
import { mount as sparklineEngine, TOUR as sparklineTour } from "./figures/sparkline";
import { mount as stackEngine } from "./figures/stack";
import { mount as stormEngine, TOUR as stormTour } from "./figures/storm";
import { mount as switchboardEngine, TOUR as switchboardTour } from "./figures/switchboard";
import { mount as terminalEngine } from "./figures/terminal";
import { mount as terrainEngine } from "./figures/terrain";
import { mount as terrainV2Engine, TOUR as terrainV2Tour } from "./figures/terrain-v2";
import { mount as toastEngine, TOUR as toastTour } from "./figures/toast";
import { mount as turntableEngine } from "./figures/turntable";
import { mount as vaultEngine } from "./figures/vault";
import { mount as watchEngine, TOUR as watchTour } from "./figures/watch";

/**
 * parallax-ui — forty-nine isometric line figures that answer the pointer.
 * Interactive Components. Motion. Depth.
 *
 * One function per figure. Each takes an element and the same options, draws
 * into the element, and returns `{ update, destroy }`. Each function names
 * its engine itself, so a bundle that imports one figure carries one.
 */

export type { Figure, ParallaxOptions } from "./mount";

/** A tray of eight cards. The card under the pointer stands up; the arrow keys walk the cards. `intensity` spreads the ripple further from the pulled card. */
export function riffle(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "riffle",
    label: "A tray of eight cards. Hover or use the arrow keys to pull a card.",
    rest: "rest",
    engine: riffleEngine,
    focusable: true,
  }, el, options);
}

/** Eighty-one pillars on a plinth that rise around the pointer. `intensity` widens the area that rises. */
export function terrain(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "terrain",
    label: "Eighty-one pillars on a plinth that rise around the pointer and rest as a dune with two rises.",
    rest: "rest",
    engine: terrainEngine,
  }, el, options);
}

/** An app window in four layers. Moving across opens the gap; moving down picks a layer. `intensity` opens the layers further. */
export function exploded(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "exploded",
    label: "An app window taken apart into four layers. Moving across opens the gap; moving down picks a layer.",
    rest: "",
    engine: explodedEngine,
  }, el, options);
}

/** A seven by seven dot matrix that plays a loop, and fades like phosphor where the pointer paints it. `intensity` makes the trail linger longer. */
export function phosphor(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "phosphor",
    label: "A seven by seven dot matrix on a floating tile that plays a loop, and fades like phosphor where you paint it.",
    rest: "loop",
    engine: phosphorEngine,
  }, el, options);
}

/** Crates riding a belt through a gate. Hovering slows the clock without stopping it. `intensity` slows it more. */
export function slow(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "slow",
    label: "Crates riding a belt through a gate. Hovering slows the clock without stopping it.",
    rest: "rate 1.00×",
    engine: slowEngine,
  }, el, options);
}

/** Blocks on a turntable. A flick across it spins it; it settles on the nearest quarter turn. `intensity` makes the spin coast longer. */
export function turntable(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "turntable",
    label: "Blocks on a turntable. Flick across it to spin it; it settles on the nearest quarter turn.",
    rest: "az 045° · el 30°",
    engine: turntableEngine,
  }, el, options);
}

/** A sixty-key board. The key under the pointer sinks, and its neighbours follow it down, less the further away. `intensity` widens how far the press reaches. */
export function keyboard(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "keyboard",
    label: "A sixty-key board. The key under the pointer sinks, and its neighbours follow it down, less the further away.",
    rest: "rest",
    engine: keyboardEngine,
  }, el, options);
}

/** Four floors beside an open shaft. The pointer's height picks a floor, and the car travels there through the ones between. `intensity` makes the car travel faster. */
export function elevator(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "elevator",
    label: "Four floors beside an open shaft. The pointer's height picks a floor, and the car travels there through the ones between.",
    rest: "rest",
    engine: elevatorEngine,
  }, el, options);
}

/** A phone in layers: glass, board, battery, shell. Moving across opens the gap; moving down picks a layer. `intensity` opens the layers further. */
export function phone(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "phone",
    label: "A phone in layers: glass, board, battery, shell. Moving across opens the gap; moving down picks a layer.",
    rest: "rest",
    engine: phoneEngine,
  }, el, options);
}

/** A thin laptop: the pointer's height sets how far the lid stands open, and the lid follows it on a spring. `intensity` lets the lid open wider. */
export function laptop(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "laptop",
    label: "A thin laptop: the pointer's height sets how far the lid stands open, and the lid follows it on a spring.",
    rest: "rest",
    engine: laptopEngine,
  }, el, options);
}

/** A terminal window: the pointer's height scrolls back through its history, and the line under it lifts off the screen. `intensity` spreads the lift over more lines. */
export function terminal(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "terminal",
    label: "A terminal window: the pointer's height scrolls back through its history, and the line under it lifts off the screen.",
    rest: "rest",
    engine: terminalEngine,
  }, el, options);
}

/** A rack of twelve blades: the pointer's height pulls the nearest ones out on their rails, the farther the less. `intensity` pulls out more blades. */
export function cabinet(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "cabinet",
    label: "A rack of twelve blades: the pointer's height pulls the nearest ones out on their rails, the farther the less.",
    rest: "rest",
    engine: cabinetEngine,
  }, el, options);
}

/** A commit graph on a board: the commit under the pointer rises, and its history rises after it, the farther back the less. `intensity` raises more of the history. */
export function branches(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "branches",
    label: "A commit graph on a board: the commit under the pointer rises, and its history rises after it, the farther back the less.",
    rest: "rest",
    engine: branchesEngine,
  }, el, options);
}

/** A vault door: circling the pointer turns its dial, which coasts and catches every ten; on forty its three bolts draw back. `intensity` lets the dial coast longer. */
export function vault(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "vault",
    label: "A vault door: circling the pointer turns its dial, which coasts and catches every ten; on forty its three bolts draw back.",
    rest: "rest",
    engine: vaultEngine,
  }, el, options);
}

/** A bank of twelve lockers, one ajar at rest: the locker under the pointer opens, and the one open before it swings shut. `intensity` opens the door wider. */
export function lockers(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "lockers",
    label: "A bank of twelve lockers, one ajar at rest: the locker under the pointer opens, and the one open before it swings shut.",
    rest: "rest",
    engine: lockersEngine,
  }, el, options);
}

/** A stand loupe over a blank ruled sheet: the pointer drags it across, and the rules pass enlarged under the glass with nothing between them. `intensity` magnifies more. */
export function loupe(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "loupe",
    label: "A stand loupe over a blank ruled sheet: the pointer drags it across, and the rules pass enlarged under the glass with nothing between them.",
    rest: "rest",
    engine: loupeEngine,
  }, el, options);
}

/** A padlock: as the pointer nears, the shackle springs up out of the body and swings open about its long leg. `intensity` swings the shackle further. */
export function padlock(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "padlock",
    label: "A padlock: as the pointer nears, the shackle springs up out of the body and swings open about its long leg.",
    rest: "rest",
    engine: padlockEngine,
  }, el, options);
}

/** A patch panel of twenty-four ports: the cable under the pointer lifts, and its neighbours lean away, less the further away. `intensity` spreads the lean over more ports. */
export function patch(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "patch",
    label: "A patch panel of twenty-four ports: the cable under the pointer lifts, and its neighbours lean away, less the further away.",
    rest: "rest",
    engine: patchEngine,
  }, el, options);
}

/** A parabolic dish on a two-axis gimbal: the pointer aims it, and it follows on a spring. `intensity` swings the dish further. */
export function dish(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "dish",
    label: "A parabolic dish on a two-axis gimbal: the pointer aims it, and it follows on a spring.",
    rest: "rest",
    engine: dishEngine,
  }, el, options);
}

/** A wifi router whose antennas lean toward the pointer, the nearest the most and the others less the further away. `intensity` spreads the lean over more antennas. */
export function router(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "router",
    label: "A wifi router whose antennas lean toward the pointer, the nearest the most and the others less the further away.",
    rest: "rest",
    engine: routerEngine,
  }, el, options);
}

/** Three test sieves stacked over a pan: the pointer's height picks one, it rises clear of the stack, and every mesh is bare. `intensity` opens the gap further. */
export function sieve(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "sieve",
    label: "Three test sieves stacked over a pan: the pointer's height picks one, it rises clear of the stack, and every mesh is bare.",
    rest: "rest",
    engine: sieveEngine,
  }, el, options);
}

/** A garment rail with seven bare hangers: the pointer brushes them, and each rocks away from it, the nearest most, and settles. `intensity` reaches more hangers. */
export function rail(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "rail",
    label: "A garment rail with seven bare hangers: the pointer brushes them, and each rocks away from it, the nearest most, and settles.",
    rest: "rest",
    engine: railEngine,
  }, el, options);
}

/** A wall socket and a plug lying on the floor at the end of its cord: the pointer draws the plug up toward the socket, and it stops short. `intensity` brings it nearer. */
export function plug(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "plug",
    label: "A wall socket and a plug lying on the floor at the end of its cord: the pointer draws the plug up toward the socket, and it stops short of it.",
    rest: "rest",
    engine: plugEngine,
  }, el, options);
}

/** A question mark built as a solid on a plinth, its dot a loose ball: the hook turns about its stem toward the pointer, and the ball rolls after it. `intensity` turns the hook further. */
export function query(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "query",
    label: "A question mark built as a solid on a plinth, its dot a loose ball: the hook turns about its stem toward the pointer, and the ball rolls after it.",
    rest: "rest",
    engine: queryEngine,
  }, el, options);
}

/** A filing cabinet of three drawers: the pointer's height picks one, it slides out, and inside are two dividers and nothing between them. `intensity` pulls the drawer further out. */
export function drawer(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "drawer",
    label: "A filing cabinet of three drawers: the pointer's height picks one, it slides out, and inside are two dividers and nothing between them.",
    rest: "rest",
    engine: drawerEngine,
  }, el, options);
}

/** An empty wire shopping basket under a bail handle: the pointer tilts it toward itself on a spring, so the bare floor shows, and the handle swings after it, late. `intensity` tilts it further. */
export function basket(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "basket",
    label: "An empty wire shopping basket under a bail handle: the pointer tilts it toward itself on a spring, so the bare floor shows, and the handle swings after it, late.",
    rest: "rest",
    engine: basketEngine,
  }, el, options);
}

/** A bar chart with no data: seven flat tabs on its base, before a plate of grid lines. The pointer brushes them, and each lifts a little, the nearest most, and drops back to zero. `intensity` lifts them higher. */
export function plot(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "plot",
    label: "A bar chart with no data: seven flat tabs on its base, before a plate of grid lines. The pointer brushes them, and each lifts a little, the nearest most, and drops back to zero.",
    rest: "rest",
    engine: plotEngine,
  }, el, options);
}

/** A hub and eight tiles on a grid: the tile under the pointer rises and its link turns solid, and its neighbours rise less. `intensity` raises the tiles higher. */
export function hub(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "hub",
    label: "A hub and eight tiles on a grid: the tile under the pointer rises and its link turns solid; its neighbours rise less.",
    rest: "rest",
    engine: hubEngine,
    tour: [[205, 112], [260, 144], [328, 179], [263, 207], [201, 243], [131, 209], [76, 177], [136, 141], null],
  }, el, options);
}

/** A hub and four branches of tiles: the path to the leaf under the pointer lights hop by hop, each tile rising in turn. `intensity` makes each hop wait longer. */
export function relay(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "relay",
    label: "A hub and four branches of tiles: the path to the leaf under the pointer lights hop by hop, each tile rising in turn.",
    rest: "rest",
    engine: relayEngine,
    tour: [[45, 145], [140, 253], [271, 258], [355, 216], [344, 151], null],
  }, el, options);
}

/** Twelve tiles lie crooked round a hub; as the pointer nears it they slide into a tree and the links draw in. `intensity` starts the tree from further away. */
export function settle(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "settle",
    label: "Twelve tiles lie crooked round a hub; as the pointer nears it they slide into a tree and the links draw in.",
    rest: "rest",
    engine: settleEngine,
    tour: [[360, 40], [320, 120], [203, 155], null],
  }, el, options);
}

/** A file of ten crooked lines: the pointer runs the formatter down it, and every line above snaps square to its indent. `intensity` starts the lines more crooked. */
export function format(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "format",
    label: "A file of ten crooked lines: the pointer runs the formatter down it, and every line above snaps square to its indent.",
    rest: "rest",
    engine: formatEngine,
    tour: [[290, 162], [199, 168], [135, 200], null],
  }, el, options);
}

/** A tree of package tiles: the one touched rises, and every package that depends on it rises after it along the links. `intensity` raises them higher. */
export function rebuild(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "rebuild",
    label: "A tree of package tiles: the one touched rises, and every package that depends on it rises after it along the links.",
    rest: "rest",
    engine: rebuildEngine,
    tour: [[47, 236], [276, 172], [181, 106], null],
  }, el, options);
}

/** A call stack of five frames: the pointer's height picks one, and the frames above lift away to open it. `intensity` lifts them further. */
export function stack(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "stack",
    label: "A call stack of five frames: the pointer's height picks one, and the frames above lift away to open it.",
    rest: "rest",
    engine: stackEngine,
    tour: [[200, 250], [200, 216], [200, 199], null],
  }, el, options);
}

/** A viewport sheet hovering over a docked backdrop: the pointer tilts the sheet and hovers its controls, or bounces it on the backdrop. `intensity` raises the elevation. */
export function modal(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "modal",
    label: "A viewport sheet hovering over a docked backdrop: the pointer tilts the sheet and hovers its controls, or bounces it on the backdrop.",
    rest: "rest",
    engine: modalEngine,
    tour: modalTour,
  }, el, options);
}

/** Four cascading menu plates on a post: vertical motion unrolls the tiers, and hovering tilts a plate with detent pips. `intensity` widens the gap. */
export function dropdown(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "dropdown",
    label: "Four cascading menu plates on a post: vertical motion unrolls the tiers, and hovering tilts a plate with detent pips.",
    rest: "rest",
    engine: dropdownEngine,
    tour: dropdownTour,
  }, el, options);
}

/** A three-position rocker rail in a machined chassis: scrubbing snaps between detents with acoustic chassis vibration. `intensity` amplifies the bounce. */
export function segmented(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "segmented",
    label: "A three-position rocker rail in a machined chassis: scrubbing snaps between detents with acoustic chassis vibration.",
    rest: "rest",
    engine: segmentedEngine,
    tour: segmentedTour,
  }, el, options);
}

/** A precision drawer tray sliding out from under a docked plinth: pointer drag extends the sheet on ball-bearing slides. `intensity` increases travel. */
export function sheet(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "sheet",
    label: "A precision drawer tray sliding out from under a docked plinth: pointer drag extends the sheet on ball-bearing slides.",
    rest: "rest",
    engine: sheetEngine,
    tour: sheetTour,
  }, el, options);
}

/** Twelve density bars in a terraced tray: the pointer scrubs the bins, lifting the chosen bar with its illuminated crest line. `intensity` widens the spread. */
export function histogram(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "histogram",
    label: "Twelve density bars in a terraced tray: the pointer scrubs the bins, lifting the chosen bar with its illuminated crest line.",
    rest: "rest",
    engine: histogramEngine,
    tour: histogramTour,
  }, el, options);
}

/** Seventy pillars in a five by fourteen ribbon: they rise around the pointer and settle back into an undulating ridge wave. `intensity` widens the radius. */
export function terrainV2(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "terrainV2",
    label: "Seventy pillars in a five by fourteen ribbon: they rise around the pointer and settle back into an undulating ridge wave.",
    rest: "rest",
    engine: terrainV2Engine,
    tour: terrainV2Tour,
  }, el, options);
}

/** A 24-station trend wire between tension posts: horizontal scrubbing moves a read caliper that deflects the wire with dynamic drop pips. `intensity` increases stretch. */
export function sparkline(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "sparkline",
    label: "A 24-station trend wire between tension posts: horizontal scrubbing moves a read caliper that deflects the wire with dynamic drop pips.",
    rest: "rest",
    engine: sparklineEngine,
    tour: sparklineTour,
  }, el, options);
}

/** Four trays step down, each narrower with fewer beads: the stage under the pointer lifts, its neighbours rising less in turn. `intensity` lengthens the stagger. */
export function funnel(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "funnel",
    label: "Four trays step down, each narrower with fewer beads: the stage under the pointer lifts, its neighbours rising less in turn.",
    rest: "rest",
    engine: funnelEngine,
    tour: funnelTour,
  }, el, options);
}

/** A cloud you steer over a district rains on the roofs under it; only the rain from its middle reaches them. `intensity` increases tilt. */
export function storm(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "storm",
    label: "A cloud you steer over a district rains on the roofs under it; only the rain from its middle reaches them.",
    rest: "rest",
    engine: stormEngine,
    tour: stormTour,
  }, el, options);
}

/** A Geneva drive indexer: the pointer spins the rotor, advancing the star wheel one slotted notch with tactile detents. `intensity` increases speed. */
export function geneva(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "geneva",
    label: "A Geneva drive indexer: the pointer spins the rotor, advancing the star wheel one slotted notch with tactile detents.",
    rest: "rest",
    engine: genevaEngine,
    tour: genevaTour,
  }, el, options);
}

/** Four canal locks stepping down: the one under the pointer opens its gate, and its pool steps down to the next. `intensity` lengthens the stagger. */
export function pipeline(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "pipeline",
    label: "Four canal locks stepping down: the one under the pointer opens its gate, and its pool steps down to the next.",
    rest: "rest",
    engine: pipelineEngine,
    tour: pipelineTour,
  }, el, options);
}

/** Seven container pods in a hexagonal rack: the pointer targets a node, routing network traffic outward along bus tracks. `intensity` lengthens the stagger. */
export function cluster(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "cluster",
    label: "Seven container pods in a hexagonal rack: the pointer targets a node, routing network traffic outward along bus tracks.",
    rest: "rest",
    engine: clusterEngine,
    tour: clusterTour,
  }, el, options);
}

/** A trunk line and three sidings: the track under the pointer is checked out, its wagons rising in turn to a bright head. `intensity` raises the excursion. */
export function sidings(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "sidings",
    label: "A trunk line and three sidings: the track under the pointer is checked out, its wagons rising in turn to a bright head.",
    rest: "rest",
    engine: sidingsEngine,
    tour: sidingsTour,
  }, el, options);
}

/** A rocket on its pad: the pointer's height is the thrust, and raised high enough it lifts off on a flame and settles back. `intensity` raises the altitude. */
export function deployLiftoff(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "deployLiftoff",
    label: "A rocket on its pad: the pointer's height is the thrust, and raised high enough it lifts off on a flame and settles back.",
    rest: "rest",
    engine: deployLiftoffEngine,
    tour: deployLiftoffTour,
  }, el, options);
}

/** Each second is a column of requests: a burst lifts the ones near the pointer, and none of them gets past the bar. `intensity` raises the lift. */
export function clearance(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "clearance",
    label: "Each second is a column of requests: a burst lifts the ones near the pointer, and none of them gets past the bar.",
    rest: "rest",
    engine: clearanceEngine,
    tour: clearanceTour,
  }, el, options);
}

/** An industrial intake hopper over a bare conveyor runway: the pointer lifts the hopper and stirs the intake baffles, but the runway stays empty. `intensity` increases amplitude. */
export function hopper(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "hopper",
    label: "An industrial intake hopper over a bare conveyor runway: the pointer lifts the hopper and stirs the intake baffles, but the runway stays empty.",
    rest: "rest",
    engine: hopperEngine,
    tour: hopperTour,
  }, el, options);
}

/** Two stacked open desk letter trays with bare floors: the pointer lifts and tilts the upper tray to inspect either bare floor. `intensity` raises the lift. */
export function inbox(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "inbox",
    label: "Two stacked open desk letter trays with bare floors: the pointer lifts and tilts the upper tray to inspect either bare floor.",
    rest: "rest",
    engine: inboxEngine,
    tour: inboxTour,
  }, el, options);
}

/** An exploded 3.5-inch floppy disk in five layers with a sliding shutter and write-protect tab. Moving across scrubs the gap; moving down picks a layer. `intensity` opens the layers further. */
export function diskette(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "diskette",
    label: "An exploded 3.5-inch floppy disk in five layers: bottom shell, lower liner, magnetic disk, upper liner, and top shell. Moving across scrubs the gap; moving down picks a layer.",
    rest: "rest",
    engine: disketteEngine,
    tour: disketteTour,
  }, el, options);
}

/** An exploded seven-layer burger: bottom bun, patty, cheese, onion and pickles, lettuce, tomato, and seeded top bun. Moving across scrubs the gap; moving down picks a layer. `intensity` opens the layers further. */
export function burger(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "burger",
    label: "An exploded seven-layer burger: bottom bun, patty, cheese, onion and pickles, lettuce, tomato, and top bun. Moving across scrubs the gap; moving down picks a layer.",
    rest: "rest",
    engine: burgerEngine,
    tour: burgerTour,
  }, el, options);
}

/** An exploded compact audio cassette in five layers: bottom shell, lower liner, tape reels, upper liner, and top shell. Moving across scrubs the gap; moving down picks a layer. `intensity` opens the layers further. */
export function cassette(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "cassette",
    label: "An exploded compact audio cassette in five layers: bottom shell, lower liner, tape reels, upper liner, and top shell. Moving across scrubs the gap; moving down picks a layer.",
    rest: "rest",
    engine: cassetteEngine,
    tour: cassetteTour,
  }, el, options);
}

/** An exploded single-key hardware module in five layers: enclosure, battery, switch plate, controller board, and top plate with cap screws. Moving across scrubs the gap; moving down picks a layer. `intensity` opens the layers further. */
export function macropad(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "macropad",
    label: "An exploded single-key hardware module in five layers: enclosure, battery, switch plate, controller board, and top plate. Moving across scrubs the gap; moving down picks a layer.",
    rest: "rest",
    engine: macropadEngine,
    tour: macropadTour,
  }, el, options);
}

/** An exploded mechanical wristwatch in six layers. Moving across scrubs the gap; moving down picks a layer. `intensity` opens the layers further. */
export function watch(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "watch",
    label: "An exploded mechanical wristwatch in six layers: caseback, rotor, movement, dial, hands, and bezel.",
    rest: "rest",
    engine: watchEngine,
    tour: watchTour,
  }, el, options);
}

/** An exploded prime camera lens in five layers with a six-blade iris aperture. Moving across scrubs the gap; moving down picks a layer. `intensity` opens the layers further. */
export function lens(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "lens",
    label: "An exploded prime camera lens in five layers: mount, rear element, aperture, focus barrel, and front hood.",
    rest: "rest",
    engine: lensEngine,
    tour: lensTour,
  }, el, options);
}

/** An exploded game cartridge in five layers with PCB edge fingers and grip ridges. Moving across scrubs the gap; moving down picks a layer. `intensity` opens the layers further. */
export function cartridge(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "cartridge",
    label: "An exploded game cartridge in five layers: back shell, board, retainer, front shell, and grip bar.",
    rest: "rest",
    engine: cartridgeEngine,
    tour: cartridgeTour,
  }, el, options);
}

/** An exploded espresso portafilter assembly in five layers. Moving across scrubs the gap; moving down picks a layer. `intensity` opens the layers further. */
export function espresso(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "espresso",
    label: "An exploded espresso portafilter assembly in five layers: spout, portafilter, basket, puck, and group screen.",
    rest: "rest",
    engine: espressoEngine,
    tour: espressoTour,
  }, el, options);
}

/** An exploded athletic sneaker in five sculpted layers. Moving across scrubs the gap; moving down picks a layer. `intensity` opens the layers further. */
export function sneaker(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "sneaker",
    label: "An exploded athletic sneaker in five layers: outsole, midsole, insole, upper, and tongue.",
    rest: "rest",
    engine: sneakerEngine,
    tour: sneakerTour,
  }, el, options);
}

/** Five pleated folio leaves in a spine trough: hovering opens a leaf while neighbours fold outward in staggered ripples. `intensity` widens the stagger. */
export function accordion(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "accordion",
    label: "Five pleated folio leaves in a spine trough: hovering opens a leaf while neighbours fold outward.",
    rest: "rest",
    engine: accordionEngine,
    tour: accordionTour,
  }, el, options);
}

/** Three notification plates cantilevered off a corner post: hovering slides a toast forward on its rail. `intensity` increases travel. */
export function toast(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "toast",
    label: "Three notification plates cantilevered off a corner post: hovering slides a card forward.",
    rest: "rest",
    engine: toastEngine,
    tour: toastTour,
  }, el, options);
}

/** Five stepped path tiles linked by dashed guides: hovering any step elevates its ancestor trail. `intensity` raises the elevation. */
export function breadcrumbs(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "breadcrumbs",
    label: "Five stepped path tiles: hovering any tile elevates it and its ancestor trail.",
    rest: "rest",
    engine: breadcrumbsEngine,
    tour: breadcrumbsTour,
  }, el, options);
}

/** A circular desk dial with twelve tick pips and a spring-damped needle tracking pointer angle. `intensity` widens the sweep range. */
export function gauge(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "gauge",
    label: "A circular desk dial with twelve tick pips and a spring-damped needle tracking the pointer.",
    rest: "rest",
    engine: gaugeEngine,
    tour: gaugeTour,
  }, el, options);
}

/** A six-by-eight tile matrix where cells depress on hover and leave decaying thermal imprints. `intensity` widens the radius. */
export function heatmap(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "heatmap",
    label: "A six-by-eight tile matrix where cells respond to proximity with decaying imprints.",
    rest: "rest",
    engine: heatmapEngine,
    tour: heatmapTour,
  }, el, options);
}

/** A gimballed compass rose with cardinal pips and a two-half pointer needle tracking the cursor bearing. `intensity` increases spring stiffness. */
export function compass(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "compass",
    label: "A gimballed compass rose inside a chamfered bezel whose needle tracks the cursor bearing.",
    rest: "rest",
    engine: compassEngine,
    tour: compassTour,
  }, el, options);
}

/** Twin parallel code plates comparing six line blocks: hovering lifts modified lines along z. `intensity` raises the lift. */
export function diff(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "diff",
    label: "Twin parallel code plates comparing six line blocks: hovering lifts changed lines.",
    rest: "rest",
    engine: diffEngine,
    tour: diffTour,
  }, el, options);
}

/** Eight slot blocks around a circular platter linked to a central hub: hovering promotes a slot with radial ripples. `intensity` widens the stagger. */
export function cache(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "cache",
    label: "Eight slot blocks around a circular platter: hovering promotes a slot with radial ripples.",
    rest: "rest",
    engine: cacheEngine,
    tour: cacheTour,
  }, el, options);
}

/** A twelve-tooth escapement wheel and rocking pawl indexing four task blocks. Hovering holds and inspects a tooth. `intensity` sets the tick rate. */
export function cron(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "cron",
    label: "A twelve-tooth escapement wheel and pawl indexing four task blocks.",
    rest: "rest",
    engine: cronEngine,
    tour: cronTour,
  }, el, options);
}

/** A slotted desktop badge reader with three LEDs and a hovering keycard that slides into the slot on approach. `intensity` sets seat depth. */
export function keycard(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "keycard",
    label: "A slotted badge reader and hovering keycard that seats into the slot on approach.",
    rest: "rest",
    engine: keycardEngine,
    tour: keycardTour,
  }, el, options);
}

/** Three staggered gate baffles over a pulse channel: hovering a gate lifts it open to let pulses pass. `intensity` increases gate lift. */
export function firewall(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "firewall",
    label: "Three staggered gate baffles over a pulse channel: hovering opens the gate.",
    rest: "rest",
    engine: firewallEngine,
    tour: firewallTour,
  }, el, options);
}

/** A chamfered optical prism splitting an incoming beam into three output channels: tilting sweeps the active beam. `intensity` widens dispersion. */
export function prism(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "prism",
    label: "A chamfered optical prism splitting an incoming beam into three output channels.",
    rest: "rest",
    engine: prismEngine,
    tour: prismTour,
  }, el, options);
}

/** A six-port vertical jack panel above weighted cords: hovering seats a plug in its jack with staggered ripples. `intensity` widens the stagger. */
export function switchboard(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "switchboard",
    label: "A six-port jack panel above weighted cords that lift to seat on hover.",
    rest: "rest",
    engine: switchboardEngine,
    tour: switchboardTour,
  }, el, options);
}

/** An empty desk postbox with a side flag and hinged front flap: hovering drops the flag and opens the bare chamber. `intensity` widens the opening. */
export function mailbox(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "mailbox",
    label: "An empty desk postbox whose flag drops and front flap opens to show an empty chamber.",
    rest: "rest",
    engine: mailboxEngine,
    tour: mailboxTour,
  }, el, options);
}

/** A three-shelf open cabinet with angled bookends on bare tiers: pointer height rocks a shelf's bookends apart. `intensity` increases rock angle. */
export function bookcase(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "bookcase",
    label: "A three-shelf open cabinet whose angled bookends rock apart to show bare shelves.",
    rest: "rest",
    engine: bookcaseEngine,
    tour: bookcaseTour,
  }, el, options);
}

/** An upright two-drawer filing cabinet on corner feet with label frames and wire pulls: pointer height picks a drawer to open and show its empty box. `intensity` pulls the drawer further out. */
export function filing(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "filing",
    label: "An upright two-drawer filing cabinet on corner feet: pointer height picks a drawer and shows its bare interior.",
    rest: "rest",
    engine: filingEngine,
    tour: filingTour,
  }, el, options);
}

/** A tall clock pedestal with dropper arm feeding square job blocks down a conveyor belt: hovering inspects a job or pauses at the clock. `intensity` sets the belt speed. */
export function scheduler(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "scheduler",
    label: "A clock pedestal and dropper arm feeding job blocks down a conveyor belt.",
    rest: "rest",
    engine: schedulerEngine,
    tour: schedulerTour,
  }, el, options);
}

/** Old and new table housings linked by a dashed track with a sliding record block and hovering schema stamp press. Pointer x scrubs the migration. `intensity` raises the stamp height. */
export function migration(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "migration",
    label: "Old and new table housings with a sliding record block and hovering schema stamp press.",
    rest: "rest",
    engine: migrationEngine,
    tour: migrationTour,
  }, el, options);
}

/** A wide storage chassis with front display window and three-lane intake chute: hovering drops cube blocks into the window in staggered order. `intensity` raises the hover altitude. */
export function ingest(el: HTMLElement, options?: ParallaxOptions): Figure {
  return create({
    id: "ingest",
    label: "A storage chassis with front display window and top intake chute accepting three cube blocks.",
    rest: "rest",
    engine: ingestEngine,
    tour: ingestTour,
  }, el, options);
}
