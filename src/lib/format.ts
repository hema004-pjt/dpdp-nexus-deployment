import type {
  AgentId,
  ConsentMode,
  FindingCategory,
  RemediationStage,
  RiskBand,
  RightsRequestKind,
  RuleResult,
  Severity,
  ThirdPartyCategory,
} from "@/types";

const RELATIVE_UNITS: [Intl.RelativeTimeFormatUnit, number][] = [
  ["year", 31536000000],
  ["month", 2592000000],
  ["week", 604800000],
  ["day", 86400000],
  ["hour", 3600000],
  ["minute", 60000],
];

/** "3 days ago" — computed against a fixed demo clock for stability. */
export function relativeTime(iso: string, now = DEMO_NOW): string {
  const diff = new Date(iso).getTime() - new Date(now).getTime();
  const rtf = new Intl.RelativeTimeFormat("en-IN", { numeric: "auto" });
  for (const [unit, ms] of RELATIVE_UNITS) {
    if (Math.abs(diff) >= ms) return rtf.format(Math.round(diff / ms), unit);
  }
  return rtf.format(Math.round(diff / 1000), "second");
}

/** The demo dataset is anchored to a fixed instant so nothing drifts. */
export const DEMO_NOW = "2026-07-28T09:20:00+05:30";

export function formatDate(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(iso));
}

export function formatDateTime(iso: string): string {
  return new Intl.DateTimeFormat("en-IN", {
    day: "2-digit",
    month: "short",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    hour12: true,
  }).format(new Date(iso));
}

export function formatNumber(value: number): string {
  return new Intl.NumberFormat("en-IN").format(value);
}

export function formatPercent(value: number, digits = 0): string {
  return `${value.toFixed(digits)}%`;
}

export function titleCase(input: string): string {
  return input
    .replace(/[_-]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase());
}

export function initialsOf(name: string): string {
  return name
    .split(/\s+/)
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0]?.toUpperCase() ?? "")
    .join("");
}

/* --- domain label maps ------------------------------------------- */

export const SEVERITY_LABEL: Record<Severity, string> = {
  critical: "Critical",
  high: "High",
  medium: "Medium",
  low: "Low",
  info: "Informational",
};

export const BAND_LABEL: Record<RiskBand, string> = {
  critical: "Critical Risk",
  high: "Elevated Risk",
  moderate: "Moderate Risk",
  low: "Low Risk",
  minimal: "Minimal Risk",
};

export const CATEGORY_LABEL: Record<FindingCategory, string> = {
  consent: "Consent",
  transparency: "Transparency",
  rights: "Rights",
  retention: "Retention",
  security: "Security",
  children: "Children",
  grievance: "Grievance",
  third_parties: "Third Parties",
  interface_fairness: "Interface Fairness",
};

export const AGENT_LABEL: Record<AgentId, string> = {
  crawler: "Crawler",
  evidence: "Evidence",
  notice: "Notice",
  consent: "Consent",
  rights: "Rights",
  retention: "Retention",
  security: "Security",
  children: "Children",
  grievance: "Grievance",
  third_party: "Third Party",
  ux: "Interface",
};

export const RULE_RESULT_LABEL: Record<RuleResult, string> = {
  pass: "Pass",
  review: "Requires Review",
  fail: "Potential Gap",
  not_applicable: "Not Applicable",
  insufficient_evidence: "Insufficient Evidence",
};

export const STAGE_LABEL: Record<RemediationStage, string> = {
  detected: "Detected",
  assigned: "Assigned",
  in_progress: "In Progress",
  review: "Review",
  verified: "Verified",
  closed: "Closed",
};

export const CONSENT_MODE_LABEL: Record<ConsentMode, string> = {
  before_interaction: "Before Interaction",
  reject_optional: "Reject Optional",
  accept_selected: "Accept Selected",
  accept_all: "Accept All",
};

export const THIRD_PARTY_LABEL: Record<ThirdPartyCategory, string> = {
  analytics: "Analytics",
  advertising: "Advertising",
  payment: "Payment",
  authentication: "Authentication",
  support: "Support",
  cdn: "CDN",
  social: "Social",
  cloud: "Cloud",
};

export const RIGHTS_KIND_LABEL: Record<RightsRequestKind, string> = {
  access: "Access-Related",
  correction: "Correction",
  erasure: "Erasure",
  grievance: "Grievance",
  nomination: "Nomination",
};
