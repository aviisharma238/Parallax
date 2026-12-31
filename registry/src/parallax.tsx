"use client";

import type { ComponentProps, ComponentType, CSSProperties } from "react";
import * as Parallax from "parallax-ui/react";

/**
 * Parallax, wearing your theme. Figures from parallax-ui,
 * with their palette mapped to shadcn's tokens, so they follow light, dark and
 * whatever you have made of them. A `style` you pass wins over the mapping.
 *
 * Docs: https://parallaxui.vercel.app
 */
const tokens = {
  "--parallax-plate": "var(--background)",
  "--parallax-hi": "var(--foreground)",
  "--parallax-edge": "var(--muted-foreground)",
  "--parallax-mid": "color-mix(in oklab, var(--muted-foreground) 55%, var(--background))",
  "--parallax-lo": "var(--border)",
} as CSSProperties;

function wrap<K extends keyof typeof Parallax>(name: K) {
  const Component = Parallax[name] as ComponentType<ComponentProps<(typeof Parallax)[K]>>;
  return function ThemedFigure({ style, ...props }: ComponentProps<(typeof Parallax)[K]>) {
    return <Component style={{ ...tokens, ...style }} {...props} />;
  };
}

export const Riffle = wrap("Riffle");
export const Terrain = wrap("Terrain");
export const Exploded = wrap("Exploded");
export const Phosphor = wrap("Phosphor");
export const Slow = wrap("Slow");
export const Turntable = wrap("Turntable");
export const Keyboard = wrap("Keyboard");
export const Elevator = wrap("Elevator");
export const Phone = wrap("Phone");
export const Laptop = wrap("Laptop");
export const Terminal = wrap("Terminal");
export const Cabinet = wrap("Cabinet");
export const Branches = wrap("Branches");
export const Vault = wrap("Vault");
export const Lockers = wrap("Lockers");
export const Padlock = wrap("Padlock");
export const Patch = wrap("Patch");
export const Dish = wrap("Dish");
export const Router = wrap("Router");
export const Loupe = wrap("Loupe");
export const Sieve = wrap("Sieve");
export const Rail = wrap("Rail");
export const Plug = wrap("Plug");
export const Query = wrap("Query");
export const Drawer = wrap("Drawer");
export const Basket = wrap("Basket");
export const Plot = wrap("Plot");
export const Hub = wrap("Hub");
export const Relay = wrap("Relay");
export const Settle = wrap("Settle");
export const Format = wrap("Format");
export const Rebuild = wrap("Rebuild");
export const Stack = wrap("Stack");
export const Modal = wrap("Modal");
export const Dropdown = wrap("Dropdown");
export const Segmented = wrap("Segmented");
export const Sheet = wrap("Sheet");
export const Histogram = wrap("Histogram");
export const TerrainV2 = wrap("TerrainV2");
export const Sparkline = wrap("Sparkline");
export const Funnel = wrap("Funnel");
export const Storm = wrap("Storm");
export const Geneva = wrap("Geneva");
export const Pipeline = wrap("Pipeline");
export const Cluster = wrap("Cluster");
export const Sidings = wrap("Sidings");
export const DeployLiftoff = wrap("DeployLiftoff");
export const Clearance = wrap("Clearance");
export const Hopper = wrap("Hopper");
export const Inbox = wrap("Inbox");
export const Diskette = wrap("Diskette");
export const Burger = wrap("Burger");
export const Cassette = wrap("Cassette");
export const Macropad = wrap("Macropad");
export const Watch = wrap("Watch");
export const Lens = wrap("Lens");
export const Cartridge = wrap("Cartridge");
export const Espresso = wrap("Espresso");
export const Sneaker = wrap("Sneaker");
export const Accordion = wrap("Accordion");
export const Toast = wrap("Toast");
export const Breadcrumbs = wrap("Breadcrumbs");
export const Gauge = wrap("Gauge");
export const Heatmap = wrap("Heatmap");
export const Compass = wrap("Compass");
export const Diff = wrap("Diff");
export const Cache = wrap("Cache");
export const Cron = wrap("Cron");
export const Keycard = wrap("Keycard");
export const Firewall = wrap("Firewall");
export const Prism = wrap("Prism");
export const Switchboard = wrap("Switchboard");
export const Mailbox = wrap("Mailbox");
export const Bookcase = wrap("Bookcase");
export const Filing = wrap("Filing");
export const Scheduler = wrap("Scheduler");
export const Migration = wrap("Migration");
export const Ingest = wrap("Ingest");
