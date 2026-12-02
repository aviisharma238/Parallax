"use client";

import type { ComponentProps, CSSProperties } from "react";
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

export function Riffle({ style, ...props }: ComponentProps<typeof Parallax.Riffle>) {
  return <Parallax.Riffle style={{ ...tokens, ...style }} {...props} />;
}

export function Terrain({ style, ...props }: ComponentProps<typeof Parallax.Terrain>) {
  return <Parallax.Terrain style={{ ...tokens, ...style }} {...props} />;
}

export function Exploded({ style, ...props }: ComponentProps<typeof Parallax.Exploded>) {
  return <Parallax.Exploded style={{ ...tokens, ...style }} {...props} />;
}

export function Phosphor({ style, ...props }: ComponentProps<typeof Parallax.Phosphor>) {
  return <Parallax.Phosphor style={{ ...tokens, ...style }} {...props} />;
}

export function Slow({ style, ...props }: ComponentProps<typeof Parallax.Slow>) {
  return <Parallax.Slow style={{ ...tokens, ...style }} {...props} />;
}

export function Turntable({ style, ...props }: ComponentProps<typeof Parallax.Turntable>) {
  return <Parallax.Turntable style={{ ...tokens, ...style }} {...props} />;
}

export function Keyboard({ style, ...props }: ComponentProps<typeof Parallax.Keyboard>) {
  return <Parallax.Keyboard style={{ ...tokens, ...style }} {...props} />;
}

export function Elevator({ style, ...props }: ComponentProps<typeof Parallax.Elevator>) {
  return <Parallax.Elevator style={{ ...tokens, ...style }} {...props} />;
}

export function Phone({ style, ...props }: ComponentProps<typeof Parallax.Phone>) {
  return <Parallax.Phone style={{ ...tokens, ...style }} {...props} />;
}

export function Laptop({ style, ...props }: ComponentProps<typeof Parallax.Laptop>) {
  return <Parallax.Laptop style={{ ...tokens, ...style }} {...props} />;
}

export function Terminal({ style, ...props }: ComponentProps<typeof Parallax.Terminal>) {
  return <Parallax.Terminal style={{ ...tokens, ...style }} {...props} />;
}

export function Cabinet({ style, ...props }: ComponentProps<typeof Parallax.Cabinet>) {
  return <Parallax.Cabinet style={{ ...tokens, ...style }} {...props} />;
}

export function Branches({ style, ...props }: ComponentProps<typeof Parallax.Branches>) {
  return <Parallax.Branches style={{ ...tokens, ...style }} {...props} />;
}

export function Vault({ style, ...props }: ComponentProps<typeof Parallax.Vault>) {
  return <Parallax.Vault style={{ ...tokens, ...style }} {...props} />;
}

export function Lockers({ style, ...props }: ComponentProps<typeof Parallax.Lockers>) {
  return <Parallax.Lockers style={{ ...tokens, ...style }} {...props} />;
}

export function Padlock({ style, ...props }: ComponentProps<typeof Parallax.Padlock>) {
  return <Parallax.Padlock style={{ ...tokens, ...style }} {...props} />;
}

export function Patch({ style, ...props }: ComponentProps<typeof Parallax.Patch>) {
  return <Parallax.Patch style={{ ...tokens, ...style }} {...props} />;
}

export function Dish({ style, ...props }: ComponentProps<typeof Parallax.Dish>) {
  return <Parallax.Dish style={{ ...tokens, ...style }} {...props} />;
}

export function Router({ style, ...props }: ComponentProps<typeof Parallax.Router>) {
  return <Parallax.Router style={{ ...tokens, ...style }} {...props} />;
}

export function Hub({ style, ...props }: ComponentProps<typeof Parallax.Hub>) {
  return <Parallax.Hub style={{ ...tokens, ...style }} {...props} />;
}

export function Relay({ style, ...props }: ComponentProps<typeof Parallax.Relay>) {
  return <Parallax.Relay style={{ ...tokens, ...style }} {...props} />;
}

export function Settle({ style, ...props }: ComponentProps<typeof Parallax.Settle>) {
  return <Parallax.Settle style={{ ...tokens, ...style }} {...props} />;
}

export function Format({ style, ...props }: ComponentProps<typeof Parallax.Format>) {
  return <Parallax.Format style={{ ...tokens, ...style }} {...props} />;
}

export function Rebuild({ style, ...props }: ComponentProps<typeof Parallax.Rebuild>) {
  return <Parallax.Rebuild style={{ ...tokens, ...style }} {...props} />;
}

export function Stack({ style, ...props }: ComponentProps<typeof Parallax.Stack>) {
  return <Parallax.Stack style={{ ...tokens, ...style }} {...props} />;
}
