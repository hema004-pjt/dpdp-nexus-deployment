"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { tokenColor } from "@/components/viz/chartUtils";
import type { SeriesPoint } from "@/types";
import { cn } from "@/lib/cn";

/** Horizontal bars — the reliable choice for category comparison with long labels. */
export function BarSeries({
  points,
  colorTokens,
  suffix = "",
  onSelect,
  selected,
  maxOverride,
  className,
  emptyLabel = "No data in the current filter",
}: {
  points: SeriesPoint[];
  colorTokens?: string[];
  suffix?: string;
  onSelect?: (label: string) => void;
  selected?: string | null;
  maxOverride?: number;
  className?: string;
  emptyLabel?: string;
}) {
  const reduced = useReducedMotionSafe();
  const [hovered, setHovered] = useState<string | null>(null);
  const max = maxOverride ?? Math.max(1, ...points.map((point) => point.value));

  if (points.length === 0) {
    return (
      <p className="py-8 text-center text-xs text-ink-tertiary">{emptyLabel}</p>
    );
  }

  return (
    <ul className={cn("space-y-2.5", className)}>
      {points.map((point, index) => {
        const token = colorTokens?.[index % (colorTokens.length || 1)] ?? "--chart-1";
        const isSelected = selected === point.label;
        const percent = (point.value / max) * 100;
        return (
          <li key={point.label}>
            <RowShell
              onSelect={onSelect ? () => onSelect(point.label) : undefined}
              onHoverStart={() => setHovered(point.label)}
              onHoverEnd={() => setHovered(null)}
              selected={isSelected}
            >
              <div className="mb-1 flex items-baseline justify-between gap-3">
                <span className="truncate text-xs text-ink-secondary">{point.label}</span>
                <span className="tabular shrink-0 text-xs font-medium text-ink">
                  {point.value}
                  {suffix}
                </span>
              </div>
              <div className="h-2 w-full overflow-hidden rounded-full bg-sunken">
                <motion.div
                  className="h-full rounded-full"
                  style={{
                    background: tokenColor(token),
                    opacity: hovered && hovered !== point.label ? 0.55 : 1,
                  }}
                  initial={reduced ? false : { width: 0 }}
                  animate={{ width: `${percent}%` }}
                  transition={{
                    duration: reduced ? 0 : 0.6,
                    ease: [0.16, 1, 0.3, 1],
                    delay: reduced ? 0 : index * 0.035,
                  }}
                />
              </div>
            </RowShell>
          </li>
        );
      })}
    </ul>
  );
}

function RowShell({
  onSelect,
  onHoverStart,
  onHoverEnd,
  selected,
  children,
}: {
  onSelect?: () => void;
  onHoverStart: () => void;
  onHoverEnd: () => void;
  selected: boolean;
  children: React.ReactNode;
}) {
  const className = cn(
    "w-full rounded-sm px-1 py-1 text-left transition-colors",
    onSelect && "cursor-pointer hover:bg-subtle",
    selected && "bg-saffron/10",
  );

  if (onSelect) {
    return (
      <button
        type="button"
        onClick={onSelect}
        aria-pressed={selected}
        onMouseEnter={onHoverStart}
        onMouseLeave={onHoverEnd}
        className={className}
      >
        {children}
      </button>
    );
  }

  return (
    <div onMouseEnter={onHoverStart} onMouseLeave={onHoverEnd} className={className}>
      {children}
    </div>
  );
}
