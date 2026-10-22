"use client";

import { useMemo, useState } from "react";
import { Database, Download } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { FilterBar } from "@/components/common/FilterBar";
import { PageHeader } from "@/components/common/PageHeader";
import { SeverityPill } from "@/components/common/Pills";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { EmptyState, SkeletonBlock } from "@/components/ui/Feedback";
import { Table, TableCaption, TableWrap, Td, Th, Tr } from "@/components/ui/Table";
import { getDepartments } from "@/services/organisationService";

const departments = getDepartments();
import { matchesQuery, useFilters } from "@/hooks/useFilters";
import { useService } from "@/hooks/useService";
import { downloadTextFile, toCsv } from "@/lib/download";
import { titleCase } from "@/lib/format";
import { severityRank } from "@/lib/risk";
import { listInventory } from "@/services/governanceService";
import type { InventoryRecord } from "@/types";

type SortKey = "category" | "severity" | "status";

export function DataInventory() {
  const { data, loading } = useService(() => listInventory(), []);
  const [sortKey, setSortKey] = useState<SortKey>("severity");
  const [ascending, setAscending] = useState(false);
  const { filters, query, setQuery, setFilter, clear, activeCount } = useFilters({
    status: "all",
    owner: "all",
    thirdParty: "all",
  });

  const rows = useMemo(() => {
    const list = (data ?? []).filter((record) => {
      if (filters.status !== "all" && record.status !== filters.status) return false;
      if (filters.owner !== "all" && record.owner !== filters.owner) return false;
      if (filters.thirdParty === "shared" && !record.thirdParty) return false;
      if (filters.thirdParty === "internal" && record.thirdParty) return false;
      return matchesQuery(query, record.category, record.source, record.purpose, record.system);
    });

    const sorted = [...list].sort((a, b) => {
      if (sortKey === "severity") return severityRank[b.severity] - severityRank[a.severity];
      if (sortKey === "status") return a.status.localeCompare(b.status);
      return a.category.localeCompare(b.category);
    });
    return ascending ? sorted.reverse() : sorted;
  }, [data, filters, query, sortKey, ascending]);

  const toggleSort = (key: SortKey) => {
    if (key === sortKey) setAscending((value) => !value);
    else {
      setSortKey(key);
      setAscending(false);
    }
  };

  const sortState = (key: SortKey): "ascending" | "descending" | "none" =>
    sortKey === key ? (ascending ? "ascending" : "descending") : "none";

  const statusTone = (status: InventoryRecord["status"]) =>
    status === "documented" ? "success" : status === "requires_review" ? "medium" : "critical";

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Govern"
        title="Data Inventory"
        description="Every data category the assessment observed or the organisation documented, with its source, purpose, system, retention and owner."
        meta={
          <>
            <DemoBadge />
            <Badge tone="critical">
              {(data ?? []).filter((record) => record.status === "undocumented").length} undocumented
            </Badge>
          </>
        }
        actions={
          <Button
            variant="secondary"
            iconLeft={<Download className="h-4 w-4" />}
            onClick={() => downloadTextFile("nexus-data-inventory.csv", toCsv(rows), "text/csv")}
          >
            Export CSV
          </Button>
        }
      />

      <FilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder="Search categories, purposes and systems…"
        values={filters}
        onFilterChange={setFilter}
        onClear={clear}
        activeCount={activeCount}
        resultLabel={`${rows.length} of ${data?.length ?? 0}`}
        definitions={[
          {
            key: "status",
            label: "Documentation status",
            options: [
              { value: "all", label: "All statuses" },
              { value: "documented", label: "Documented" },
              { value: "requires_review", label: "Requires review" },
              { value: "undocumented", label: "Undocumented" },
            ],
          },
          {
            key: "owner",
            label: "Owner",
            options: [
              { value: "all", label: "All owners" },
              ...departments.map((department) => ({ value: department, label: department })),
              { value: "Finance", label: "Finance" },
              { value: "People", label: "People" },
            ],
          },
          {
            key: "thirdParty",
            label: "Sharing",
            options: [
              { value: "all", label: "All records" },
              { value: "shared", label: "Shared externally" },
              { value: "internal", label: "Internal only" },
            ],
          },
        ]}
      />

      {loading ? (
        <SkeletonBlock rows={8} />
      ) : rows.length === 0 ? (
        <EmptyState
          icon={<Database className="h-6 w-6" />}
          title="No records match those filters"
          action={
            <Button size="sm" variant="secondary" onClick={clear}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <TableWrap>
          <Table className="min-w-[1000px]">
            <TableCaption>Data inventory by category, purpose, system, retention and owner</TableCaption>
            <thead>
              <tr>
                <Th sort={sortState("category")}>
                  <button type="button" onClick={() => toggleSort("category")} className="hover:text-ink">
                    Data category
                  </button>
                </Th>
                <Th>Source</Th>
                <Th>Purpose</Th>
                <Th>System</Th>
                <Th>Retention</Th>
                <Th>Owner</Th>
                <Th>Third party</Th>
                <Th sort={sortState("severity")}>
                  <button type="button" onClick={() => toggleSort("severity")} className="hover:text-ink">
                    Risk
                  </button>
                </Th>
                <Th sort={sortState("status")}>
                  <button type="button" onClick={() => toggleSort("status")} className="hover:text-ink">
                    Status
                  </button>
                </Th>
              </tr>
            </thead>
            <tbody>
              {rows.map((record) => (
                <Tr key={record.id}>
                  <Td className="font-medium text-ink">{record.category}</Td>
                  <Td className="text-xs">{record.source}</Td>
                  <Td className="text-xs">
                    {record.purpose === "Not documented" ? (
                      <span className="text-risk-critical">Not documented</span>
                    ) : (
                      record.purpose
                    )}
                  </Td>
                  <Td className="text-xs">{record.system}</Td>
                  <Td className="text-xs">
                    {record.retention === "Not documented" ? (
                      <span className="text-risk-critical">Not documented</span>
                    ) : (
                      record.retention
                    )}
                  </Td>
                  <Td className="text-xs">{record.owner}</Td>
                  <Td className="text-xs">{record.thirdParty ?? "—"}</Td>
                  <Td>
                    <SeverityPill severity={record.severity} />
                  </Td>
                  <Td>
                    <Badge tone={statusTone(record.status)}>{titleCase(record.status)}</Badge>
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
