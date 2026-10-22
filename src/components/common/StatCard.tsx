"use client";

import type { ReactNode } from "react";
import { motion } from "framer-motion";
import { ArrowDownRight, ArrowUpRight, Minus } from "lucide-react";
import { useCountUp } from "@/hooks/useCountUp";
import { cn } from "@/lib/cn";

export function StatCard({
  label,
  value,
  suffix,
  delta,
  tone = "neutral",
  hint,
  icon,
  onClick,
  active,
}: {
  label: string;
  value: number;
  suffix?: string;
  delta?: number;
  tone?: "neutral" | "critical" | "high" | "medium" | "low" | "success";
  hint?: string;
  icon?: ReactNode;
  onClick?: () => void;
  active?: boolean;
}) {
  const animated = useCountUp(value, 800);
  const accent = {
    neutral: "text-ink",
    critical: "text-risk-critical",
    high: "text-risk-high",
    medium: "text-risk-medium",
    low: "text-risk-low",
    success: "text-risk-resolved",
  }[tone];

  const content = (
    <>
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-medium text-ink-secondary">{label}</span>
        {icon ? <span className="text-ink-tertiary">{icon}</span> : null}
      </div>
      <div className="flex items-end gap-2">
        <motion.span className={cn("tabular font-display text-3xl font-semibold leading-none", accent)}>
          {animated}
          {suffix}
        </motion.span>
        {typeof delta === "number" ? (
          <span
            className={cn(
              "tabular mb-1 inline-flex items-center gap-0.5 text-xs font-medium",
              delta > 0 ? "text-risk-resolved" : delta < 0 ? "text-risk-high" : "text-ink-tertiary",
            )}
          >
            {delta > 0 ? (
              <ArrowUpRight className="h-3.5 w-3.5" aria-hidden />
            ) : delta < 0 ? (
              <ArrowDownRight className="h-3.5 w-3.5" aria-hidden />
            ) : (
              <Minus className="h-3.5 w-3.5" aria-hidden />
            )}
            {Math.abs(delta)}
          </span>
        ) : null}
      </div>
      {hint ? <p className="text-xs leading-relaxed text-ink-tertiary">{hint}</p> : null}
    </>
  );

  const shell = cn(
    "flex w-full flex-col justify-between gap-3 rounded-lg border bg-surface p-4 text-left transition-all duration-base",
    onClick && "hover:-translate-y-0.5 hover:shadow-md",
    active ? "border-burnt shadow-md" : "border-line",
  );

  if (onClick) {
    return (
      <button type="button" onClick={onClick} aria-pressed={active} className={shell}>
        {content}
      </button>
    );
  }

  return <div className={shell}>{content}</div>;
}
