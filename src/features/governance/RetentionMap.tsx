"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Archive, Database, Hourglass, Trash2, Zap } from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { SeverityPill } from "@/components/common/Pills";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Notice, SkeletonBlock } from "@/components/ui/Feedback";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { useService } from "@/hooks/useService";
import { listRetention } from "@/services/governanceService";
import type { LifecycleStage } from "@/types";
import { cn } from "@/lib/cn";

const STAGES: { id: LifecycleStage; label: string; icon: LucideIcon }[] = [
  { id: "collect", label: "Collect", icon: Zap },
  { id: "use", label: "Use", icon: Hourglass },
  { id: "store", label: "Store", icon: Database },
  { id: "archive", label: "Archive", icon: Archive },
  { id: "delete", label: "Delete", icon: Trash2 },
];

export function RetentionMap() {
  const { data, loading } = useService(() => listRetention(), []);
  const reduced = useReducedMotionSafe();
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (loading || !data) return <SkeletonBlock rows={8} />;

  const selected = data.find((record) => record.id === selectedId) ?? data[0];
  const gapCount = data.filter((record) => record.gap).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Govern"
        title="Retention Map"
        description="Declared retention against observed practice, stage by stage. A period that observed behaviour contradicts is not a reliable statement."
        meta={
          <>
            <DemoBadge />
            <Badge tone={gapCount > 0 ? "high" : "success"}>{gapCount} categories with a gap</Badge>
          </>
        }
      />

      <Card>
        <CardHeader
          title={`Lifecycle — ${selected.dataCategory}`}
          description={`Declared: ${selected.declaredPolicy} · Observed: ${selected.observedPractice}`}
          actions={<SeverityPill severity={selected.severity} />}
        />
        <CardBody>
          <ol className="grid gap-3 sm:grid-cols-5">
            {STAGES.map((stage, index) => {
              const value = selected.stageDurations[stage.id];
              const missing = value === "—" || value === "Not observed";
              return (
                <motion.li
                  key={stage.id}
                  initial={reduced ? false : { opacity: 0, y: 8 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.3, delay: index * 0.06 }}
                  className={cn(
                    "relative rounded-lg border p-4",
                    missing ? "border-risk-critical/30 bg-risk-critical/5" : "border-line bg-surface",
                  )}
                >
                  <stage.icon
                    className={cn("h-4 w-4", missing ? "text-risk-critical" : "text-burnt")}
                    aria-hidden
                  />
                  <p className="mt-2 text-2xs font-semibold uppercase tracking-[0.1em] text-ink-tertiary">
                    {stage.label}
                  </p>
                  <p className={cn("mt-1 text-sm font-medium", missing ? "text-risk-critical" : "text-ink")}>
                    {value}
                  </p>
                  {index < STAGES.length - 1 ? (
                    <span
                      aria-hidden
                      className="absolute -right-2.5 top-1/2 hidden -translate-y-1/2 text-ink-tertiary sm:block"
                    >
                      ›
                    </span>
                  ) : null}
                </motion.li>
              );
            })}
          </ol>

          {selected.gap ? (
            <Notice tone="critical" title="Potential gap" className="mt-5">
              {selected.gap}
            </Notice>
          ) : (
            <Notice tone="success" className="mt-5">
              Declared and observed retention are consistent for this category.
            </Notice>
          )}
        </CardBody>
      </Card>

      <Card>
        <CardHeader title="All data categories" description="Select a category to see its lifecycle." />
        <CardBody>
          <ul className="grid gap-2 sm:grid-cols-2">
            {data.map((record) => (
              <li key={record.id}>
                <button
                  type="button"
                  onClick={() => setSelectedId(record.id)}
                  aria-pressed={selected.id === record.id}
                  className={cn(
                    "w-full rounded-md border px-3 py-2.5 text-left transition-colors",
                    selected.id === record.id
                      ? "border-line-strong bg-subtle"
                      : "border-line bg-surface hover:border-line-strong",
                  )}
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="text-sm font-medium text-ink">{record.dataCategory}</span>
                    <SeverityPill severity={record.severity} />
                  </div>
                  <p className="mt-1 text-xs text-ink-tertiary">
                    Declared {record.declaredPolicy.toLowerCase()}
                  </p>
                  {record.gap ? (
                    <p className="mt-1 text-xs leading-relaxed text-risk-high">{record.gap}</p>
                  ) : null}
                </button>
              </li>
            ))}
          </ul>
        </CardBody>
      </Card>
    </div>
  );
}
