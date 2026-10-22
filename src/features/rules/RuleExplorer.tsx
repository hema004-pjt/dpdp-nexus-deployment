"use client";

import { useMemo, useState } from "react";
import { Scale } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { Disclosure } from "@/components/common/Disclosure";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfidencePill, RuleResultPill } from "@/components/common/Pills";
import { Badge } from "@/components/ui/Badge";
import { Card, CardHeader } from "@/components/ui/Card";
import { EmptyState, Notice, SkeletonBlock } from "@/components/ui/Feedback";
import { Segmented } from "@/components/ui/Segmented";
import { useService } from "@/hooks/useService";
import { CATEGORY_LABEL, formatDateTime, RULE_RESULT_LABEL, titleCase } from "@/lib/format";
import { resolveEvidence } from "@/services/evidenceService";
import { listFrameworks, listRequirements, listRules } from "@/services/ruleService";
import type { RuleResult } from "@/types";

type ResultFilter = "all" | RuleResult;

export function RuleExplorer() {
  const frameworks = useService(() => listFrameworks(), []);
  const requirements = useService(() => listRequirements(), []);
  const rules = useService(() => listRules(), []);
  const [frameworkId, setFrameworkId] = useState<string>("fw_dpdp");
  const [resultFilter, setResultFilter] = useState<ResultFilter>("all");

  const requirementList = useMemo(
    () => (requirements.data ?? []).filter((requirement) => requirement.frameworkId === frameworkId),
    [requirements.data, frameworkId],
  );

  const ruleList = useMemo(() => rules.data ?? [], [rules.data]);

  const counts = useMemo(() => {
    const base: Record<RuleResult, number> = {
      pass: 0,
      review: 0,
      fail: 0,
      not_applicable: 0,
      insufficient_evidence: 0,
    };
    ruleList.forEach((rule) => {
      base[rule.result] += 1;
    });
    return base;
  }, [ruleList]);

  if (frameworks.loading || requirements.loading || rules.loading) {
    return <SkeletonBlock rows={10} />;
  }

  const framework = (frameworks.data ?? []).find((item) => item.id === frameworkId);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Intelligence"
        title="Rule Explorer"
        description="Framework → requirement → rule → test → evidence → result. Every evaluation declares its method and what it expected to see."
        meta={<DemoBadge />}
      />

      <Notice tone="warning" title="Reference summaries only">
        {framework?.disclaimer}
      </Notice>

      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Framework"
          value={frameworkId}
          onChange={setFrameworkId}
          options={(frameworks.data ?? []).map((item) => ({
            value: item.id,
            label: item.id === "fw_dpdp" ? "DPDP Act, 2023" : "Nexus reference",
          }))}
        />
        <div className="flex flex-wrap gap-1.5">
          {(Object.keys(counts) as RuleResult[]).map((result) => (
            <button
              key={result}
              type="button"
              onClick={() => setResultFilter(resultFilter === result ? "all" : result)}
              aria-pressed={resultFilter === result}
              className="rounded-full border border-line bg-surface px-2.5 py-1 text-2xs font-medium text-ink-secondary transition-colors hover:border-line-strong"
            >
              {RULE_RESULT_LABEL[result]} · {counts[result]}
            </button>
          ))}
        </div>
      </div>

      {framework ? (
        <Card>
          <CardHeader
            title={framework.name}
            description={framework.description}
            icon={<Scale className="h-4 w-4" />}
            actions={<Badge tone="neutral">{framework.jurisdiction}</Badge>}
          />
        </Card>
      ) : null}

      {requirementList.length === 0 ? (
        <EmptyState title="No requirements in this framework" />
      ) : (
        <div className="space-y-3">
          {requirementList.map((requirement) => {
            const relatedRules = ruleList.filter(
              (rule) =>
                rule.requirementId === requirement.id &&
                (resultFilter === "all" || rule.result === resultFilter),
            );
            if (resultFilter !== "all" && relatedRules.length === 0) return null;

            return (
              <Disclosure
                key={requirement.id}
                title={requirement.title}
                subtitle={`${requirement.reference} · ${CATEGORY_LABEL[requirement.category]} · ${relatedRules.length} rule${relatedRules.length === 1 ? "" : "s"}`}
                trailing={
                  <div className="flex flex-wrap justify-end gap-1">
                    {relatedRules.map((rule) => (
                      <span
                        key={rule.id}
                        aria-hidden
                        className={
                          rule.result === "pass"
                            ? "h-2 w-2 rounded-full bg-risk-resolved"
                            : rule.result === "fail"
                              ? "h-2 w-2 rounded-full bg-risk-critical"
                              : rule.result === "review"
                                ? "h-2 w-2 rounded-full bg-risk-medium"
                                : "h-2 w-2 rounded-full bg-line-strong"
                        }
                      />
                    ))}
                  </div>
                }
              >
                <p className="mb-4 text-sm leading-relaxed text-ink-secondary">{requirement.summary}</p>
                <div className="space-y-3">
                  {relatedRules.map((rule) => (
                    <div key={rule.id} className="rounded-md border border-line bg-subtle p-4">
                      <div className="flex flex-wrap items-start justify-between gap-3">
                        <div className="min-w-0">
                          <p className="font-mono text-2xs text-ink-tertiary">{rule.id}</p>
                          <p className="mt-0.5 text-sm font-medium text-ink">{rule.title}</p>
                        </div>
                        <div className="flex flex-wrap gap-2">
                          <RuleResultPill result={rule.result} />
                          <ConfidencePill value={rule.confidence} />
                        </div>
                      </div>

                      <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{rule.rationale}</p>

                      <div className="mt-3">
                        <p className="text-eyebrow mb-1.5">Tests</p>
                        <ol className="space-y-1.5">
                          {rule.tests.map((test, index) => (
                            <li key={test.id} className="flex gap-2 text-xs">
                              <span className="font-mono text-ink-tertiary">{index + 1}.</span>
                              <span className="min-w-0 flex-1">
                                <span className="block text-ink">{test.description}</span>
                                <span className="mt-0.5 block text-ink-tertiary">
                                  Method: {titleCase(test.method)} · Expects: {test.expectation}
                                </span>
                              </span>
                            </li>
                          ))}
                        </ol>
                      </div>

                      <div className="mt-3">
                        <p className="text-eyebrow mb-1.5">Evidence</p>
                        {rule.evidenceIds.length === 0 ? (
                          <p className="text-xs text-ink-tertiary">
                            No evidence captured for this evaluation.
                          </p>
                        ) : (
                          <ul className="flex flex-wrap gap-1.5">
                            {resolveEvidence(rule.evidenceIds).map((item) => (
                              <li
                                key={item.id}
                                className="rounded border border-line bg-surface px-2 py-1 font-mono text-2xs text-ink-secondary"
                                title={item.title}
                              >
                                {item.id}
                              </li>
                            ))}
                          </ul>
                        )}
                      </div>

                      <p className="mt-3 text-2xs text-ink-tertiary">
                        Evaluated {formatDateTime(rule.evaluatedAt)}
                      </p>
                    </div>
                  ))}
                </div>
              </Disclosure>
            );
          })}
        </div>
      )}
    </div>
  );
}
