import type { ReactNode } from "react";
import { cn } from "@/lib/cn";

export type BadgeTone =
  | "neutral"
  | "critical"
  | "high"
  | "medium"
  | "low"
  | "success"
  | "ai"
  | "evidence";

const TONES: Record<BadgeTone, string> = {
  neutral: "bg-subtle text-ink-secondary border-line",
  critical: "bg-risk-critical/10 text-risk-critical border-risk-critical/25",
  high: "bg-risk-high/10 text-risk-high border-risk-high/25",
  medium: "bg-risk-medium/12 text-risk-medium border-risk-medium/25",
  low: "bg-risk-low/12 text-risk-low border-risk-low/25",
  success: "bg-risk-resolved/10 text-risk-resolved border-risk-resolved/25",
  ai: "bg-ai/10 text-ai border-ai/25",
  evidence: "bg-evidence/10 text-evidence border-evidence/25",
};

export function Badge({
  children,
  tone = "neutral",
  className,
  dot,
  icon,
}: {
  children: ReactNode;
  tone?: BadgeTone;
  className?: string;
  dot?: boolean;
  icon?: ReactNode;
}) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border px-2 py-0.5 text-2xs font-semibold uppercase tracking-[0.08em]",
        TONES[tone],
        className,
      )}
    >
      {dot ? <span aria-hidden className="h-1.5 w-1.5 rounded-full bg-current" /> : null}
      {icon}
      {children}
    </span>
  );
}
