"use client";

import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Pause, Play, RotateCcw } from "lucide-react";
import { NexusMark } from "@/components/brand/NexusMark";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Feedback";
import { Progress } from "@/components/ui/Progress";
import { polarPoint } from "@/components/viz/chartUtils";
import { routes } from "@/config/routes";
import { getAgentsSync } from "@/services/agentService";
import { getPrimaryAssessmentSync } from "@/services/assessmentService";

import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { AGENT_LABEL } from "@/lib/format";
import { getActivityScript, getStages } from "@/services/assessmentService";
import type { ActivityEvent, AgentId } from "@/types";
import { cn } from "@/lib/cn";

const demoAgents = getAgentsSync();
const primaryAssessment = getPrimaryAssessmentSync();

const TOTAL_MS = 15400;

export function LiveAssessment() {
  const reduced = useReducedMotionSafe();
  const script = useMemo(() => getActivityScript(), []);
  const stages = getStages();

  const [elapsed, setElapsed] = useState(0);
  const [running, setRunning] = useState(true);
  const rafRef = useRef<number | null>(null);
  const startRef = useRef<number | null>(null);
  const baseRef = useRef(0);

  const tick = useCallback(
    (now: number) => {
      if (startRef.current === null) startRef.current = now;
      const next = baseRef.current + (now - startRef.current);
      if (next >= TOTAL_MS) {
        setElapsed(TOTAL_MS);
        setRunning(false);
        return;
      }
      setElapsed(next);
      rafRef.current = requestAnimationFrame(tick);
    },
    [],
  );

  useEffect(() => {
    if (!running) {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
      startRef.current = null;
      return;
    }
    rafRef.current = requestAnimationFrame(tick);
    return () => {
      if (rafRef.current) cancelAnimationFrame(rafRef.current);
    };
  }, [running, tick]);

  const progress = Math.min(100, (elapsed / TOTAL_MS) * 100);
  const events = script.filter((event) => event.at <= elapsed).reverse();
  const stageIndex = Math.min(stages.length - 1, Math.floor((progress / 100) * stages.length));
  const complete = elapsed >= TOTAL_MS;

  const activeAgents = new Set(events.slice(0, 3).map((event) => event.agentId));

  const toggle = () => {
    if (complete) return;
    baseRef.current = elapsed;
    startRef.current = null;
    setRunning((value) => !value);
  };

  const restart = () => {
    baseRef.current = 0;
    startRef.current = null;
    setElapsed(0);
    setRunning(true);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Assess"
        title="Live Assessment"
        description={
          <>
            Watching the Nexus intelligence core work through{" "}
            <span className="font-mono text-xs">{primaryAssessment.targetUrl}</span>.
          </>
        }
        meta={
          <>
            <DemoBadge />
            <Badge tone={complete ? "success" : "ai"} dot>
              {complete ? "Complete" : running ? "Running" : "Paused"}
            </Badge>
          </>
        }
        actions={
          <>
            <Button variant="secondary" onClick={restart} iconLeft={<RotateCcw className="h-4 w-4" />}>
              Restart
            </Button>
            <Button
              onClick={toggle}
              disabled={complete}
              iconLeft={running ? <Pause className="h-4 w-4" /> : <Play className="h-4 w-4" />}
            >
              {running ? "Pause" : "Resume"}
            </Button>
          </>
        }
      />

      <Notice tone="warning">
        This is a scripted replay of the demonstration assessment. No website is being contacted.
      </Notice>

      <div className="grid gap-4 lg:grid-cols-[1fr_400px]">
        {/* intelligence core */}
        <Card>
          <CardHeader
            title="Nexus intelligence core"
            description={stages[stageIndex]?.detail ?? "Assessment complete"}
            actions={<span className="tabular text-xs text-ink-tertiary">{Math.round(progress)}%</span>}
          />
          <CardBody>
            <AgentCore activeAgents={activeAgents} reduced={reduced} complete={complete} />
            <Progress
              value={progress}
              label="Assessment progress"
              tone={complete ? "success" : "accent"}
              className="mt-4"
            />
            <ol className="mt-5 grid gap-1.5 sm:grid-cols-2">
              {stages.map((stage, index) => (
                <li
                  key={stage.id}
                  className={cn(
                    "flex items-center gap-2 rounded-sm px-2 py-1.5 text-xs transition-colors",
                    index < stageIndex || complete
                      ? "text-ink-secondary"
                      : index === stageIndex
                        ? "bg-subtle font-medium text-ink"
                        : "text-ink-tertiary",
                  )}
                >
                  <span
                    aria-hidden
                    className={cn(
                      "h-1.5 w-1.5 rounded-full",
                      index < stageIndex || complete
                        ? "bg-risk-resolved"
                        : index === stageIndex
                          ? "bg-burnt"
                          : "bg-line-strong",
                    )}
                  />
                  {stage.label}
                </li>
              ))}
            </ol>
          </CardBody>
        </Card>

        {/* activity feed */}
        <Card className="flex flex-col">
          <CardHeader
            title="Live activity"
            description="Newest first. Every line is an observation, not a conclusion."
            actions={<span className="tabular text-xs text-ink-tertiary">{events.length}</span>}
          />
          <CardBody className="scrollbar-slim max-h-[560px] flex-1 overflow-y-auto">
            {events.length === 0 ? (
              <p className="py-8 text-center text-xs text-ink-tertiary">Waiting for the first agent…</p>
            ) : (
              <ul className="space-y-2">
                <AnimatePresence initial={false}>
                  {events.map((event) => (
                    <motion.li
                      key={event.id}
                      layout
                      initial={reduced ? false : { opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
                    >
                      <ActivityRow event={event} />
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            )}
          </CardBody>
          {complete ? (
            <div className="border-t border-line-subtle p-4">
              <Link href={routes.assessment(primaryAssessment.id)}>
                <Button fullWidth iconRight={<ArrowRight className="h-4 w-4" />}>
                  Open the completed assessment
                </Button>
              </Link>
            </div>
          ) : null}
        </Card>
      </div>
    </div>
  );
}

function ActivityRow({ event }: { event: ActivityEvent }) {
  const tone = {
    neutral: "border-line bg-subtle",
    positive: "border-risk-resolved/30 bg-risk-resolved/6",
    warning: "border-risk-medium/30 bg-risk-medium/6",
    critical: "border-risk-critical/30 bg-risk-critical/6",
  }[event.tone];

  return (
    <div className={cn("rounded-md border px-3 py-2", tone)}>
      <div className="flex items-center justify-between gap-2">
        <span className="text-2xs font-semibold uppercase tracking-[0.1em] text-ink-tertiary">
          {AGENT_LABEL[event.agentId]}
        </span>
        <span className="tabular text-2xs text-ink-tertiary">
          +{(event.at / 1000).toFixed(1)}s
        </span>
      </div>
      <p className="mt-1 text-xs leading-relaxed text-ink">{event.message}</p>
    </div>
  );
}

function AgentCore({
  activeAgents,
  reduced,
  complete,
}: {
  activeAgents: Set<AgentId>;
  reduced: boolean;
  complete: boolean;
}) {
  const positioned = demoAgents.map((agent, index) => ({
    ...agent,
    ...polarPoint(200, 200, 150, (360 / demoAgents.length) * index),
  }));

  return (
    <div className="relative mx-auto w-full max-w-[420px]">
      <svg viewBox="0 0 400 400" className="h-auto w-full" role="img" aria-label="Assessment agents activating around the Nexus core">
        <circle cx={200} cy={200} r={150} fill="none" stroke="rgb(var(--border))" strokeDasharray="2 6" />

        {positioned.map((agent) => {
          const active = activeAgents.has(agent.id);
          return (
            <line
              key={`l-${agent.id}`}
              x1={200}
              y1={200}
              x2={agent.x}
              y2={agent.y}
              stroke={active ? "rgb(var(--ai))" : "rgb(var(--border-strong))"}
              strokeWidth={active ? 2 : 1}
              strokeOpacity={active ? 0.9 : 0.4}
            />
          );
        })}

        <circle cx={200} cy={200} r={44} fill="rgb(var(--surface-inverse))" />
        {!reduced && !complete ? (
          <motion.circle
            cx={200}
            cy={200}
            r={44}
            fill="none"
            stroke="rgb(var(--ai))"
            strokeWidth={1.5}
            animate={{ scale: [1, 1.5], opacity: [0.5, 0] }}
            transition={{ duration: 2.2, repeat: Infinity, ease: "easeOut" }}
            style={{ transformOrigin: "200px 200px" }}
          />
        ) : null}

        {positioned.map((agent) => {
          const active = activeAgents.has(agent.id);
          return (
            <g key={agent.id}>
              <circle
                cx={agent.x}
                cy={agent.y}
                r={active ? 26 : 22}
                fill={active ? "rgb(var(--ai))" : "rgb(var(--surface))"}
                stroke={active ? "rgb(var(--ai))" : "rgb(var(--border))"}
                strokeWidth={1.5}
              />
              <text
                x={agent.x}
                y={agent.y + 3}
                textAnchor="middle"
                fontSize={8}
                fontWeight={active ? 700 : 500}
                fill={active ? "#fff" : "rgb(var(--text-secondary))"}
              >
                {AGENT_LABEL[agent.id].split(" ")[0]}
              </text>
            </g>
          );
        })}
      </svg>
      <div className="pointer-events-none absolute left-1/2 top-1/2 -translate-x-1/2 -translate-y-1/2 text-ink-inverse">
        <NexusMark size={40} animated={!reduced && !complete} />
      </div>
    </div>
  );
}
