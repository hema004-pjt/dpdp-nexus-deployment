"use client";

import { useMemo } from "react";
import Link from "next/link";
import { Download, TriangleAlert } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { FilterBar } from "@/components/common/FilterBar";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfidencePill, ReviewPill, SeverityPill, StatusPill } from "@/components/common/Pills";
import { StaggerItem, StaggerList } from "@/components/common/Reveal";
import { Button } from "@/components/ui/Button";
import { EmptyState, SkeletonBlock } from "@/components/ui/Feedback";
import { routes } from "@/config/routes";
import { matchesQuery, useFilters } from "@/hooks/useFilters";
import { useService } from "@/hooks/useService";
import { downloadTextFile, toCsv } from "@/lib/download";
import { AGENT_LABEL, CATEGORY_LABEL, relativeTime } from "@/lib/format";
import { severityRank } from "@/lib/risk";
import { listFindings } from "@/services/findingService";

export function FindingsWorkspace() {
  const { data, loading } = useService(() => listFindings(), []);
  const { filters, query, setQuery, setFilter, clear, activeCount } = useFilters({
    severity: "all",
    category: "all",
    agent: "all",
    status: "all",
    confidence: "all",
  });

  const rows = useMemo(() => {
    return (data ?? [])
      .filter((finding) => {
        if (filters.severity !== "all" && finding.severity !== filters.severity) return false;
        if (filters.category !== "all" && finding.category !== filters.category) return false;
        if (filters.agent !== "all" && finding.agentId !== filters.agent) return false;
        if (filters.status !== "all" && finding.status !== filters.status) return false;
        if (filters.confidence === "high" && finding.confidence < 0.8) return false;
        if (filters.confidence === "medium" && (finding.confidence < 0.55 || finding.confidence >= 0.8))
          return false;
        if (filters.confidence === "low" && finding.confidence >= 0.55) return false;
        return matchesQuery(
          query,
          finding.title,
          finding.whatWasFound,
          finding.whereFound.join(" "),
          finding.owner,
        );
      })
      .sort((a, b) => severityRank[b.severity] - severityRank[a.severity] || b.confidence - a.confidence);
  }, [data, filters, query]);

  const exportCsv = () => {
    downloadTextFile(
      "nexus-findings.csv",
      toCsv(
        rows.map((finding) => ({
          id: finding.id,
          title: finding.title,
          severity: finding.severity,
          category: finding.category,
          agent: finding.agentId,
          status: finding.status,
          confidence: finding.confidence,
          requiresReview: finding.requiresHumanReview,
          owner: finding.owner ?? "",
          evidence: finding.evidenceIds.join(" "),
        })),
      ),
      "text/csv",
    );
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Intelligence"
        title="Findings"
        description="Every finding answers the same eight questions: what, where, why it matters, which requirement, how confident, what evidence, what to do, and whether a human must decide."
        meta={<DemoBadge />}
        actions={
          <Button variant="secondary" onClick={exportCsv} iconLeft={<Download className="h-4 w-4" />}>
            Export CSV
          </Button>
        }
      />

      <FilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder="Search findings…"
        values={filters}
        onFilterChange={setFilter}
        onClear={clear}
        activeCount={activeCount}
        resultLabel={`${rows.length} of ${data?.length ?? 0}`}
        definitions={[
          {
            key: "severity",
            label: "Severity",
            options: [
              { value: "all", label: "All severities" },
              { value: "critical", label: "Critical" },
              { value: "high", label: "High" },
              { value: "medium", label: "Medium" },
              { value: "low", label: "Low" },
            ],
          },
          {
            key: "category",
            label: "Category",
            options: [
              { value: "all", label: "All categories" },
              ...Object.entries(CATEGORY_LABEL).map(([value, label]) => ({ value, label })),
            ],
          },
          {
            key: "agent",
            label: "Agent",
            options: [
              { value: "all", label: "All agents" },
              ...Object.entries(AGENT_LABEL).map(([value, label]) => ({ value, label })),
            ],
          },
          {
            key: "status",
            label: "Status",
            options: [
              { value: "all", label: "All statuses" },
              { value: "open", label: "Open" },
              { value: "review", label: "Review" },
              { value: "assigned", label: "Assigned" },
              { value: "in_progress", label: "In progress" },
              { value: "verified", label: "Verified" },
              { value: "closed", label: "Closed" },
            ],
          },
          {
            key: "confidence",
            label: "Confidence",
            options: [
              { value: "all", label: "Any confidence" },
              { value: "high", label: "High (≥0.80)" },
              { value: "medium", label: "Medium (0.55–0.79)" },
              { value: "low", label: "Low (<0.55)" },
            ],
          },
        ]}
      />

      {loading ? (
        <SkeletonBlock rows={8} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<TriangleAlert className="h-6 w-6" />}
          title="No findings match those filters"
          description="Broaden the filters, or clear them to see all findings in this assessment."
          action={
            <Button size="sm" variant="secondary" onClick={clear}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <StaggerList className="space-y-3">
          {rows.map((finding) => (
            <StaggerItem key={finding.id}>
              <Link
                href={routes.finding(finding.id)}
                className="block rounded-lg border border-line bg-surface p-5 transition-all duration-base hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md"
              >
                <div className="flex flex-wrap items-start justify-between gap-3">
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <SeverityPill severity={finding.severity} />
                      <StatusPill status={finding.status} />
                      <ReviewPill required={finding.requiresHumanReview} />
                    </div>
                    <h2 className="mt-2.5 text-base font-semibold tracking-tight text-ink">
                      {finding.title}
                    </h2>
                    <p className="mt-1.5 line-clamp-2 text-sm leading-relaxed text-ink-secondary">
                      {finding.whatWasFound}
                    </p>
                    <div className="mt-3 flex flex-wrap items-center gap-x-4 gap-y-1 text-2xs text-ink-tertiary">
                      <span>{CATEGORY_LABEL[finding.category]}</span>
                      <span>{AGENT_LABEL[finding.agentId]} agent</span>
                      <span>{finding.evidenceIds.length} evidence items</span>
                      <span>{relativeTime(finding.detectedAt)}</span>
                      {finding.owner ? <span>Owner: {finding.owner}</span> : null}
                    </div>
                  </div>
                  <ConfidencePill value={finding.confidence} />
                </div>
              </Link>
            </StaggerItem>
          ))}
        </StaggerList>
      )}
    </div>
  );
}
