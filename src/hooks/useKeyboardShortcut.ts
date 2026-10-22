"use client";

import { useEffect } from "react";

/** Registers a global shortcut, ignoring keystrokes inside form fields. */
export function useKeyboardShortcut(
  key: string,
  handler: () => void,
  options: { meta?: boolean; allowInInputs?: boolean } = {},
) {
  useEffect(() => {
    const onKeyDown = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      const inField =
        target?.tagName === "INPUT" ||
        target?.tagName === "TEXTAREA" ||
        target?.isContentEditable;
      if (inField && !options.allowInInputs) return;
      const metaOk = options.meta ? event.metaKey || event.ctrlKey : true;
      if (metaOk && event.key.toLowerCase() === key.toLowerCase()) {
        event.preventDefault();
        handler();
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [key, handler, options.meta, options.allowInInputs]);
}
