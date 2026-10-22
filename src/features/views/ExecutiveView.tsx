"use client";

import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader, SectionTitle } from "@/components/common/PageHeader";
import { StatCard } from "@/components/common/StatCard";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Notice, SkeletonBlock } from "@/components/ui/Feedback";
import { Progress } from "@/components/ui/Progress";
import { AreaTrend } from "@/components/viz/AreaTrend";
import { BarSeries } from "@/components/viz/BarSeries";
import { ScoreDial } from "@/components/viz/ScoreDial";
import { routes } from "@/config/routes";
import { useService } from "@/hooks/useService";
import { relativeTime } from "@/lib/format";
import { assessmentPhrase, severityRank } from "@/lib/risk";
import { listFindings } from "@/services/findingService";
import { getPostureDashboard } from "@/services/organisationService";

export function ExecutiveView() {
  const dashboard = useService(() => getPostureDashboard(), []);
  const findings = useService(() => listFindings(), []);

  if (dashboard.loading || !dashboard.data) return <SkeletonBlock rows={10} />;

  const org = dashboard.data.organisation;
  const list = findings.data ?? [];
  const unresolvedCritical = list.filter(
    (finding) =>
      finding.severity === "critical" && finding.status !== "closed" && finding.status !== "verified",
  );
  const topRisks = [...list]
    .filter((finding) => finding.status !== "closed" && finding.status !== "verified")
    .sort((a, b) => severityRank[b.severity] - severityRank[a.severity] || b.confidence - a.confidence)
    .slice(0, 5);

  const resolvedShare = Math.round(
    (list.filter((finding) => finding.status === "verified" || finding.status === "closed").length /
      Math.max(1, list.length)) *
      100,
  );

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Overview"
        title="Executive View"
        description="The short version: where the organisation stands, which way it is moving, and what is still unresolved."
        meta={
          <>
            <DemoBadge />
            <span className="text-xs text-ink-tertiary">
              Assessment {relativeTime(org.lastAssessmentAt)}
            </span>
          </>
        }
        actions={
          <Link href={routes.reports}>
            <Button iconRight={<ArrowRight className="h-4 w-4" />}>Executive report</Button>
          </Link>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <Card>
          <CardBody className="flex flex-col items-center gap-3">
            <ScoreDial score={org.postureScore} confidence={org.postureConfidence} size={180} />
            <p className="text-center text-sm leading-relaxed text-ink-secondary">
              {assessmentPhrase(org.postureBand)}.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Direction of travel" description="Twelve-month posture trend." />
          <CardBody>
            <AreaTrend
              series={dashboard.data.trend.slice(0, 1)}
              summary="Overall posture improved from 58 to 78 over twelve months."
            />
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard label="Unresolved critical" value={unresolvedCritical.length} tone="critical" hint="Needs a decision this week" />
        <StatCard label="Open findings" value={list.filter((f) => f.status === "open").length} tone="high" />
        <StatCard label="Resolved this cycle" value={list.filter((f) => f.status === "verified" || f.status === "closed").length} tone="success" delta={2} />
        <StatCard label="Posture change" value={4} tone="success" suffix=" pts" delta={4} hint="74 → 78 since last assessment" />
      </div>

      <div className="grid gap-4 lg:grid-cols-2">
        <Card>
          <CardHeader title="Top risks" description="Highest severity and confidence, still unresolved." />
          <CardBody>
            <ul className="space-y-2">
              {topRisks.map((finding, index) => (
                <li key={finding.id}>
                  <Link
                    href={routes.finding(finding.id)}
                    className="flex items-start gap-3 rounded-md border border-line bg-subtle px-3 py-2.5 transition-colors hover:border-line-strong"
                  >
                    <span className="tabular mt-0.5 text-xs font-semibold text-ink-tertiary">
                      {index + 1}
                    </span>
                    <span className="min-w-0 flex-1">
                      <span className="block text-sm font-medium text-ink">{finding.title}</span>
                      <span className="mt-0.5 block text-2xs uppercase tracking-[0.08em] text-ink-tertiary">
                        {finding.severity} · {finding.owner ?? "unassigned"}
                      </span>
                    </span>
                  </Link>
                </li>
              ))}
            </ul>
          </CardBody>
        </Card>

        <Card>
          <CardHeader title="Departments requiring attention" description="Open remediation load." />
          <CardBody className="space-y-5">
            <BarSeries points={dashboard.data.departmentLoad} colorTokens={["--chart-1"]} />
            <div>
              <SectionTitle title="Progress" description="Share of findings verified or closed." />
              <Progress value={resolvedShare} label="Findings resolved" showValue tone="success" />
            </div>
          </CardBody>
        </Card>
      </div>

      <Notice tone="warning">
        Figures describe automated assessment outputs. They are risk indicators for management
        attention, not a statement of legal compliance.
      </Notice>
    </div>
  );
}
