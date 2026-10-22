import { Activity, FlaskConical } from "lucide-react";
import { cn } from "@/lib/cn";

/**
 * LiveBadge - Shows that data is sourced from the live backend engine.
 * Replaces the previous DemoBadge that labeled all screens as demo-only.
 */
export function DemoBadge({
  className,
  label = "Live Assessment",
  compact = false,
}: {
  className?: string;
  label?: string;
  compact?: boolean;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-emerald-500/40 bg-emerald-500/12 font-semibold uppercase tracking-[0.1em] text-emerald-600 dark:text-emerald-400",
        compact ? "px-2 py-0.5 text-2xs" : "px-2.5 py-1 text-2xs",
        className,
      )}
    >
      <Activity aria-hidden className="h-3 w-3" />
      {label}
    </span>
  );
}

/**
 * ResearchBadge - For screens that display historical or reference data.
 */
export function ResearchBadge({ className, label = "Reference Data" }: { className?: string; label?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-blue-500/40 bg-blue-500/10 px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.1em] text-blue-600 dark:text-blue-400",
        className,
      )}
    >
      <FlaskConical aria-hidden className="h-3 w-3" />
      {label}
    </span>
  );
}

export function AiDraftBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-ai/30 bg-ai/10 px-2.5 py-1 text-2xs font-semibold uppercase tracking-[0.1em] text-ai",
        className,
      )}
    >
      AI-assisted draft — human review recommended
    </span>
  );
}
