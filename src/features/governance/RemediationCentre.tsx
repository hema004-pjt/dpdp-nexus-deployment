"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Blocks, ChevronRight } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { FilterBar } from "@/components/common/FilterBar";
import { KeyValue } from "@/components/common/KeyValue";
import { PageHeader } from "@/components/common/PageHeader";
import { SeverityPill, StagePill } from "@/components/common/Pills";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { SidePanel } from "@/components/ui/Dialog";
import { EmptyState, SkeletonBlock, useToast } from "@/components/ui/Feedback";
import { Progress } from "@/components/ui/Progress";
import { BarSeries } from "@/components/viz/BarSeries";
import { routes } from "@/config/routes";
import { getDepartments } from "@/services/organisationService";

const departments = getDepartments();
import { matchesQuery, useFilters } from "@/hooks/useFilters";
import { useService } from "@/hooks/useService";
import { formatDate, STAGE_LABEL } from "@/lib/format";
import { resolveEvidence } from "@/services/evidenceService";
import { listRemediation, moveRemediation } from "@/services/governanceService";
import type { RemediationStage, RemediationTask } from "@/types";
import { cn } from "@/lib/cn";

const STAGES: RemediationStage[] = [
  "detected",
  "assigned",
  "in_progress",
  "review",
  "verified",
  "closed",
];

export function RemediationCentre() {
  const { data, loading } = useService(() => listRemediation(), []);
  const { push } = useToast();
  const [overrides, setOverrides] = useState<Record<string, RemediationStage>>({});
  const [selected, setSelected] = useState<RemediationTask | null>(null);
  const { filters, query, setQuery, setFilter, clear, activeCount } = useFilters({
    severity: "all",
    department: "all",
  });

  const tasks = useMemo(
    () =>
      (data ?? []).map((task) => ({ ...task, stage: overrides[task.id] ?? task.stage })),
    [data, overrides],
  );

  const filtered = useMemo(
    () =>
      tasks.filter((task) => {
        if (filters.severity !== "all" && task.severity !== filters.severity) return false;
        if (filters.department !== "all" && task.department !== filters.department) return false;
        return matchesQuery(query, task.issue, task.owner, task.suggestedAction);
      }),
    [tasks, filters, query],
  );

  const byStage = useMemo(
    () =>
      STAGES.map((stage) => ({
        stage,
        items: filtered.filter((task) => task.stage === stage),
      })),
    [filtered],
  );

  const departmentLoad = useMemo(
    () =>
      departments
        .map((department) => ({
          label: department,
          value: filtered.filter(
            (task) => task.department === department && task.stage !== "closed" && task.stage !== "verified",
          ).length,
        }))
        .filter((row) => row.value > 0),
    [filtered],
  );

  const advance = async (task: RemediationTask) => {
    const index = STAGES.indexOf(task.stage);
    if (index >= STAGES.length - 1) return;
    const next = STAGES[index + 1];
    await moveRemediation(task.id, next);
    setOverrides((current) => ({ ...current, [task.id]: next }));
    setSelected((current) => (current && current.id === task.id ? { ...current, stage: next } : current));
    push({
      tone: "success",
      title: `Moved to ${STAGE_LABEL[next]}`,
      detail: "Stage change is held in this session only.",
    });
  };

  if (loading) return <SkeletonBlock rows={10} />;

  const openCount = filtered.filter((task) => task.stage !== "closed" && task.stage !== "verified").length;
  const averageProgress = filtered.length
    ? Math.round(filtered.reduce((sum, task) => sum + task.progress, 0) / filtered.length)
    : 0;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Govern"
        title="Remediation Centre"
        description="Findings become work: an owner, a department, a due date and the evidence that will be re-checked at verification."
        meta={
          <>
            <DemoBadge />
            <Badge tone="high">{openCount} open</Badge>
            <Badge tone="success">
              {filtered.filter((task) => task.stage === "verified" || task.stage === "closed").length} done
            </Badge>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <Card>
          <CardHeader title="Overall progress" description="Average completion across tasks in view." />
          <CardBody>
            <Progress value={averageProgress} label="Remediation progress" showValue tone="accent" />
            <div className="mt-4 grid grid-cols-3 gap-3 sm:grid-cols-6">
              {byStage.map((column) => (
                <div key={column.stage} className="rounded-md border border-line bg-subtle px-2 py-2 text-center">
                  <p className="tabular text-lg font-semibold text-ink">{column.items.length}</p>
                  <p className="text-2xs uppercase tracking-[0.06em] text-ink-tertiary">
                    {STAGE_LABEL[column.stage]}
                  </p>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Open work by department" />
          <CardBody>
            <BarSeries points={departmentLoad} colorTokens={["--chart-1"]} emptyLabel="No open work in view" />
          </CardBody>
        </Card>
      </div>

      <FilterBar
        query={query}
        onQueryChange={setQuery}
        placeholder="Search issues, owners and actions…"
        values={filters}
        onFilterChange={setFilter}
        onClear={clear}
        activeCount={activeCount}
        resultLabel={`${filtered.length} of ${tasks.length}`}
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
            key: "department",
            label: "Department",
            options: [
              { value: "all", label: "All departments" },
              ...departments.map((department) => ({ value: department, label: department })),
            ],
          },
        ]}
      />

      {filtered.length === 0 ? (
        <EmptyState
          icon={<Blocks className="h-6 w-6" />}
          title="No remediation tasks match those filters"
          action={
            <Button size="sm" variant="secondary" onClick={clear}>
              Clear filters
            </Button>
          }
        />
      ) : (
        <div className="scrollbar-slim grid gap-3 overflow-x-auto pb-2 lg:grid-cols-6">
          {byStage.map((column) => (
            <section key={column.stage} className="min-w-[240px]" aria-label={STAGE_LABEL[column.stage]}>
              <div className="mb-2 flex items-center justify-between gap-2 px-1">
                <h2 className="text-2xs font-semibold uppercase tracking-[0.1em] text-ink-tertiary">
                  {STAGE_LABEL[column.stage]}
                </h2>
                <span className="tabular text-2xs text-ink-tertiary">{column.items.length}</span>
              </div>
              <ul className="space-y-2">
                {column.items.map((task, index) => (
                  <motion.li
                    key={task.id}
                    layout
                    initial={{ opacity: 0, y: 6 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.25, delay: index * 0.03 }}
                  >
                    <button
                      type="button"
                      onClick={() => setSelected(task)}
                      className="w-full rounded-lg border border-line bg-surface p-3 text-left transition-all duration-base hover:border-line-strong hover:shadow-sm"
                    >
                      <SeverityPill severity={task.severity} />
                      <p className="mt-2 text-xs font-medium leading-relaxed text-ink">{task.issue}</p>
                      <p className="mt-1.5 text-2xs text-ink-tertiary">
                        {task.owner} · due {formatDate(task.dueDate)}
                      </p>
                      <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-sunken">
                        <div
                          className={cn(
                            "h-full rounded-full",
                            task.progress === 100 ? "bg-risk-resolved" : "bg-burnt",
                          )}
                          style={{ width: `${task.progress}%` }}
                        />
                      </div>
                    </button>
                  </motion.li>
                ))}
                {column.items.length === 0 ? (
                  <li className="rounded-lg border border-dashed border-line px-3 py-6 text-center text-2xs text-ink-tertiary">
                    Nothing here
                  </li>
                ) : null}
              </ul>
            </section>
          ))}
        </div>
      )}

      <SidePanel
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        eyebrow="Remediation task"
        title={selected?.issue ?? ""}
        footer={
          selected && selected.stage !== "closed" ? (
            <Button
              size="sm"
              onClick={() => void advance(selected)}
              iconRight={<ChevronRight className="h-3.5 w-3.5" />}
            >
              Move to {STAGE_LABEL[STAGES[STAGES.indexOf(selected.stage) + 1]]}
            </Button>
          ) : null
        }
      >
        {selected ? (
          <div className="space-y-5">
            <div className="flex flex-wrap gap-2">
              <SeverityPill severity={selected.severity} />
              <StagePill stage={selected.stage} />
            </div>
            <Progress value={selected.progress} label="Task progress" showValue />
            <KeyValue
              columns={2}
              items={[
                { label: "Owner", value: selected.owner },
                { label: "Department", value: selected.department },
                { label: "Due date", value: formatDate(selected.dueDate) },
                {
                  label: "Source finding",
                  value: (
                    <Link href={routes.finding(selected.findingId)} className="font-mono text-xs underline">
                      {selected.findingId}
                    </Link>
                  ),
                },
              ]}
            />
            <div>
              <p className="text-eyebrow mb-1.5">Suggested action</p>
              <p className="text-sm leading-relaxed text-ink">{selected.suggestedAction}</p>
            </div>
            <div>
              <p className="text-eyebrow mb-2">Verification evidence</p>
              <ul className="space-y-2">
                {resolveEvidence(selected.evidenceIds).map((item) => (
                  <li key={item.id} className="rounded-md border border-line bg-subtle px-3 py-2">
                    <span className="font-mono text-2xs text-ink-tertiary">{item.id}</span>
                    <p className="mt-0.5 text-xs font-medium text-ink">{item.title}</p>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        ) : null}
      </SidePanel>
    </div>
  );
}
