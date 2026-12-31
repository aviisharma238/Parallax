import {
  forwardRef, useCallback, useEffect, useLayoutEffect, useRef,
  type ComponentPropsWithoutRef, type ForwardRefExoticComponent, type RefAttributes,
} from "react";
import { accordion, basket, bookcase, branches, breadcrumbs, burger, cabinet, cache, cartridge, cassette, clearance, cluster, compass, cron, deployLiftoff, diff, dish, diskette, drawer, dropdown, elevator, espresso, exploded, filing, firewall, format, funnel, gauge, geneva, heatmap, histogram, hopper, hub, inbox, ingest, keycard, keyboard, laptop, lens, lockers, loupe, macropad, mailbox, migration, modal, padlock, patch, phone, phosphor, pipeline, plot, plug, prism, query, rail, rebuild, relay, riffle, router, scheduler, segmented, settle, sheet, sidings, sieve, slow, sneaker, sparkline, stack, storm, switchboard, terminal, terrain, terrainV2, toast, turntable, vault, watch, type Figure, type ParallaxOptions } from "./index";

/**
 * parallax-ui/react — the forty-nine figures as components.
 * Interactive Components. Motion. Depth.
 *
 * A component renders one empty `<div>` and mounts the figure on it in a
 * layout effect, so on the server the box is there and the drawing is not.
 * It mounts once: a changed option reaches the running figure as `update`,
 * and `onRead` is called through a ref, so an inline function never remounts.
 */

/** The figure's options, plus every `<div>` attribute except `children`. */
export type ParallaxProps = ParallaxOptions & Omit<ComponentPropsWithoutRef<"div">, "children" | keyof ParallaxOptions>;
type ParallaxComponent = ForwardRefExoticComponent<ParallaxProps & RefAttributes<HTMLDivElement>>;

const useIsoLayoutEffect = typeof window === "undefined" ? useEffect : useLayoutEffect;

function make(name: string, mount: (el: HTMLElement, options?: ParallaxOptions) => Figure): ParallaxComponent {
  const Component = forwardRef<HTMLDivElement, ParallaxProps>(function Parallax(props, ref) {
    const { intensity, theme, label, onRead, play, style, ...attrs } = props;
    /* aria-label stays on the div and is the figure's label too, so the two never disagree about the name */
    const named = label ?? props["aria-label"];

    const el = useRef<HTMLDivElement | null>(null);
    const figure = useRef<Figure | null>(null);
    const read = useRef(onRead);
    const set = useCallback((node: HTMLDivElement | null) => {
      el.current = node;
      if (typeof ref === "function") ref(node);
      else if (ref) ref.current = node;
    }, [ref]);

    useIsoLayoutEffect(() => { read.current = onRead; });

    useIsoLayoutEffect(() => {
      const f = mount(el.current!, { intensity, theme, label: named, play, onRead: (text) => read.current?.(text) });
      figure.current = f;
      return () => { f.destroy(); figure.current = null; };
      // mounts once; options reach the figure through the effect below
      // eslint-disable-next-line react-hooks/exhaustive-deps
    }, []);

    /* every key is sent, so a prop that was removed goes back to its default */
    useIsoLayoutEffect(() => { figure.current?.update({ intensity, theme, label: named, play }); }, [intensity, theme, named, play]);

    return <div {...attrs} ref={set} style={{ aspectRatio: "5 / 4", ...style }} />;
  });
  Component.displayName = name;
  return Component;
}

/** A tray of eight cards. The card under the pointer stands up; the arrow keys walk the cards. `intensity` spreads the ripple further from the pulled card. */
export const Riffle = make("Riffle", riffle);
/** Eighty-one pillars on a plinth that rise around the pointer. `intensity` widens the area that rises. */
export const Terrain = make("Terrain", terrain);
/** An app window in four layers. Moving across opens the gap; moving down picks a layer. `intensity` opens the layers further. */
export const Exploded = make("Exploded", exploded);
/** A seven by seven dot matrix that plays a loop, and fades like phosphor where the pointer paints it. `intensity` makes the trail linger longer. */
export const Phosphor = make("Phosphor", phosphor);
/** Crates riding a belt through a gate. Hovering slows the clock without stopping it. `intensity` slows it more. */
export const Slow = make("Slow", slow);
/** Blocks on a turntable. A flick across it spins it; it settles on the nearest quarter turn. `intensity` makes the spin coast longer. */
export const Turntable = make("Turntable", turntable);
/** A sixty-key board. The key under the pointer sinks, and its neighbours follow it down, less the further away. `intensity` widens how far the press reaches. */
export const Keyboard = make("Keyboard", keyboard);
/** Four floors beside an open shaft. The pointer's height picks a floor, and the car travels there through the ones between. `intensity` makes the car travel faster. */
export const Elevator = make("Elevator", elevator);
/** A phone in layers: glass, board, battery, shell. Moving across opens the gap; moving down picks a layer. `intensity` opens the layers further. */
export const Phone = make("Phone", phone);
/** A thin laptop: the pointer's height sets how far the lid stands open, and the lid follows it on a spring. `intensity` lets the lid open wider. */
export const Laptop = make("Laptop", laptop);
/** A terminal window: the pointer's height scrolls back through its history, and the line under it lifts off the screen. `intensity` spreads the lift over more lines. */
export const Terminal = make("Terminal", terminal);
/** A rack of twelve blades: the pointer's height pulls the nearest ones out on their rails, the farther the less. `intensity` pulls out more blades. */
export const Cabinet = make("Cabinet", cabinet);
/** A commit graph on a board: the commit under the pointer rises, and its history rises after it, the farther back the less. `intensity` raises more of the history. */
export const Branches = make("Branches", branches);
/** A vault door: circling the pointer turns its dial, which coasts and catches every ten; on forty its three bolts draw back. `intensity` lets the dial coast longer. */
export const Vault = make("Vault", vault);
/** A bank of twelve lockers, one ajar at rest: the locker under the pointer opens, and the one open before it swings shut. `intensity` opens the door wider. */
export const Lockers = make("Lockers", lockers);
/** A stand loupe over a blank ruled sheet: the pointer drags it across, and the rules pass enlarged under the glass with nothing between them. `intensity` magnifies more. */
export const Loupe = make("Loupe", loupe);
/** A padlock: as the pointer nears, the shackle springs up out of the body and swings open about its long leg. `intensity` swings the shackle further. */
export const Padlock = make("Padlock", padlock);
/** A patch panel of twenty-four ports: the cable under the pointer lifts, and its neighbours lean away, less the further away. `intensity` spreads the lean over more ports. */
export const Patch = make("Patch", patch);
/** A parabolic dish on a two-axis gimbal: the pointer aims it, and it follows on a spring. `intensity` swings the dish further. */
export const Dish = make("Dish", dish);
/** A wifi router whose antennas lean toward the pointer, the nearest the most and the others less the further away. `intensity` spreads the lean over more antennas. */
export const Router = make("Router", router);
/** Three test sieves stacked over a pan: the pointer's height picks one, it rises clear of the stack, and every mesh is bare. `intensity` opens the gap further. */
export const Sieve = make("Sieve", sieve);
/** A garment rail with seven bare hangers: the pointer brushes them, and each rocks away from it, the nearest most, and settles. `intensity` reaches more hangers. */
export const Rail = make("Rail", rail);
/** A wall socket and a plug lying on the floor at the end of its cord: the pointer draws the plug up toward the socket, and it stops short. `intensity` brings it nearer. */
export const Plug = make("Plug", plug);
/** A question mark built as a solid on a plinth, its dot a loose ball: the hook turns about its stem toward the pointer, and the ball rolls after it. `intensity` turns the hook further. */
export const Query = make("Query", query);
/** A filing cabinet of three drawers: the pointer's height picks one, it slides out, and inside are two dividers and nothing between them. `intensity` pulls the drawer further out. */
export const Drawer = make("Drawer", drawer);
/** An empty wire shopping basket under a bail handle: the pointer tilts it toward itself on a spring, so the bare floor shows, and the handle swings after it, late. `intensity` tilts it further. */
export const Basket = make("Basket", basket);
/** A bar chart with no data: seven flat tabs on its base, before a plate of grid lines. The pointer brushes them, and each lifts a little, the nearest most, and drops back to zero. `intensity` lifts them higher. */
export const Plot = make("Plot", plot);
/** A hub and eight tiles on a grid: the tile under the pointer rises and its link turns solid, and its neighbours rise less. `intensity` raises the tiles higher. */
export const Hub = make("Hub", hub);
/** A hub and four branches of tiles: the path to the leaf under the pointer lights hop by hop, each tile rising in turn. `intensity` makes each hop wait longer. */
export const Relay = make("Relay", relay);
/** Twelve tiles lie crooked round a hub; as the pointer nears it they slide into a tree and the links draw in. `intensity` starts the tree from further away. */
export const Settle = make("Settle", settle);
/** A file of ten crooked lines: the pointer runs the formatter down it, and every line above snaps square to its indent. `intensity` starts the lines more crooked. */
export const Format = make("Format", format);
/** A tree of package tiles: the one touched rises, and every package that depends on it rises after it along the links. `intensity` raises them higher. */
export const Rebuild = make("Rebuild", rebuild);
/** A call stack of five frames: the pointer's height picks one, and the frames above lift away to open it. `intensity` lifts them further. */
export const Stack = make("Stack", stack);
export const Modal = make("Modal", modal);
export const Dropdown = make("Dropdown", dropdown);
export const Segmented = make("Segmented", segmented);
export const Sheet = make("Sheet", sheet);
export const Histogram = make("Histogram", histogram);
export const TerrainV2 = make("TerrainV2", terrainV2);
export const Sparkline = make("Sparkline", sparkline);
export const Funnel = make("Funnel", funnel);
export const Storm = make("Storm", storm);
export const Geneva = make("Geneva", geneva);
export const Pipeline = make("Pipeline", pipeline);
export const Cluster = make("Cluster", cluster);
export const Sidings = make("Sidings", sidings);
export const DeployLiftoff = make("DeployLiftoff", deployLiftoff);
export const Clearance = make("Clearance", clearance);
export const Hopper = make("Hopper", hopper);
/** Two stacked open desk letter trays with bare floors: the pointer lifts and tilts the upper tray to inspect either bare floor. `intensity` raises the lift. */
export const Inbox = make("Inbox", inbox);
/** An exploded 3.5-inch floppy disk in five layers with a sliding shutter and write-protect tab. Moving across scrubs the gap; moving down picks a layer. `intensity` opens the layers further. */
export const Diskette = make("Diskette", diskette);
/** An exploded seven-layer burger: bottom bun, patty, cheese, onion and pickles, lettuce, tomato, and seeded top bun. Moving across scrubs the gap; moving down picks a layer. `intensity` opens the layers further. */
export const Burger = make("Burger", burger);
/** An exploded compact audio cassette in five layers: bottom shell, lower liner, tape reels, upper liner, and top shell. Moving across scrubs the gap; moving down picks a layer. `intensity` opens the layers further. */
export const Cassette = make("Cassette", cassette);
/** An exploded single-key hardware module in five layers: enclosure, battery, switch plate, controller board, and top plate with cap screws. Moving across scrubs the gap; moving down picks a layer. `intensity` opens the layers further. */
export const Macropad = make("Macropad", macropad);
export const Watch = make("Watch", watch);
export const Lens = make("Lens", lens);
export const Cartridge = make("Cartridge", cartridge);
export const Espresso = make("Espresso", espresso);
export const Sneaker = make("Sneaker", sneaker);
export const Accordion = make("Accordion", accordion);
export const Toast = make("Toast", toast);
export const Breadcrumbs = make("Breadcrumbs", breadcrumbs);
export const Gauge = make("Gauge", gauge);
export const Heatmap = make("Heatmap", heatmap);
export const Compass = make("Compass", compass);
export const Diff = make("Diff", diff);
export const Cache = make("Cache", cache);
export const Cron = make("Cron", cron);
export const Keycard = make("Keycard", keycard);
export const Firewall = make("Firewall", firewall);
export const Prism = make("Prism", prism);
export const Switchboard = make("Switchboard", switchboard);
export const Mailbox = make("Mailbox", mailbox);
export const Bookcase = make("Bookcase", bookcase);
export const Filing = make("Filing", filing);
export const Scheduler = make("Scheduler", scheduler);
export const Migration = make("Migration", migration);
export const Ingest = make("Ingest", ingest);
