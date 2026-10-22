"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { arcPath, tokenColor } from "@/components/viz/chartUtils";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import type { SeriesPoint } from "@/types";
import { cn } from "@/lib/cn";

/** Donut is used only for ≤5 categories, per the charting checklist. */
export function DonutBreakdown({
  points,
  colorTokens = ["--chart-8", "--chart-1", "--chart-3", "--chart-6", "--chart-2"],
  centreLabel,
  onSelect,
  selected,
  className,
}: {
  points: SeriesPoint[];
  colorTokens?: string[];
  centreLabel?: string;
  onSelect?: (label: string) => void;
  selected?: string | null;
  className?: string;
}) {
  const reduced = useReducedMotionSafe();
  const [hovered, setHovered] = useState<string | null>(null);
  const total = points.reduce((sum, point) => sum + point.value, 0) || 1;

  let cursor = 0;
  const segments = points.map((point, index) => {
    const angle = (point.value / total) * 360;
    const segment = {
      ...point,
      start: cursor,
      end: cursor + angle,
      token: colorTokens[index % colorTokens.length],
    };
    cursor += angle;
    return segment;
  });

  const active = hovered ?? selected;
  const activePoint = segments.find((segment) => segment.label === active);

  return (
    <div className={cn("flex flex-wrap items-center justify-center gap-6", className)}>
      <div className="relative">
        <svg viewBox="0 0 200 200" width={188} height={188} role="img" aria-label="Distribution by category">
          {segments.map((segment) => {
            const isActive = active === segment.label;
            return (
              <motion.path
                key={segment.label}
                d={arcPath(100, 100, isActive ? 56 : 58, isActive ? 90 : 86, segment.start, segment.end - 1.2)}
                fill={tokenColor(segment.token)}
                initial={reduced ? false : { opacity: 0, scale: 0.9 }}
                animate={{ opacity: active && !isActive ? 0.42 : 1, scale: 1 }}
                transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                style={{ transformOrigin: "100px 100px", cursor: onSelect ? "pointer" : "default" }}
                onMouseEnter={() => setHovered(segment.label)}
                onMouseLeave={() => setHovered(null)}
                onClick={() => onSelect?.(segment.label)}
              />
            );
          })}
        </svg>
        <div className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center">
          <span className="tabular font-display text-3xl font-semibold text-ink">
            {activePoint ? activePoint.value : total}
          </span>
          <span className="mt-0.5 max-w-[96px] text-2xs uppercase tracking-[0.1em] text-ink-tertiary">
            {activePoint ? activePoint.label : centreLabel ?? "Total"}
          </span>
        </div>
      </div>

      <ul className="space-y-2">
        {segments.map((segment) => (
          <li key={segment.label}>
            <button
              type="button"
              onClick={() => onSelect?.(segment.label)}
              onMouseEnter={() => setHovered(segment.label)}
              onMouseLeave={() => setHovered(null)}
              disabled={!onSelect}
              aria-pressed={selected === segment.label}
              className={cn(
                "flex w-full items-center gap-2.5 rounded px-1.5 py-1 text-left text-xs transition-colors",
                onSelect && "cursor-pointer hover:bg-subtle",
                selected === segment.label && "bg-saffron/10",
              )}
            >
              <span
                aria-hidden
                className="h-2.5 w-2.5 shrink-0 rounded-sm"
                style={{ background: tokenColor(segment.token) }}
              />
              <span className="flex-1 text-ink-secondary">{segment.label}</span>
              <span className="tabular font-medium text-ink">{segment.value}</span>
              <span className="tabular w-9 text-right text-ink-tertiary">
                {Math.round((segment.value / total) * 100)}%
              </span>
            </button>
          </li>
        ))}
      </ul>
    </div>
  );
}
