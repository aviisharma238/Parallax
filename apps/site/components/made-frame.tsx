"use client";

import { useEffect, useRef } from "react";
import { forwardEscape } from "./example-frame";

const QUIET = "px-site-stage";
/** Everything of the skill's page but its stage, hidden from the site's side: the page itself stays as the skill wrote it. */
const ONLY_STAGE = "#name, #read, #rules, #means, .controls { display: none !important; } html, body { background: transparent !important; } body { padding: 0 !important; min-height: 0 !important; } main { max-width: none !important; } .plate { border: 0 !important; border-radius: 0 !important; }";

function syncIntensity(doc: Document | null | undefined, intensity: number | undefined) {
  if (intensity === undefined || !doc) return;
  const input = doc.getElementById("intensity") as HTMLInputElement | null;
  if (!input || input.value === String(intensity)) return;
  input.value = String(intensity);
  input.dispatchEvent(new Event("input", { bubbles: true }));
}

/**
 * A figure the skill made, as a tile or detail stage shows it: the stage of its page and
 * nothing else. The frame has the figures' own 5:4 box from CSS, so a page
 * that is slow, missing or broken leaves the tile its shape. The page's ground
 * goes clear, so the tile's ring, drawn under the frame, still shows.
 *
 * Optionally syncs an external `intensity` slider and forwards live `#read` updates
 * so the drawer on /figures presents every figure with one unified panel.
 */
export function MadeFrame({ src, title, intensity, onRead }: { src: string; title: string; intensity?: number; onRead?: (text: string) => void }) {
  const frame = useRef<HTMLIFrameElement>(null);
  const intensityRef = useRef(intensity);
  const onReadRef = useRef(onRead);
  intensityRef.current = intensity;
  onReadRef.current = onRead;

  useEffect(() => {
    const el = frame.current;
    if (!el) return;
    let unkey: (() => void) | undefined;
    let observer: MutationObserver | undefined;
    const quiet = () => {
      const doc = el.contentDocument;
      if (!doc?.head) return;
      if (!doc.getElementById(QUIET)) {
        const style = doc.createElement("style");
        style.id = QUIET;
        style.textContent = ONLY_STAGE;
        doc.head.append(style);
      }
      // the blank document a frame starts with is not the page
      if (doc.URL !== "about:blank") el.dataset.quiet = "";
      syncIntensity(doc, intensityRef.current);
      const readEl = doc.getElementById("read");
      if (readEl) {
        onReadRef.current?.(readEl.textContent?.trim() ?? "");
        observer?.disconnect();
        observer = new MutationObserver(() => onReadRef.current?.(readEl.textContent?.trim() ?? ""));
        observer.observe(readEl, { characterData: true, childList: true, subtree: true });
      }
      unkey?.();
      unkey = forwardEscape(el, doc);
    };
    quiet();
    el.addEventListener("load", quiet);
    return () => {
      el.removeEventListener("load", quiet);
      observer?.disconnect();
      unkey?.();
    };
  }, [src]);

  useEffect(() => {
    syncIntensity(frame.current?.contentDocument, intensity);
  }, [intensity]);

  return <iframe ref={frame} className="made-frame" src={src} title={title} loading="lazy" />;
}
