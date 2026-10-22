"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Download } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { FilterBar } from "@/components/common/FilterBar";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/Button";
import { Notice, SkeletonBlock } from "@/components/ui/Feedback";
import { Table, TableCaption, TableWrap, Td, Th, Tr } from "@/components/ui/Table";
import { routes } from "@/config/routes";
import { matchesQuery, useFilters } from "@/hooks/useFilters";
import { useService } from "@/hooks/useService";
import { downloadTextFile, toCsv } from "@/lib/download";
import { formatDateTime, RULE_RESULT_LABEL } from "@/lib/format";
import { getRequirementsSync } from "@/services/ruleService";
import { listEvidence } from "@/services/evidenceService";
import { listRules } from "@/services/ruleService";

/**
 * Evidence-first, minimal decoration, maximum traceability.
 * Deliberately the least animated screen in the product.
 */
export function AuditorView() {
  const rules = useService(() => listRules(), []);
  const evidence = useService(() => listEvidence(), []);
  const { filters, query, setQuery, setFilter, clear, activeCount } = useFilters({ result: "all" });

  const evidenceMap = useMemo(
    () => new Map((evidence.data ?? []).map((item) => [item.id, item])),
    [evidence.data],
  );

  const rows = useMemo(() => {
    return (rules.data ?? [])
      .filter((rule) => {
        if (filters.result !== "all" && rule.result !== filters.result) return false;
        return matchesQuery(query, rule.id, rule.title, rule.rationale);
      })
      .map((rule) => {
        const requirement = getRequirementsSync().find((item) => item.id === rule.requirementId);
        const reviewer = rule.evidenceIds
          .map((id) => evidenceMap.get(id)?.reviewedBy)
          .find(Boolean);
        return { rule, requirement, reviewer };
      });
  }, [rules.data, filters, query, evidenceMap]);

  if (rules.loading || evidence.loading) return <SkeletonBlock rows={10} />;

  return (
    <div className="space-y-5">
      <PageHeader
        eyebrow="Deliver"
        title="Auditor View"
        description="Rule, evidence, timestamp, decision, confidence, reviewer, history — in one table, with no decorative motion."
        meta={<DemoBadge />}
        actions={
          <Button
            variant="secondary"
            iconLeft={<Download className="h-4 w-4" />}
            onClick={() =>
              downloadTextFile(
                "nexus-audit-register.csv",
                toCsv(
                  rows.map(({ rule, requirement, reviewer }) => ({
                    ruleId: rule.id,
                    rule: rule.title,
                    requirement: requirement?.reference ?? "",
                    requirementTitle: requirement?.title ?? "",
                    result: rule.result,
                    confidence: rule.confidence,
                    evidence: rule.evidenceIds.join(" "),
                    evaluatedAt: rule.evaluatedAt,
                    reviewer: reviewer ?? "Not reviewed",
                  })),
                ),
                "text/csv",
              )
            }
          >
            Export register
          </Button>
        }
      />

      <Notice tone="info">
        Every row traces to hashed evidence in the vault. Rows marked &ldquo;Insufficient Evidence&rdquo;
        indicate the assessment could not observe enough to reach a result either way.
      </Notice>

      <FilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder="Search rules…"
        values={filters}
        onFilterChange={setFilter}
        onClear={clear}
        activeCount={activeCount}
        resultLabel={`${rows.length} of ${rules.data?.length ?? 0}`}
        definitions={[
          {
            key: "result",
            label: "Result",
            options: [
              { value: "all", label: "All results" },
              { value: "pass", label: "Pass" },
              { value: "review", label: "Requires review" },
              { value: "fail", label: "Potential gap" },
              { value: "insufficient_evidence", label: "Insufficient evidence" },
              { value: "not_applicable", label: "Not applicable" },
            ],
          },
        ]}
      />

      <TableWrap>
        <Table className="min-w-[1080px]">
          <TableCaption>Audit register of rule evaluations with evidence and reviewer</TableCaption>
          <thead>
            <tr>
              <Th>Rule</Th>
              <Th>Requirement</Th>
              <Th>Result</Th>
              <Th className="text-right">Confidence</Th>
              <Th>Evidence</Th>
              <Th>Evaluated</Th>
              <Th>Reviewer</Th>
            </tr>
          </thead>
          <tbody>
            {rows.map(({ rule, requirement, reviewer }) => (
              <Tr key={rule.id}>
                <Td>
                  <span className="block font-mono text-2xs text-ink-tertiary">{rule.id}</span>
                  <span className="mt-0.5 block text-xs font-medium text-ink">{rule.title}</span>
                </Td>
                <Td className="text-xs">
                  <span className="block text-ink-tertiary">{requirement?.reference}</span>
                  <span className="block text-ink-secondary">{requirement?.title}</span>
                </Td>
                <Td className="text-xs font-medium text-ink">{RULE_RESULT_LABEL[rule.result]}</Td>
                <Td className="tabular text-right text-xs">{rule.confidence.toFixed(2)}</Td>
                <Td className="font-mono text-2xs">
                  {rule.evidenceIds.length === 0 ? (
                    <span className="text-ink-tertiary">none</span>
                  ) : (
                    <Link href={routes.evidence} className="underline">
                      {rule.evidenceIds.join(", ")}
                    </Link>
                  )}
                </Td>
                <Td className="tabular whitespace-nowrap text-2xs">
                  {formatDateTime(rule.evaluatedAt)}
                </Td>
                <Td className="text-xs">{reviewer ?? "Not reviewed"}</Td>
              </Tr>
            ))}
          </tbody>
        </Table>
      </TableWrap>
    </div>
  );
}
