"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { Download, FileSearch } from "lucide-react";
import { ModeTag } from "@/components/mode/ModeBanner";
import { FilterBar } from "@/components/common/FilterBar";
import { KeyValue } from "@/components/common/KeyValue";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfidencePill } from "@/components/common/Pills";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SidePanel } from "@/components/ui/Dialog";
import { EmptyState, SkeletonBlock } from "@/components/ui/Feedback";
import { Table, TableCaption, TableWrap, Td, Th, Tr } from "@/components/ui/Table";
import { routes } from "@/config/routes";
import { matchesQuery, useFilters } from "@/hooks/useFilters";
import { useService } from "@/hooks/useService";
import { downloadTextFile, toCsv } from "@/lib/download";
import { AGENT_LABEL, formatDateTime } from "@/lib/format";
import { listEvidence } from "@/services/evidenceService";
import type { Evidence } from "@/types";

const TYPE_LABEL: Record<Evidence["type"], string> = {
  screenshot: "Screenshot",
  page_snapshot: "Page snapshot",
  policy_excerpt: "Policy excerpt",
  form: "Form",
  consent_observation: "Consent observation",
  network_observation: "Network observation",
  agent_output: "Agent output",
  rule_evaluation: "Rule evaluation",
};

export function EvidenceVault() {
  const { data, loading } = useService(() => listEvidence(), []);
  const [selected, setSelected] = useState<Evidence | null>(null);
  const { filters, query, setQuery, setFilter, clear, activeCount } = useFilters({
    type: "all",
    agent: "all",
  });

  const rows = useMemo(() => {
    return (data ?? []).filter((item) => {
      if (filters.type !== "all" && item.type !== filters.type) return false;
      if (filters.agent !== "all" && item.agentId !== filters.agent) return false;
      return matchesQuery(query, item.id, item.title, item.url, item.excerpt);
    });
  }, [data, filters, query]);

  const exportCsv = () =>
    downloadTextFile(
      "nexus-evidence.csv",
      toCsv(
        rows.map((item) => ({
          id: item.id,
          type: item.type,
          title: item.title,
          url: item.url,
          capturedAt: item.capturedAt,
          agent: item.agentId,
          findings: item.findingIds.join(" "),
          confidence: item.confidence,
          hash: item.hash,
        })),
      ),
      "text/csv",
    );

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Intelligence"
        title="Evidence Vault"
        description="Every artefact captured during assessment, hashed and timestamped, linked to the findings and rules that depend on it."
        meta={
          <>
            <ModeTag />
            <Badge tone="evidence">{data?.length ?? 0} artefacts</Badge>
          </>
        }
        actions={
          <Button variant="secondary" onClick={exportCsv} iconLeft={<Download className="h-4 w-4" />}>
            Export register
          </Button>
        }
      />

      <FilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder="Search by identifier, title, URL or excerpt…"
        values={filters}
        onFilterChange={setFilter}
        onClear={clear}
        activeCount={activeCount}
        resultLabel={`${rows.length} of ${data?.length ?? 0}`}
        definitions={[
          {
            key: "type",
            label: "Evidence type",
            options: [
              { value: "all", label: "All types" },
              ...Object.entries(TYPE_LABEL).map(([value, label]) => ({ value, label })),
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
        ]}
      />

      {loading ? (
        <SkeletonBlock rows={8} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<FileSearch className="h-6 w-6" />}
          title="No evidence matches those filters"
          action={
            <Button size="sm" variant="secondary" onClick={clear}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <TableWrap>
          <Table>
            <TableCaption>Evidence register with identifier, type, source and linkage</TableCaption>
            <thead>
              <tr>
                <Th>Evidence ID</Th>
                <Th>Type</Th>
                <Th>Source URL</Th>
                <Th>Captured</Th>
                <Th>Agent</Th>
                <Th>Findings</Th>
                <Th className="text-right">Confidence</Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((item) => (
                <Tr key={item.id} selected={selected?.id === item.id}>
                  <Td>
                    <button
                      type="button"
                      onClick={() => setSelected(item)}
                      className="text-left font-mono text-xs font-medium text-ink hover:underline"
                    >
                      {item.id}
                    </button>
                    <span className="mt-0.5 block text-xs text-ink-secondary">{item.title}</span>
                  </Td>
                  <Td>
                    <Badge tone="evidence">{TYPE_LABEL[item.type]}</Badge>
                  </Td>
                  <Td className="max-w-[220px] truncate font-mono text-2xs">{item.url}</Td>
                  <Td className="tabular whitespace-nowrap text-xs">{formatDateTime(item.capturedAt)}</Td>
                  <Td className="text-xs">{AGENT_LABEL[item.agentId]}</Td>
                  <Td className="font-mono text-2xs">{item.findingIds.join(", ") || "—"}</Td>
                  <Td className="tabular text-right text-xs">{item.confidence.toFixed(2)}</Td>
                </Tr>
              ))}
            </tbody>
          </Table>
        </TableWrap>
      )}

      <SidePanel
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        eyebrow="Evidence"
        title={selected?.title ?? ""}
        footer={
          <Link href={routes.findings}>
            <Button size="sm" variant="secondary">
              Related findings
            </Button>
          </Link>
        }
      >
        {selected ? (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <Badge tone="evidence">{TYPE_LABEL[selected.type]}</Badge>
              <ConfidencePill value={selected.confidence} />
            </div>
            <KeyValue
              items={[
                { label: "Evidence ID", value: <span className="font-mono">{selected.id}</span> },
                { label: "Source URL", value: <span className="font-mono text-xs">{selected.url}</span> },
                { label: "Captured", value: formatDateTime(selected.capturedAt) },
                { label: "Assessment", value: selected.assessmentId },
                { label: "Agent", value: AGENT_LABEL[selected.agentId] },
                { label: "Integrity hash", value: <span className="font-mono text-xs">{selected.hash}</span> },
                { label: "Reviewed by", value: selected.reviewedBy ?? "Not yet reviewed" },
              ]}
            />
            <div>
              <p className="text-eyebrow mb-2">Captured content</p>
              <pre className="scrollbar-slim overflow-x-auto whitespace-pre-wrap rounded-md border border-line bg-sunken p-3 font-mono text-2xs leading-relaxed text-ink">
                {selected.excerpt}
              </pre>
            </div>
            <div>
              <p className="text-eyebrow mb-2">Linked findings</p>
              {selected.findingIds.length === 0 ? (
                <p className="text-xs text-ink-tertiary">Not linked to a finding.</p>
              ) : (
                <ul className="flex flex-wrap gap-1.5">
                  {selected.findingIds.map((id) => (
                    <li key={id}>
                      <Link
                        href={routes.finding(id)}
                        className="rounded border border-line bg-subtle px-2 py-1 font-mono text-2xs text-ink-secondary hover:border-line-strong hover:text-ink"
                      >
                        {id}
                      </Link>
                    </li>
                  ))}
                </ul>
              )}
            </div>
          </div>
        ) : null}
      </SidePanel>
    </div>
  );
}
