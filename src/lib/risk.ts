import type { ConfidenceLevel, RiskBand, Severity } from "@/types";

/** Tailwind text/bg/border token trio for each severity. */
export const severityStyles: Record<
  Severity,
  { text: string; bg: string; border: string; dot: string }
> = {
  critical: {
    text: "text-risk-critical",
    bg: "bg-risk-critical/10",
    border: "border-risk-critical/30",
    dot: "bg-risk-critical",
  },
  high: {
    text: "text-risk-high",
    bg: "bg-risk-high/10",
    border: "border-risk-high/30",
    dot: "bg-risk-high",
  },
  medium: {
    text: "text-risk-medium",
    bg: "bg-risk-medium/12",
    border: "border-risk-medium/30",
    dot: "bg-risk-medium",
  },
  low: {
    text: "text-risk-low",
    bg: "bg-risk-low/12",
    border: "border-risk-low/30",
    dot: "bg-risk-low",
  },
  info: {
    text: "text-ink-secondary",
    bg: "bg-sunken",
    border: "border-line",
    dot: "bg-risk-none",
  },
};

export const severityRank: Record<Severity, number> = {
  critical: 4,
  high: 3,
  medium: 2,
  low: 1,
  info: 0,
};

export function bandFromScore(score: number): RiskBand {
  if (score < 40) return "critical";
  if (score < 60) return "high";
  if (score < 75) return "moderate";
  if (score < 88) return "low";
  return "minimal";
}

export function bandTone(band: RiskBand): Severity {
  switch (band) {
    case "critical":
      return "critical";
    case "high":
      return "high";
    case "moderate":
      return "medium";
    case "low":
      return "low";
    default:
      return "info";
  }
}

export function confidenceLevel(value: number): ConfidenceLevel {
  if (value >= 0.8) return "high";
  if (value >= 0.55) return "medium";
  return "low";
}

/**
 * Nexus never states legal conclusions. This maps an internal score
 * to the approved outward-facing vocabulary.
 */
export function assessmentPhrase(band: RiskBand): string {
  switch (band) {
    case "critical":
      return "Multiple potential compliance gaps — requires review";
    case "high":
      return "Several risk indicators — requires review";
    case "moderate":
      return "Some potential compliance gaps identified";
    case "low":
      return "Few risk indicators identified";
    default:
      return "No significant risk indicators in this automated assessment";
  }
}
