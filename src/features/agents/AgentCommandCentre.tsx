"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { Activity, Sparkles } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { KeyValue } from "@/components/common/KeyValue";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfidencePill } from "@/components/common/Pills";
import { StaggerItem, StaggerList } from "@/components/common/Reveal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { SidePanel } from "@/components/ui/Dialog";
import { SkeletonBlock } from "@/components/ui/Feedback";
import { Progress } from "@/components/ui/Progress";
import { routes } from "@/config/routes";
import { useService } from "@/hooks/useService";
import { formatDateTime } from "@/lib/format";
import { listAgents } from "@/services/agentService";
import { listFindings } from "@/services/findingService";
import type { Agent, AgentStatus } from "@/types";
import { cn } from "@/lib/cn";

const STATUS_TONE: Record<AgentStatus, "neutral" | "success" | "medium" | "ai"> = {
  idle: "neutral",
  queued: "neutral",
  running: "ai",
  complete: "success",
  attention: "medium",
};

export function AgentCommandCentre() {
  const { data, loading } = useService(() => listAgents(), []);
  const findings = useService(() => listFindings(), []);
  const [selected, setSelected] = useState<Agent | null>(null);

  if (loading || !data) return <SkeletonBlock rows={8} />;

  const agentFindings = selected
    ? (findings.data ?? []).filter((finding) => finding.agentId === selected.id)
    : [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Intelligence"
        title="AI Agent Command Centre"
        description="Eleven specialist agents, each with a narrow mandate and its own confidence. Narrow mandates are easier to audit than one opaque scan."
        meta={
          <>
            <DemoBadge />
            <Badge tone="medium">
              {data.filter((agent) => agent.status === "attention").length} require attention
            </Badge>
          </>
        }
      />

      <StaggerList className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        {data.map((agent) => (
          <StaggerItem key={agent.id}>
            <button
              type="button"
              onClick={() => setSelected(agent)}
              className="flex h-full w-full flex-col rounded-lg border border-line bg-surface p-5 text-left transition-all duration-base hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md"
            >
              <div className="flex items-start justify-between gap-3">
                <span className="flex items-center gap-2.5">
                  <AgentGlyph status={agent.status} />
                  <span className="text-sm font-semibold text-ink">{agent.name}</span>
                </span>
                <Badge tone={STATUS_TONE[agent.status]} dot>
                  {agent.status === "attention" ? "Attention" : agent.status}
                </Badge>
              </div>

              <p className="mt-3 flex-1 text-xs leading-relaxed text-ink-secondary">{agent.mandate}</p>

              <dl className="mt-4 grid grid-cols-3 gap-2 border-t border-line-subtle pt-3 text-center">
                <div>
                  <dt className="text-2xs uppercase tracking-[0.08em] text-ink-tertiary">Findings</dt>
                  <dd className="tabular mt-0.5 text-sm font-semibold text-ink">{agent.findings}</dd>
                </div>
                <div>
                  <dt className="text-2xs uppercase tracking-[0.08em] text-ink-tertiary">Evidence</dt>
                  <dd className="tabular mt-0.5 text-sm font-semibold text-ink">{agent.evidenceCount}</dd>
                </div>
                <div>
                  <dt className="text-2xs uppercase tracking-[0.08em] text-ink-tertiary">Conf.</dt>
                  <dd className="tabular mt-0.5 text-sm font-semibold text-ink">
                    {agent.confidence.toFixed(2)}
                  </dd>
                </div>
              </dl>

              <Progress
                value={agent.confidence * 100}
                label={`${agent.name} confidence`}
                tone={agent.confidence >= 0.8 ? "success" : agent.confidence >= 0.55 ? "medium" : "high"}
                size="sm"
                className="mt-3"
              />
            </button>
          </StaggerItem>
        ))}
      </StaggerList>

      <SidePanel
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        eyebrow="Agent"
        title={selected?.name ?? ""}
        footer={
          <Link href={routes.findings}>
            <Button size="sm" variant="secondary">
              View all findings
            </Button>
          </Link>
        }
      >
        {selected ? (
          <div className="space-y-5">
            <p className="text-sm leading-relaxed text-ink">{selected.mandate}</p>
            <div className="flex flex-wrap gap-2">
              <Badge tone={STATUS_TONE[selected.status]} dot>
                {selected.status}
              </Badge>
              <ConfidencePill value={selected.confidence} />
            </div>
            <KeyValue
              columns={2}
              items={[
                { label: "Findings produced", value: selected.findings },
                { label: "Evidence captured", value: selected.evidenceCount },
                { label: "Last run", value: formatDateTime(selected.lastRunAt) },
                { label: "Average runtime", value: `${selected.averageRuntimeSeconds}s` },
              ]}
            />
            <div>
              <p className="text-eyebrow mb-2">Findings from this agent</p>
              {agentFindings.length === 0 ? (
                <p className="text-xs text-ink-tertiary">
                  This agent produced no findings in the current assessment.
                </p>
              ) : (
                <ul className="space-y-2">
                  {agentFindings.map((finding) => (
                    <li key={finding.id}>
                      <Link
                        href={routes.finding(finding.id)}
                        className="block rounded-md border border-line bg-subtle px-3 py-2 transition-colors hover:border-line-strong"
                      >
                        <span className="block text-xs font-medium text-ink">{finding.title}</span>
                        <span className="tabular mt-0.5 block text-2xs text-ink-tertiary">
                          {finding.severity} · confidence {finding.confidence.toFixed(2)}
                        </span>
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

/** Geometric activity glyph — deliberately not a robot avatar. */
function AgentGlyph({ status }: { status: AgentStatus }) {
  const active = status === "running" || status === "attention";
  return (
    <span
      className={cn(
        "relative grid h-8 w-8 shrink-0 place-items-center rounded-md border",
        active ? "border-ai/40 bg-ai/10 text-ai" : "border-line bg-subtle text-ink-tertiary",
      )}
    >
      {status === "running" ? (
        <motion.span
          className="absolute inset-0 rounded-md border border-ai"
          animate={{ opacity: [0.6, 0], scale: [1, 1.25] }}
          transition={{ duration: 1.8, repeat: Infinity, ease: "easeOut" }}
        />
      ) : null}
      {status === "attention" ? (
        <Activity className="h-4 w-4" aria-hidden />
      ) : (
        <Sparkles className="h-4 w-4" aria-hidden />
      )}
    </span>
  );
}
