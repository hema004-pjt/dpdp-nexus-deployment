"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { createPortal } from "react-dom";
import { AnimatePresence, motion } from "framer-motion";
import { CornerDownLeft, Search, Sparkles } from "lucide-react";
import { useMounted } from "@/hooks/useMounted";
import { exampleQueries, search } from "@/services/searchService";
import type { SearchResult } from "@/types";
import { cn } from "@/lib/cn";

export function CommandPalette({ open, onClose }: { open: boolean; onClose: () => void }) {
  const mounted = useMounted();
  const router = useRouter();
  const inputRef = useRef<HTMLInputElement>(null);
  const [query, setQuery] = useState("");
  const [cursor, setCursor] = useState(0);

  const results = useMemo(() => search(query, 14), [query]);

  const grouped = useMemo(() => {
    const map = new Map<string, SearchResult[]>();
    results.forEach((result) => {
      const list = map.get(result.group) ?? [];
      list.push(result);
      map.set(result.group, list);
    });
    return Array.from(map.entries());
  }, [results]);

  useEffect(() => {
    if (open) {
      setQuery("");
      setCursor(0);
      const timer = setTimeout(() => inputRef.current?.focus(), 40);
      return () => clearTimeout(timer);
    }
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
      if (event.key === "ArrowDown") {
        event.preventDefault();
        setCursor((value) => Math.min(results.length - 1, value + 1));
      }
      if (event.key === "ArrowUp") {
        event.preventDefault();
        setCursor((value) => Math.max(0, value - 1));
      }
      if (event.key === "Enter" && results[cursor]) {
        event.preventDefault();
        router.push(results[cursor].href);
        onClose();
      }
    };
    document.addEventListener("keydown", onKey);
    return () => document.removeEventListener("keydown", onKey);
  }, [open, results, cursor, router, onClose]);

  if (!mounted) return null;

  let flatIndex = -1;

  return createPortal(
    <AnimatePresence>
      {open ? (
        <div className="fixed inset-0 z-[70] flex items-start justify-center px-4 pt-[10vh]">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.16 }}
            onClick={onClose}
            className="absolute inset-0"
            style={{ backgroundColor: "rgb(20 19 16 / 0.5)" }}
            aria-hidden
          />
          <motion.div
            role="dialog"
            aria-modal="true"
            aria-label="Search Nexus"
            initial={{ opacity: 0, y: -12, scale: 0.98 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: -8, scale: 0.99 }}
            transition={{ type: "spring", stiffness: 340, damping: 32 }}
            className="relative flex max-h-[70vh] w-full max-w-2xl flex-col overflow-hidden rounded-xl border border-line bg-surface shadow-xl"
          >
            <div className="flex items-center gap-3 border-b border-line-subtle px-4">
              <Search className="h-4 w-4 shrink-0 text-ink-tertiary" aria-hidden />
              <input
                ref={inputRef}
                value={query}
                onChange={(event) => {
                  setQuery(event.target.value);
                  setCursor(0);
                }}
                placeholder="Ask in plain language — e.g. show pages collecting location"
                aria-label="Search Nexus"
                className="h-14 w-full bg-transparent text-sm text-ink outline-none placeholder:text-ink-tertiary"
              />
              <kbd className="hidden shrink-0 rounded border border-line bg-subtle px-1.5 py-0.5 text-2xs text-ink-tertiary sm:block">
                Esc
              </kbd>
            </div>

            <div className="scrollbar-slim flex-1 overflow-y-auto p-2">
              {results.length === 0 ? (
                <div className="px-3 py-8 text-center">
                  <p className="text-sm text-ink-secondary">No matches in the demo dataset.</p>
                  <p className="mx-auto mt-2 max-w-sm text-xs text-ink-tertiary">
                    Search covers navigation, findings, discovered data fields, third parties,
                    evidence and explorer topics.
                  </p>
                </div>
              ) : (
                grouped.map(([group, items]) => (
                  <div key={group} className="mb-2 last:mb-0">
                    <p className="px-3 py-1.5 text-2xs font-semibold uppercase tracking-[0.12em] text-ink-tertiary">
                      {group}
                    </p>
                    <ul>
                      {items.map((item) => {
                        flatIndex += 1;
                        const isActive = flatIndex === cursor;
                        const myIndex = flatIndex;
                        return (
                          <li key={item.id}>
                            <button
                              type="button"
                              onMouseEnter={() => setCursor(myIndex)}
                              onClick={() => {
                                router.push(item.href);
                                onClose();
                              }}
                              className={cn(
                                "flex w-full items-start gap-3 rounded-md px-3 py-2 text-left transition-colors",
                                isActive ? "bg-subtle" : "hover:bg-subtle/60",
                              )}
                            >
                              <span className="min-w-0 flex-1">
                                <span className="block truncate text-sm text-ink">{item.label}</span>
                                <span className="mt-0.5 block truncate text-xs text-ink-tertiary">
                                  {item.detail}
                                </span>
                              </span>
                              {isActive ? (
                                <CornerDownLeft className="mt-1 h-3.5 w-3.5 shrink-0 text-ink-tertiary" aria-hidden />
                              ) : null}
                            </button>
                          </li>
                        );
                      })}
                    </ul>
                  </div>
                ))
              )}
            </div>

            <div className="flex flex-wrap items-center gap-2 border-t border-line-subtle bg-subtle px-4 py-2.5">
              <Sparkles className="h-3.5 w-3.5 text-ai" aria-hidden />
              <span className="text-2xs uppercase tracking-[0.1em] text-ink-tertiary">Try</span>
              {exampleQueries.slice(0, 3).map((example) => (
                <button
                  key={example}
                  type="button"
                  onClick={() => setQuery(example)}
                  className="rounded-full border border-line bg-surface px-2.5 py-1 text-xs text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
                >
                  {example}
                </button>
              ))}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>,
    document.body,
  );
}
