"use client";

import { useState } from "react";
import { FileText, Play } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Notice, SkeletonBlock, useToast } from "@/components/ui/Feedback";
import { useService } from "@/hooks/useService";
import { formatDateTime } from "@/lib/format";
import { listReportDefinitions, requestReport } from "@/services/reportService";
import type { ReportJob } from "@/services/reportService";
import type { ReportKind } from "@/types";

export function ReportsWorkspace() {
  const { data, loading } = useService(() => listReportDefinitions(), []);
  const { push } = useToast();
  const [jobs, setJobs] = useState<ReportJob[]>([]);
  const [busyKind, setBusyKind] = useState<ReportKind | null>(null);

  const generate = async (kind: ReportKind) => {
    setBusyKind(kind);
    const job = await requestReport(kind);
    setJobs((current) => [job, ...current]);
    setBusyKind(null);
    push({
      tone: "warning",
      title: "Report queued in demo mode",
      detail: "Generation is implemented in Stage 2 — no file is produced here.",
    });
  };

  if (loading || !data) return <SkeletonBlock rows={8} />;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Deliver"
        title="Reports"
        description="Six report definitions, each written for a specific audience. The interface is complete; generation is implemented in Stage 2."
        meta={<DemoBadge />}
      />

      <Notice tone="warning" title="Generation is not implemented in Stage 1">
        Requesting a report queues a job so you can see the workflow. No document is produced, and
        nothing is downloaded.
      </Notice>

      <div className="grid gap-4 md:grid-cols-2">
        {data.map((definition) => (
          <Card key={definition.id}>
            <CardHeader
              title={definition.name}
              description={definition.description}
              icon={<FileText className="h-4 w-4" />}
              actions={<Badge tone="neutral">≈{definition.estimatedPages} pages</Badge>}
            />
            <CardBody className="space-y-4">
              <div>
                <p className="text-eyebrow mb-1.5">Audience</p>
                <p className="text-sm text-ink">{definition.audience}</p>
              </div>
              <div>
                <p className="text-eyebrow mb-1.5">Sections</p>
                <ul className="space-y-1">
                  {definition.sections.map((section) => (
                    <li key={section} className="flex gap-2 text-xs text-ink-secondary">
                      <span aria-hidden className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-burnt" />
                      {section}
                    </li>
                  ))}
                </ul>
              </div>
              <Button
                fullWidth
                variant="secondary"
                loading={busyKind === definition.id}
                onClick={() => void generate(definition.id)}
                iconLeft={<Play className="h-3.5 w-3.5" />}
              >
                Generate (demo)
              </Button>
            </CardBody>
          </Card>
        ))}
      </div>

      {jobs.length > 0 ? (
        <Card>
          <CardHeader title="Requested reports" description="Queued in this session." />
          <CardBody>
            <ul className="space-y-2">
              {jobs.map((job) => (
                <li
                  key={`${job.id}-${job.requestedAt}`}
                  className="flex flex-wrap items-center justify-between gap-3 rounded-md border border-line bg-subtle px-3 py-2.5"
                >
                  <div>
                    <p className="text-sm font-medium text-ink">
                      {data.find((definition) => definition.id === job.kind)?.name}
                    </p>
                    <p className="mt-0.5 text-2xs text-ink-tertiary">
                      Requested {formatDateTime(job.requestedAt)}
                    </p>
                  </div>
                  <Badge tone="medium">Queued — Stage 2</Badge>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}
