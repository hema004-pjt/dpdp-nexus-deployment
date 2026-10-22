"use client";

import { useState } from "react";
import { ShieldAlert } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { KeyValue } from "@/components/common/KeyValue";
import { PageHeader } from "@/components/common/PageHeader";
import { SeverityPill } from "@/components/common/Pills";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Notice, SkeletonBlock } from "@/components/ui/Feedback";
import { TimelineTrack } from "@/components/viz/TimelineTrack";
import { useService } from "@/hooks/useService";
import { formatDateTime, formatNumber, titleCase } from "@/lib/format";
import { listIncidents } from "@/services/governanceService";
import { cn } from "@/lib/cn";

export function IncidentWorkspace() {
  const { data, loading } = useService(() => listIncidents(), []);
  const [selectedId, setSelectedId] = useState<string | null>(null);

  if (loading || !data) return <SkeletonBlock rows={8} />;

  const selected = data.find((incident) => incident.id === selectedId) ?? data[0];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Govern"
        title="Breach & Incident Workspace"
        description="A workflow for coordinating response — detection, containment, scope assessment and notification tracking."
        meta={
          <>
            <DemoBadge />
            <Badge tone="medium">{data.filter((i) => i.status !== "closed").length} active</Badge>
          </>
        }
      />

      <Notice tone="warning" title="Workflow, not determination">
        This workspace helps coordinate a response and keep a record. Whether an event constitutes a
        personal data breach, and what notification is required, is a legal determination for your
        organisation and its advisers.
      </Notice>

      <div className="grid gap-4 lg:grid-cols-[280px_1fr]">
        <div className="space-y-2">
          {data.map((incident) => (
            <button
              key={incident.id}
              type="button"
              onClick={() => setSelectedId(incident.id)}
              aria-pressed={selected.id === incident.id}
              className={cn(
                "w-full rounded-lg border px-4 py-3 text-left transition-colors",
                selected.id === incident.id
                  ? "border-line-strong bg-subtle"
                  : "border-line bg-surface hover:border-line-strong",
              )}
            >
              <div className="flex items-center justify-between gap-2">
                <span className="font-mono text-2xs text-ink-tertiary">{incident.id}</span>
                <SeverityPill severity={incident.severity} />
              </div>
              <p className="mt-1.5 text-sm font-medium leading-snug text-ink">{incident.title}</p>
              <p className="mt-1 text-2xs text-ink-tertiary">{titleCase(incident.status)}</p>
            </button>
          ))}
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader
              title={selected.title}
              description={`Detected ${formatDateTime(selected.detectedAt)}`}
              icon={<ShieldAlert className="h-4 w-4" />}
              actions={<SeverityPill severity={selected.severity} />}
            />
            <CardBody className="space-y-5">
              <KeyValue
                columns={2}
                items={[
                  { label: "Status", value: titleCase(selected.status) },
                  {
                    label: "Potentially affected",
                    value: `${formatNumber(selected.potentiallyAffected)} individuals`,
                  },
                  { label: "Systems", value: selected.systems.join(", ") },
                  { label: "Data categories", value: selected.dataCategories.join(", ") },
                ]}
              />

              <div>
                <p className="text-eyebrow mb-2">Notification tracking</p>
                <ul className="space-y-1.5">
                  {selected.notifications.map((notification) => (
                    <li
                      key={notification.audience}
                      className="flex items-center justify-between gap-3 rounded-md border border-line bg-subtle px-3 py-2"
                    >
                      <span className="text-sm text-ink">{notification.audience}</span>
                      <Badge
                        tone={
                          notification.state === "sent"
                            ? "success"
                            : notification.state === "pending"
                              ? "medium"
                              : "neutral"
                        }
                      >
                        {titleCase(notification.state)}
                      </Badge>
                    </li>
                  ))}
                </ul>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Actions taken" description="A running record for the incident file." />
            <CardBody>
              <TimelineTrack
                items={selected.actions.map((action, index) => ({
                  id: `${selected.id}-${index}`,
                  at: formatDateTime(action.at),
                  title: action.label,
                  detail: action.owner,
                  tone: index === 0 ? "critical" : index === selected.actions.length - 1 ? "success" : "neutral",
                }))}
              />
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
