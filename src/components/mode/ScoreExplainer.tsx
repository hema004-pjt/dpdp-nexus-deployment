"use client";

import { useMemo, useState } from "react";
import { Calculator, ChevronDown } from "lucide-react";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Notice } from "@/components/ui/Feedback";
import { cn } from "@/lib/cn";

export interface Deduction {
  rule_id: string;
  result: string;
  severity: string;
  weight: number;
  multiplier: number;
  deduction: number;
  explanation: string;
  evidence_ids: string[];
  confidence: number;
}

export interface CategoryScoreRow {
  category: string;
  assessed: boolean;
  score: number | null;
  applicable_weight: number;
  deducted_weight: number;
  counts: Record<string, number>;
  mean_confidence: number | null;
  deductions: Deduction[];
}

export interface ScorePayload {
  score: number | null;
  band: string;
  coverage: number;
  mean_confidence: number | null;
  categories: CategoryScoreRow[];
  insufficient_evidence_rules: string[];
  requires_human_review: string[];
  note: string;
}

/**
 * "How was this score calculated?"
 *
 * No number in this product is allowed to be unexplained. This dialog walks
 * from the headline figure down to the individual rule, its weight, the
 * multiplier its result carries, and the evidence behind it.
 */
export function ScoreExplainer({ score, trigger }: { score: ScorePayload; trigger?: React.ReactNode }) {
  const [open, setOpen] = useState(false);
  const [expanded, setExpanded] = useState<string | null>(null);

  const assessed = useMemo(
    () => score.categories.filter((c) => c.assessed && c.score !== null),
    [score.categories],
  );

  return (
    <>
      <span onClick={() => setOpen(true)} className="cursor-pointer">
        {trigger ?? (
          <Button size="sm" variant="ghost" iconLeft={<Calculator className="h-3.5 w-3.5" />}>
            How was this calculated?
          </Button>
        )}
      </span>

      <Dialog
        open={open}
        onClose={() => setOpen(false)}
        title="How this score was calculated"
        description="Every deduction traces to one rule, its weight, and the evidence behind it."
        size="xl"
        footer={
          <Button variant="secondary" onClick={() => setOpen(false)}>
            Close
          </Button>
        }
      >
        <div className="space-y-5">
          <Notice tone="info">{score.note}</Notice>

          <div className="rounded-lg border border-line bg-subtle p-4">
            <p className="text-eyebrow">The headline figure</p>
            <p className="mt-1 text-sm leading-relaxed text-ink">
              {score.score === null ? (
                "No category had an applicable rule, so no score was produced. That is reported as not assessed rather than as zero."
              ) : (
                <>
                  <span className="tabular font-display text-2xl font-semibold">
                    {Math.round(score.score)}
                  </span>{" "}
                  is the weighted mean of {assessed.length} assessed{" "}
                  {assessed.length === 1 ? "category" : "categories"}, using the fixed category
                  weights below. Coverage is {Math.round(score.coverage * 100)}% — categories with
                  no applicable rule are excluded rather than counted as perfect.
                </>
              )}
            </p>
            {score.mean_confidence !== null ? (
              <p className="mt-2 text-xs leading-relaxed text-ink-secondary">
                Mean agent confidence is {score.mean_confidence.toFixed(2)}. Confidence is reported
                separately and is never folded into the score: a finding can be high severity and
                low confidence at the same time.
              </p>
            ) : null}
          </div>

          <div className="space-y-2">
            {score.categories.map((category) => {
              const isOpen = expanded === category.category;
              return (
                <div key={category.category} className="rounded-lg border border-line bg-surface">
                  <button
                    type="button"
                    onClick={() => setExpanded(isOpen ? null : category.category)}
                    aria-expanded={isOpen}
                    className="flex w-full items-center gap-3 px-4 py-3 text-left"
                  >
                    <ChevronDown
                      aria-hidden
                      className={cn(
                        "h-4 w-4 shrink-0 text-ink-tertiary transition-transform",
                        isOpen && "rotate-180",
                      )}
                    />
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium capitalize text-ink">
                        {category.category.replace(/_/g, " ")}
                      </span>
                      <span className="mt-0.5 block text-xs text-ink-tertiary">
                        {category.assessed
                          ? `${category.counts.pass} pass · ${category.counts.fail} gap · ` +
                            `${category.counts.review} review · ` +
                            `${category.counts.insufficient_evidence} insufficient evidence`
                          : "No applicable rule — not assessed"}
                      </span>
                    </span>
                    <span className="tabular shrink-0 text-sm font-semibold text-ink">
                      {category.score === null ? "—" : Math.round(category.score)}
                    </span>
                  </button>

                  {isOpen ? (
                    <div className="border-t border-line-subtle px-4 py-3">
                      {category.assessed ? (
                        <p className="mb-3 text-xs leading-relaxed text-ink-secondary">
                          {category.deducted_weight.toFixed(1)} of{" "}
                          {category.applicable_weight.toFixed(1)} applicable weight was deducted,
                          giving {Math.round(category.score ?? 0)}/100.
                        </p>
                      ) : null}

                      {category.deductions.length === 0 ? (
                        <p className="text-xs text-ink-tertiary">
                          No deductions. Every applicable rule in this category passed.
                        </p>
                      ) : (
                        <ul className="space-y-2">
                          {category.deductions.map((d) => (
                            <li key={d.rule_id} className="rounded-md border border-line bg-subtle p-3">
                              <div className="flex flex-wrap items-center justify-between gap-2">
                                <span className="font-mono text-2xs text-ink-tertiary">
                                  {d.rule_id}
                                </span>
                                <span className="flex items-center gap-1.5">
                                  <Badge
                                    tone={
                                      d.result === "FAIL"
                                        ? "critical"
                                        : d.result === "REVIEW"
                                          ? "medium"
                                          : "evidence"
                                    }
                                  >
                                    {d.result.replace(/_/g, " ")}
                                  </Badge>
                                  <span className="tabular text-2xs text-ink-tertiary">
                                    −{d.deduction.toFixed(1)}
                                  </span>
                                </span>
                              </div>
                              <p className="mt-1.5 text-xs leading-relaxed text-ink">
                                {d.explanation}
                              </p>
                              <p className="tabular mt-1.5 text-2xs text-ink-tertiary">
                                weight {d.weight} × {d.multiplier} = {d.deduction.toFixed(1)} ·
                                confidence {d.confidence.toFixed(2)}
                                {d.evidence_ids.length
                                  ? ` · evidence ${d.evidence_ids.join(", ")}`
                                  : " · no evidence linked"}
                              </p>
                            </li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ) : null}
                </div>
              );
            })}
          </div>

          {score.insufficient_evidence_rules.length ? (
            <Notice tone="warning" title="Rules that could not be evaluated">
              {score.insufficient_evidence_rules.length} rule(s) reported insufficient evidence.
              These are not failures — the assessment could not observe enough to decide either
              way, and they deduct only a small fraction of their weight:{" "}
              <span className="font-mono text-2xs">
                {score.insufficient_evidence_rules.join(", ")}
              </span>
            </Notice>
          ) : null}

          {score.requires_human_review.length ? (
            <Notice tone="info" title="Requires human review">
              {score.requires_human_review.length} evaluation(s) involve a judgement the system
              should not make alone.
            </Notice>
          ) : null}
        </div>
      </Dialog>
    </>
  );
}
