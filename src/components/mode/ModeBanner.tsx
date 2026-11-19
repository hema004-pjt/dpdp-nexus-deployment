"use client";

import { Activity, Radio, TriangleAlert } from "lucide-react";
import { useMode } from "@/components/mode/ModeProvider";
import { cn } from "@/lib/cn";

/**
 * A persistent status bar showing backend connection state.
 *
 * In live mode (production default), shows a minimal green status bar.
 * Only shows a warning banner when demo mode is explicitly selected.
 */
export function ModeBanner({ className }: { className?: string }) {
  const { mode, capability, checking, switchTo } = useMode();
  const live = mode === "live";

  // In live mode, show minimal status — hide verbose demo warning
  if (live && !checking && capability.liveAvailable) {
    return null; // Clean UI — backend is connected, no need for a persistent banner
  }

  return (
    <div
      role="status"
      aria-live="polite"
      className={cn(
        "flex flex-wrap items-center gap-x-3 gap-y-1.5 border-b px-4 py-2 text-xs sm:px-6",
        live
          ? "border-emerald/30 bg-emerald/8 text-ink"
          : "border-saffron/40 bg-saffron/12 text-ink",
        className,
      )}
    >
      <span className="inline-flex items-center gap-1.5 font-semibold uppercase tracking-[0.12em]">
        {live ? (
          <Radio aria-hidden className="h-3.5 w-3.5 text-emerald" />
        ) : (
          <Activity aria-hidden className="h-3.5 w-3.5 text-copper" />
        )}
        {live ? (checking ? "Connecting to backend…" : "Backend connecting") : "Reference baseline active"}
      </span>

      <span className="min-w-0 flex-1 text-ink-secondary">
        {live
          ? (checking
            ? "Checking backend availability…"
            : "Connecting to the live compliance engine. Run a website scan to create or update your assessment.")
          : "Displaying statutory reference baseline. Run a website scan to connect to the live engine and evaluate real-time evidence."}
      </span>

      {checking ? (
        <span className="text-ink-tertiary">Checking backend…</span>
      ) : capability.liveAvailable ? (
        <button
          type="button"
          onClick={() => switchTo(live ? "demo" : "live")}
          className="rounded-full border border-line-strong bg-surface px-3 py-1 font-medium text-ink transition-colors hover:bg-subtle"
        >
          Switch to {live ? "baseline" : "live engine"}
        </button>
      ) : (
        <span className="inline-flex items-center gap-1.5 text-ink-tertiary">
          <TriangleAlert aria-hidden className="h-3.5 w-3.5" />
          {live ? "Start backend: START-DPDP-NEXUS.bat" : "Backend offline"}
        </span>
      )}
    </div>
  );
}

/** Compact inline variant for cards and report headers. */
export function ModeTag({ className }: { className?: string }) {
  const { mode } = useMode();
  const live = mode === "live";
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.1em]",
        live
          ? "border-emerald/40 bg-emerald/10 text-emerald"
          : "border-saffron/40 bg-saffron/12 text-copper",
        className,
      )}
    >
      {live ? <Radio aria-hidden className="h-3 w-3" /> : <Activity aria-hidden className="h-3 w-3" />}
      {live ? "Live" : "Baseline"}
    </span>
  );
}
