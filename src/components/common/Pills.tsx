import { Badge } from "@/components/ui/Badge";
import type { BadgeTone } from "@/components/ui/Badge";
import {
  RULE_RESULT_LABEL,
  SEVERITY_LABEL,
  STAGE_LABEL,
  titleCase,
} from "@/lib/format";
import { confidenceLevel } from "@/lib/risk";
import type { FindingStatus, RemediationStage, RuleResult, Severity } from "@/types";
import { cn } from "@/lib/cn";

const SEVERITY_TONE: Record<Severity, BadgeTone> = {
  critical: "critical",
  high: "high",
  medium: "medium",
  low: "low",
  info: "neutral",
};

export function SeverityPill({ severity }: { severity: Severity }) {
  return (
    <Badge tone={SEVERITY_TONE[severity]} dot>
      {SEVERITY_LABEL[severity]}
    </Badge>
  );
}

const RESULT_TONE: Record<RuleResult, BadgeTone> = {
  pass: "success",
  review: "medium",
  fail: "critical",
  not_applicable: "neutral",
  insufficient_evidence: "evidence",
};

export function RuleResultPill({ result }: { result: RuleResult }) {
  return <Badge tone={RESULT_TONE[result]}>{RULE_RESULT_LABEL[result]}</Badge>;
}

const STATUS_TONE: Record<FindingStatus, BadgeTone> = {
  open: "high",
  review: "medium",
  assigned: "neutral",
  in_progress: "ai",
  verified: "success",
  closed: "success",
  accepted_risk: "evidence",
};

export function StatusPill({ status }: { status: FindingStatus }) {
  return <Badge tone={STATUS_TONE[status]}>{titleCase(status)}</Badge>;
}

export function StagePill({ stage }: { stage: RemediationStage }) {
  const tone: BadgeTone =
    stage === "verified" || stage === "closed"
      ? "success"
      : stage === "in_progress"
        ? "ai"
        : stage === "review"
          ? "medium"
          : "neutral";
  return <Badge tone={tone}>{STAGE_LABEL[stage]}</Badge>;
}

/** Confidence is always shown as a number *and* a level — never colour alone. */
export function ConfidencePill({ value, className }: { value: number; className?: string }) {
  const level = confidenceLevel(value);
  const tone: BadgeTone = level === "high" ? "success" : level === "medium" ? "medium" : "high";
  return (
    <Badge tone={tone} className={cn("tabular", className)}>
      {`Confidence ${value.toFixed(2)} · ${level}`}
    </Badge>
  );
}

export function ReviewPill({ required }: { required: boolean }) {
  if (!required) return null;
  return <Badge tone="evidence">Requires Review</Badge>;
}
