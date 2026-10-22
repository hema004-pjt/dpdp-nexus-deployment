"use client";

import { useEffect, useState } from "react";

/** Guards browser-only rendering to avoid hydration mismatches. */
export function useMounted(): boolean {
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  return mounted;
}
