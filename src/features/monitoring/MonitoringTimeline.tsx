"use client";

import { useMemo, useState } from "react";
import { Activity } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState, SkeletonBlock } from "@/components/ui/Feedback";
import { Segmented } from "@/components/ui/Segmented";
import { TimelineTrack } from "@/components/viz/TimelineTrack";
import { useService } from "@/hooks/useService";
import { formatDateTime, relativeTime, titleCase } from "@/lib/format";
import { resolveEvidence } from "@/services/evidenceService";
import { listMonitoringEvents } from "@/services/notificationService";
import type { MonitoringEventKind } from "@/types";

const KINDS: { value: MonitoringEventKind | "all"; label: string }[] = [
  { value: "all", label: "All changes" },
  { value: "notice_changed", label: "Notice" },
  { value: "tracker_observed", label: "Trackers" },
  { value: "consent_changed", label: "Consent" },
  { value: "assessment_changed", label: "Assessments" },
  { value: "issue_resolved", label: "Resolved" },
];

export function MonitoringTimeline() {
  const { data, loading } = useService(() => listMonitoringEvents(), []);
  const [kind, setKind] = useState<MonitoringEventKind | "all">("all");

  const events = useMemo(
    () => (data ?? []).filter((event) => kind === "all" || event.kind === kind),
    [data, kind],
  );

  if (loading) return <SkeletonBlock rows={8} />;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Overview"
        title="Monitoring"
        description="A change timeline for the estate: notice edits, new trackers, consent interface changes, assessment movements and resolved issues."
        meta={
          <>
            <DemoBadge />
            <Badge tone="neutral">{data?.length ?? 0} recorded changes</Badge>
          </>
        }
      />

      <Segmented
        label="Change type"
        value={kind}
        onChange={setKind}
        options={KINDS}
        className="overflow-x-auto"
      />

      {events.length === 0 ? (
        <EmptyState icon={<Activity className="h-6 w-6" />} title="No changes of this type recorded" />
      ) : (
        <Card>
          <CardHeader title="Change timeline" description="Newest first." />
          <CardBody>
            <TimelineTrack
              items={events.map((event) => ({
                id: event.id,
                at: relativeTime(event.at),
                title: event.title,
                detail: (
                  <>
                    <span className="block">{event.detail}</span>
                    <span className="mt-1 block text-2xs text-ink-tertiary">
                      {titleCase(event.kind)} · {formatDateTime(event.at)}
                    </span>
                    {event.evidenceIds.length > 0 ? (
                      <span className="mt-1.5 flex flex-wrap gap-1.5">
                        {resolveEvidence(event.evidenceIds).map((item) => (
                          <span
                            key={item.id}
                            className="rounded border border-line bg-subtle px-1.5 py-0.5 font-mono text-2xs text-ink-tertiary"
                          >
                            {item.id}
                          </span>
                        ))}
                      </span>
                    ) : null}
                  </>
                ),
                tone:
                  event.severity === "high"
                    ? "high"
                    : event.severity === "medium"
                      ? "medium"
                      : event.severity === "low"
                        ? "success"
                        : "neutral",
              }))}
            />
          </CardBody>
        </Card>
      )}
    </div>
  );
}
