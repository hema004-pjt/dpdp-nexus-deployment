"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { cn } from "@/lib/cn";

export interface TimelineItem {
  id: string;
  at: string;
  title: string;
  detail?: ReactNode;
  tone?: "neutral" | "critical" | "high" | "medium" | "low" | "success";
  trailing?: ReactNode;
}

const DOT: Record<string, string> = {
  neutral: "bg-risk-none",
  critical: "bg-risk-critical",
  high: "bg-risk-high",
  medium: "bg-risk-medium",
  low: "bg-risk-low",
  success: "bg-risk-resolved",
};

export function TimelineTrack({
  items,
  className,
}: {
  items: TimelineItem[];
  className?: string;
}) {
  const reduced = useReducedMotionSafe();

  return (
    <ol className={cn("relative space-y-0", className)}>
      <span
        aria-hidden
        className="absolute bottom-3 left-[7px] top-3 w-px bg-line"
      />
      {items.map((item, index) => (
        <motion.li
          key={item.id}
          className="relative flex gap-4 pb-5 pl-6 last:pb-0"
          initial={reduced ? false : { opacity: 0, x: -6 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: reduced ? 0 : 0.3, delay: reduced ? 0 : index * 0.04 }}
        >
          <span
            aria-hidden
            className={cn(
              "absolute left-0 top-1.5 h-3.5 w-3.5 rounded-full border-2 border-surface",
              DOT[item.tone ?? "neutral"],
            )}
          />
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-baseline justify-between gap-2">
              <p className="text-sm font-medium text-ink">{item.title}</p>
              <span className="tabular shrink-0 text-xs text-ink-tertiary">{item.at}</span>
            </div>
            {item.detail ? (
              <div className="mt-1 text-xs leading-relaxed text-ink-secondary">{item.detail}</div>
            ) : null}
            {item.trailing ? <div className="mt-2">{item.trailing}</div> : null}
          </div>
        </motion.li>
      ))}
    </ol>
  );
}
