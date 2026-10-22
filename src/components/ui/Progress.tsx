"use client";

import { motion } from "framer-motion";
import { cn } from "@/lib/cn";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";

export function Progress({
  value,
  label,
  tone = "accent",
  size = "md",
  showValue,
  className,
}: {
  value: number;
  label: string;
  tone?: "accent" | "critical" | "high" | "medium" | "low" | "success" | "ai";
  size?: "sm" | "md";
  showValue?: boolean;
  className?: string;
}) {
  const reduced = useReducedMotionSafe();
  const clamped = Math.max(0, Math.min(100, value));
  const bar = {
    accent: "bg-burnt",
    critical: "bg-risk-critical",
    high: "bg-risk-high",
    medium: "bg-risk-medium",
    low: "bg-risk-low",
    success: "bg-risk-resolved",
    ai: "bg-ai",
  }[tone];

  return (
    <div className={cn("w-full", className)}>
      {showValue ? (
        <div className="mb-1 flex items-baseline justify-between gap-2">
          <span className="text-xs text-ink-secondary">{label}</span>
          <span className="tabular text-xs font-medium text-ink">{clamped}%</span>
        </div>
      ) : null}
      <div
        role="progressbar"
        aria-label={label}
        aria-valuenow={clamped}
        aria-valuemin={0}
        aria-valuemax={100}
        className={cn("w-full overflow-hidden rounded-full bg-sunken", size === "sm" ? "h-1.5" : "h-2")}
      >
        <motion.div
          className={cn("h-full rounded-full", bar)}
          initial={reduced ? false : { width: 0 }}
          animate={{ width: `${clamped}%` }}
          transition={{ duration: reduced ? 0 : 0.7, ease: [0.16, 1, 0.3, 1] }}
        />
      </div>
    </div>
  );
}
