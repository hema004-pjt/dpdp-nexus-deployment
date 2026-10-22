"use client";

import { useMemo } from "react";
import Link from "next/link";
import { ClipboardCheck, Plus } from "lucide-react";
import { ModeTag } from "@/components/mode/ModeBanner";
import { FilterBar } from "@/components/common/FilterBar";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, SkeletonBlock } from "@/components/ui/Feedback";
import { Table, TableCaption, TableWrap, Td, Th, Tr } from "@/components/ui/Table";
import { routes } from "@/config/routes";
import { useFilters, matchesQuery } from "@/hooks/useFilters";
import { useService } from "@/hooks/useService";
import { BAND_LABEL, formatDateTime, titleCase } from "@/lib/format";
import { bandTone } from "@/lib/risk";
import type { BadgeTone } from "@/components/ui/Badge";
import type { RiskBand } from "@/types";
import { listAssessments } from "@/services/assessmentService";

function badgeToneFor(band: RiskBand): BadgeTone {
  const tone = bandTone(band);
  return tone === "info" ? "success" : tone;
}

export function AssessmentList() {
  const { data, loading } = useService(() => listAssessments(), []);
  const { filters, query, setQuery, setFilter, clear, activeCount } = useFilters({
    depth: "all",
    state: "all",
  });

  const rows = useMemo(() => {
    return (data ?? []).filter((assessment) => {
      if (filters.depth !== "all" && assessment.depth !== filters.depth) return false;
      if (filters.state !== "all" && assessment.state !== filters.state) return false;
      return matchesQuery(query, assessment.label, assessment.targetUrl, assessment.requestedBy);
    });
  }, [data, filters, query]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Assess"
        title="Assessments"
        description="Every assessment run against the monitored estate, with scope, depth and outcome."
        meta={<ModeTag />}
        actions={
          <Link href={routes.websiteIntelligence}>
            <Button iconLeft={<Plus className="h-4 w-4" />}>New assessment</Button>
          </Link>
        }
      />

      <FilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder="Search by label, URL or requester…"
        values={filters}
        onFilterChange={setFilter}
        onClear={clear}
        activeCount={activeCount}
        resultLabel={`${rows.length} of ${data?.length ?? 0}`}
        definitions={[
          {
            key: "depth",
            label: "Depth",
            options: [
              { value: "all", label: "All depths" },
              { value: "quick", label: "Quick scan" },
              { value: "standard", label: "Standard" },
              { value: "deep", label: "Deep" },
            ],
          },
          {
            key: "state",
            label: "State",
            options: [
              { value: "all", label: "All states" },
              { value: "completed", label: "Completed" },
              { value: "running", label: "Running" },
              { value: "queued", label: "Queued" },
            ],
          },
        ]}
      />

      {loading ? (
        <SkeletonBlock rows={6} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<ClipboardCheck className="h-6 w-6" />}
          title="No assessments match those filters"
          description="Clear the filters, or start a new assessment from Website Intelligence."
          action={
            <Button size="sm" variant="secondary" onClick={clear}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <TableWrap>
          <Table>
            <TableCaption>Assessments with scope, outcome and evidence counts</TableCaption>
            <thead>
              <tr>
                <Th>Assessment</Th>
                <Th>Source</Th>
                <Th>Depth</Th>
                <Th>Completed</Th>
                <Th className="text-right">Pages</Th>
                <Th className="text-right">Findings</Th>
                <Th className="text-right">Evidence</Th>
                <Th className="text-right">Score</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((assessment) => (
                <Tr key={assessment.id}>
                  <Td>
                    <Link
                      href={routes.assessment(assessment.id)}
                      className="font-medium text-ink hover:underline"
                    >
                      {assessment.label}
                    </Link>
                    <span className="mt-0.5 block font-mono text-2xs text-ink-tertiary">
                      {assessment.targetUrl}
                    </span>
                  </Td>
                  <Td>
                    <Badge tone={assessment.source === "live" ? "success" : "neutral"}>
                      {assessment.source === "live" ? "Live crawl" : "Demo"}
                    </Badge>
                  </Td>
                  <Td>
                    <Badge tone="neutral">{titleCase(assessment.depth)}</Badge>
                  </Td>
                  <Td className="tabular whitespace-nowrap text-xs">
                    {assessment.completedAt ? formatDateTime(assessment.completedAt) : "—"}
                  </Td>
                  <Td className="tabular text-right">{assessment.pagesDiscovered}</Td>
                  <Td className="tabular text-right">{assessment.findingsCount}</Td>
                  <Td className="tabular text-right">{assessment.evidenceCount}</Td>
                  <Td className="text-right">
                    <Badge tone={badgeToneFor(assessment.band)}>
                      {assessment.score} · {BAND_LABEL[assessment.band]}
                    </Badge>
                  </Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      )}
    </div>
  );
}
