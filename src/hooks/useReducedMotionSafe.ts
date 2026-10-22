"use client";

import { useEffect, useState } from "react";

/**
 * Reduced-motion preference, resolved on the client only.
 * Every animated surface in Nexus checks this and degrades to an
 * instant, non-animated state rather than removing information.
 */
export function useReducedMotionSafe(): boolean {
  const [reduced, setReduced] = useState(false);

  useEffect(() => {
    const list = window.matchMedia("(prefers-reduced-motion: reduce)");
    setReduced(list.matches);
    const handler = (event: MediaQueryListEvent) => setReduced(event.matches);
    list.addEventListener("change", handler);
    return () => list.removeEventListener("change", handler);
  }, []);

  return reduced;
}
