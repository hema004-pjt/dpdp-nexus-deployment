"use client";

import Link from "next/link";
import { ArrowRight, Crosshair, FileSearch, GitBranch, Radar } from "lucide-react";
import { KeyValue } from "@/components/common/KeyValue";
import { PageHeader, SectionTitle } from "@/components/common/PageHeader";
import { ConfidencePill } from "@/components/common/Pills";
import { StatCard } from "@/components/common/StatCard";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState, SkeletonBlock } from "@/components/ui/Feedback";
import { BarSeries } from "@/components/viz/BarSeries";
import { ScoreDial } from "@/components/viz/ScoreDial";
import { TimelineTrack } from "@/components/viz/TimelineTrack";
import { routes } from "@/config/routes";
import { useService } from "@/hooks/useService";
import { AGENT_LABEL, BAND_LABEL, formatDateTime, titleCase } from "@/lib/format";
import { getAssessment, getActivityScript } from "@/services/assessmentService";
import { listFindings } from "@/services/findingService";
import { getFindingsByCategorySeries } from "@/services/organisationService";

const findingsByCategory = getFindingsByCategorySeries();

export function AssessmentDetail({ assessmentId }: { assessmentId: string }) {
  const { data, loading } = useService(() => getAssessment(assessmentId), [assessmentId]);
  const findings = useService(() => listFindings(), []);
  const script = getActivityScript();

  if (loading) return <SkeletonBlock rows={10} />;

  if (!data) {
    return (
      <EmptyState
        title="Assessment not found"
        description={`No assessment with the identifier ${assessmentId} was returned by the selected data source.`}
        action={
          <Link href={routes.assessments}>
            <Button size="sm" variant="secondary">
              Back to assessments
            </Button>
          </Link>
        }
      />
    );
  }

  const optionEntries = Object.entries(data.options) as [keyof typeof data.options, boolean][];

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow={`Assessment ${data.id}`}
        title={data.label}
        description={
          <span className="font-mono text-xs text-ink-tertiary">{data.targetUrl}</span>
        }
        meta={
          <>
            <Badge tone={data.source === "live" ? "success" : "neutral"}>{data.source === "live" ? "Live public crawl" : "Demo dataset"}</Badge>
            <Badge tone="neutral">{titleCase(data.depth)} assessment</Badge>
            <Badge tone="success">{titleCase(data.state)}</Badge>
            <ConfidencePill value={data.confidence} />
          </>
        }
        actions={
          <>
            <Link href={routes.live}>
              <Button variant="secondary" iconLeft={<Radar className="h-4 w-4" />}>
                Replay live view
              </Button>
            </Link>
            <Link href={routes.findings}>
              <Button iconRight={<ArrowRight className="h-4 w-4" />}>Findings</Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Pages discovered" value={data.pagesDiscovered} />
        <StatCard label="Forms found" value={data.formsFound} />
        <StatCard label="Personal-data fields" value={data.dataFieldsFound} tone="high" />
        <StatCard label="External services" value={data.thirdPartiesObserved} tone="medium" />
      </div>

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <Card>
          <CardBody className="flex flex-col items-center gap-3">
            <ScoreDial score={data.score} confidence={data.confidence} size={180} />
            <p className="text-center text-xs leading-relaxed text-ink-tertiary">
              {BAND_LABEL[data.band]} · {data.findingsCount} findings · {data.evidenceCount} evidence
              items
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Scope and options" description="What this run was permitted to do." />
          <CardBody className="space-y-5">
            <KeyValue
              columns={2}
              items={[
                { label: "Requested by", value: data.requestedBy },
                { label: "Started", value: formatDateTime(data.startedAt) },
                {
                  label: "Completed",
                  value: data.completedAt ? formatDateTime(data.completedAt) : "—",
                },
                { label: "Source", value: data.source === "live" ? "Live public crawl" : "Demonstration dataset" },
              ]}
            />
            <div>
              <p className="text-eyebrow mb-2">Options</p>
              <div className="flex flex-wrap gap-1.5">
                {optionEntries.map(([key, enabled]) => (
                  <Badge key={key} tone={enabled ? "success" : "neutral"} dot>
                    {titleCase(key)}
                  </Badge>
                ))}
              </div>
            </div>
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Findings by category" description="Where the risk indicators cluster." />
          <CardBody>
            <BarSeries points={findingsByCategory} colorTokens={["--chart-1", "--chart-3", "--chart-8", "--chart-7", "--chart-5", "--chart-2", "--chart-4", "--chart-6"]} />
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Run timeline" description="Agent activity recorded during the run." />
          <CardBody>
            <TimelineTrack
              items={script.slice(0, 10).map((event) => ({
                id: event.id,
                at: `+${Math.round(event.at / 1000)}s`,
                title: event.message,
                detail: `${AGENT_LABEL[event.agentId]} agent`,
                tone:
                  event.tone === "critical"
                    ? "critical"
                    : event.tone === "warning"
                      ? "medium"
                      : event.tone === "positive"
                        ? "success"
                        : "neutral",
              }))}
            />
          </CardBody>
        </Card>
      </div>

      <div>
        <SectionTitle title="Jump into the detail" description="Every view reads from this assessment." />
        <div className="grid gap-3 sm:grid-cols-3">
          {[
            { href: routes.xray, icon: Crosshair, label: "Privacy X-Ray", detail: `${data.dataFieldsFound} discovered data categories` },
            { href: routes.dataFlow, icon: GitBranch, label: "Data Flow", detail: "Principal to third party" },
            { href: routes.evidence, icon: FileSearch, label: "Evidence Vault", detail: `${data.evidenceCount} captured artefacts` },
          ].map((item) => (
            <Link
              key={item.href}
              href={item.href}
              className="flex items-start gap-3 rounded-lg border border-line bg-surface p-4 transition-all duration-base hover:-translate-y-0.5 hover:border-line-strong hover:shadow-sm"
            >
              <item.icon className="mt-0.5 h-4 w-4 shrink-0 text-burnt" aria-hidden />
              <span>
                <span className="block text-sm font-medium text-ink">{item.label}</span>
                <span className="mt-0.5 block text-xs text-ink-tertiary">{item.detail}</span>
              </span>
            </Link>
          ))}
        </div>
      </div>

      <p className="text-xs text-ink-tertiary">
        {findings.data?.length ?? 0} findings loaded from the demonstration dataset.
      </p>
    </div>
  );
}
