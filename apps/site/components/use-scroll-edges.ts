"use client";

import { useEffect, useState, type RefObject } from "react";

/** Tracks horizontal scroll overflow at either edge of a scrollable element. */
export function useScrollEdges(ref: RefObject<HTMLElement | null>, active = true, key?: string) {
  const [edges, setEdges] = useState({ start: false, end: false });

  useEffect(() => {
    const el = ref.current;
    if (!active || !el) return;
    const measure = () => {
      const start = el.scrollLeft > 1;
      const end = el.scrollLeft + el.clientWidth < el.scrollWidth - 1;
      setEdges((prev) => (prev.start === start && prev.end === end ? prev : { start, end }));
    };
    measure();
    el.addEventListener("scroll", measure, { passive: true });
    const resize = new ResizeObserver(measure);
    resize.observe(el);
    return () => {
      el.removeEventListener("scroll", measure);
      resize.disconnect();
    };
  }, [ref, active, key]);

  return edges;
}
