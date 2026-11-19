"use client";

import { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  ClipboardCheck,
  ShieldAlert,
  TrendingUp,
  TriangleAlert,
} from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader, SectionTitle } from "@/components/common/PageHeader";
import { Reveal } from "@/components/common/Reveal";
import { StatCard } from "@/components/common/StatCard";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Notice, SkeletonBlock } from "@/components/ui/Feedback";
import { Segmented } from "@/components/ui/Segmented";
import { AreaTrend } from "@/components/viz/AreaTrend";
import { BarSeries } from "@/components/viz/BarSeries";
import { DonutBreakdown } from "@/components/viz/DonutBreakdown";
import { Heatmap } from "@/components/viz/Heatmap";
import { PostureOrbit } from "@/components/viz/PostureOrbit";
import { ScoreDial } from "@/components/viz/ScoreDial";
import { routes } from "@/config/routes";
import { useService } from "@/hooks/useService";
import { formatDateTime, relativeTime } from "@/lib/format";
import { assessmentPhrase } from "@/lib/risk";
import { getPostureDashboard } from "@/services/organisationService";
import { listFindings } from "@/services/findingService";

export function CommandCentre() {
  const dashboard = useService(() => getPostureDashboard(), []);
  const findings = useService(() => listFindings(), []);
  const [activeSegment, setActiveSegment] = useState<string | null>(null);
  const [hiddenSeries, setHiddenSeries] = useState<string[]>([]);
  const [trendRange, setTrendRange] = useState<"6m" | "12m">("12m");
  const [severityFilter, setSeverityFilter] = useState<string | null>(null);

  const data = dashboard.data;

  const trend = useMemo(() => {
    if (!data) return [];
    return data.trend.map((series) => ({
      ...series,
      points: trendRange === "6m" ? series.points.slice(-6) : series.points,
    }));
  }, [data, trendRange]);

  const topFindings = useMemo(() => {
    const list = findings.data ?? [];
    const filtered = severityFilter
      ? list.filter((item) => item.severity === severityFilter.toLowerCase())
      : list;
    return filtered
      .filter((item) => item.status !== "closed" && item.status !== "verified")
      .sort((a, b) => b.confidence - a.confidence)
      .slice(0, 5);
  }, [findings.data, severityFilter]);

  if (dashboard.loading || !data) {
    return (
      <div className="space-y-6">
        <SkeletonBlock rows={2} />
        <div className="grid gap-4 lg:grid-cols-3">
          <SkeletonBlock rows={8} />
          <SkeletonBlock rows={8} />
          <SkeletonBlock rows={8} />
        </div>
      </div>
    );
  }

  const org = data.organisation;
  const activeSegmentData = data.segments.find((segment) => segment.id === activeSegment);

  return (
    <div className="space-y-8">
      <PageHeader
        eyebrow="Nexus Command Centre"
        title="Organisation Privacy Posture"
        description={
          <>
            {org.legalName} · {org.sector} · {org.monitoredDomains.length} monitored domains.{" "}
            {assessmentPhrase(org.postureBand)}.
          </>
        }
        meta={
          <>
            <DemoBadge />
            <span className="text-xs text-ink-tertiary">
              Last assessment {relativeTime(org.lastAssessmentAt)} ·{" "}
              {formatDateTime(org.lastAssessmentAt)}
            </span>
          </>
        }
        actions={
          <>
            <Link href={routes.websiteIntelligence}>
              <Button variant="secondary" iconLeft={<ClipboardCheck className="h-4 w-4" />}>
                New assessment
              </Button>
            </Link>
            <Link href={routes.findings}>
              <Button iconRight={<ArrowRight className="h-4 w-4" />}>Review findings</Button>
            </Link>
          </>
        }
      />

      <Notice tone="warning">
        These outputs are automated risk indicators and potential compliance gaps that require human
        review. Nexus does not certify compliance.
      </Notice>

      {/* posture row */}
      <div className="grid gap-4 lg:grid-cols-[320px_1fr]">
        <Reveal>
          <Card className="h-full">
            <CardBody className="flex h-full flex-col items-center justify-center gap-4">
              <ScoreDial score={org.postureScore} confidence={org.postureConfidence} />
              <dl className="grid w-full grid-cols-2 gap-3 border-t border-line-subtle pt-4 text-center">
                <div>
                  <dt className="text-2xs uppercase tracking-[0.1em] text-ink-tertiary">Findings</dt>
                  <dd className="tabular mt-1 text-lg font-semibold text-ink">
                    {findings.data?.length ?? 0}
                  </dd>
                </div>
                <div>
                  <dt className="text-2xs uppercase tracking-[0.1em] text-ink-tertiary">Evidence</dt>
                  <dd className="tabular mt-1 text-lg font-semibold text-ink">83</dd>
                </div>
              </dl>
            </CardBody>
          </Card>
        </Reveal>

        <Reveal delay={0.05}>
          <Card className="h-full">
            <CardHeader
              title="Privacy Posture Orbit"
              description="Radius encodes the score for each requirement area. Select a segment for detail."
              actions={
                activeSegment ? (
                  <Button size="sm" variant="ghost" onClick={() => setActiveSegment(null)}>
                    Clear selection
                  </Button>
                ) : null
              }
            />
            <CardBody className="grid items-center gap-6 lg:grid-cols-[1fr_260px]">
              <PostureOrbit
                segments={data.segments}
                activeId={activeSegment}
                onActivate={setActiveSegment}
              />
              <div className="space-y-3">
                {activeSegmentData ? (
                  <>
                    <p className="text-eyebrow">{activeSegmentData.label}</p>
                    <p className="tabular font-display text-4xl font-semibold text-ink">
                      {activeSegmentData.score}
                      <span className="text-lg text-ink-tertiary">/100</span>
                    </p>
                    <p className="text-sm leading-relaxed text-ink-secondary">
                      {activeSegmentData.findings} open finding
                      {activeSegmentData.findings === 1 ? "" : "s"} contribute to this area.
                    </p>
                    <Link href={routes.findings}>
                      <Button size="sm" variant="secondary" fullWidth>
                        View related findings
                      </Button>
                    </Link>
                  </>
                ) : (
                  <ul className="space-y-1.5">
                    {data.segments.map((segment) => (
                      <li key={segment.id}>
                        <button
                          type="button"
                          onClick={() => setActiveSegment(segment.id)}
                          className="flex w-full items-center justify-between rounded-sm px-2 py-1.5 text-left text-xs transition-colors hover:bg-subtle"
                        >
                          <span className="text-ink-secondary">{segment.label}</span>
                          <span className="tabular font-medium text-ink">{segment.score}</span>
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>
            </CardBody>
          </Card>
        </Reveal>
      </div>

      {/* metrics */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        {[
          { label: "Critical", value: 3, tone: "critical" as const, hint: "Immediate attention" },
          { label: "High", value: 7, tone: "high" as const, hint: "Scheduled this sprint" },
          { label: "Medium", value: 7, tone: "medium" as const, hint: "Backlog with owners" },
          { label: "Resolved", value: 4, tone: "success" as const, delta: 2, hint: "Verified since last run" },
          { label: "Pending Review", value: 6, tone: "neutral" as const, hint: "Needs human judgement" },
        ].map((metric) => (
          <StatCard
            key={metric.label}
            label={metric.label}
            value={metric.value}
            tone={metric.tone}
            delta={metric.delta}
            hint={metric.hint}
            active={severityFilter === metric.label}
            onClick={
              ["Critical", "High", "Medium"].includes(metric.label)
                ? () => setSeverityFilter(severityFilter === metric.label ? null : metric.label)
                : undefined
            }
          />
        ))}
      </div>

      {/* charts */}
      <div className="grid gap-4 lg:grid-cols-2">
        <Reveal>
          <Card className="h-full">
            <CardHeader
              title="Compliance Trend"
              description="Overall, consent and transparency posture over time."
              icon={<TrendingUp className="h-4 w-4" />}
              actions={
                <Segmented
                  label="Trend range"
                  options={[
                    { value: "6m", label: "6M" },
                    { value: "12m", label: "12M" },
                  ]}
                  value={trendRange}
                  onChange={setTrendRange}
                />
              }
            />
            <CardBody>
              <AreaTrend
                series={trend}
                hiddenSeries={hiddenSeries}
                onToggleSeries={(name) =>
                  setHiddenSeries((current) =>
                    current.includes(name)
                      ? current.filter((item) => item !== name)
                      : [...current, name],
                  )
                }
                summary="Overall posture improved from 58 to 78 over twelve months; consent posture remains the weakest line."
              />
            </CardBody>
          </Card>
        </Reveal>

        <Reveal delay={0.04}>
          <Card className="h-full">
            <CardHeader
              title="Risk Distribution"
              description="Open findings by severity. Select a slice to filter the list below."
              icon={<ShieldAlert className="h-4 w-4" />}
            />
            <CardBody>
              <DonutBreakdown
                points={data.riskDistribution}
                centreLabel="Findings"
                selected={severityFilter}
                onSelect={(label) =>
                  setSeverityFilter(severityFilter === label ? null : label)
                }
              />
            </CardBody>
          </Card>
        </Reveal>

        <Reveal>
          <Card className="h-full">
            <CardHeader title="Consent Maturity" description="Score by consent dimension." />
            <CardBody>
              <BarSeries
                points={data.consentMaturity}
                colorTokens={["--chart-1", "--chart-3", "--chart-8", "--chart-5", "--chart-2", "--chart-4"]}
              />
              <Link href={routes.consent}>
                <Button size="sm" variant="ghost" className="mt-4">
                  Open Consent Intelligence
                </Button>
              </Link>
            </CardBody>
          </Card>
        </Reveal>

        <Reveal delay={0.04}>
          <Card className="h-full">
            <CardHeader title="Findings by Stage" description="Compliance gaps by resolution stage." />
            <CardBody>
              <BarSeries
                points={data.remediationProgress}
                colorTokens={["--chart-7", "--chart-3", "--chart-2", "--chart-5", "--chart-6", "--chart-4"]}
              />
              <Link href={routes.findings}>
                <Button size="sm" variant="ghost" className="mt-4">
                  Review All Findings
                </Button>
              </Link>
            </CardBody>
          </Card>
        </Reveal>

        <Reveal>
          <Card className="h-full">
            <CardHeader
              title="Agent Confidence"
              description="Average confidence per assessment agent."
            />
            <CardBody>
              <BarSeries points={data.agentConfidence} suffix="%" colorTokens={["--chart-2"]} />
            </CardBody>
          </Card>
        </Reveal>

        <Reveal delay={0.04}>
          <Card className="h-full">
            <CardHeader
              title="Compliance Heatmap"
              description="Score by domain and requirement area."
            />
            <CardBody>
              <Heatmap cells={data.heatmap.cells} rows={data.heatmap.rows} columns={data.heatmap.columns} />
            </CardBody>
          </Card>
        </Reveal>
      </div>

      {/* findings preview */}
      <div>
        <SectionTitle
          title={severityFilter ? `Open findings · ${severityFilter}` : "Highest-confidence open findings"}
          description="Sorted by confidence. Every finding links to its evidence."
          actions={
            <div className="flex gap-2">
              {severityFilter ? (
                <Button size="sm" variant="ghost" onClick={() => setSeverityFilter(null)}>
                  Clear filter
                </Button>
              ) : null}
              <Link href={routes.findings}>
                <Button size="sm" variant="secondary">
                  All findings
                </Button>
              </Link>
            </div>
          }
        />
        {findings.loading ? (
          <SkeletonBlock rows={5} />
        ) : topFindings.length === 0 ? (
          <Notice tone="success">No open findings match this filter.</Notice>
        ) : (
          <ul className="space-y-2">
            {topFindings.map((finding) => (
              <li key={finding.id}>
                <Link
                  href={routes.finding(finding.id)}
                  className="flex items-start gap-4 rounded-lg border border-line bg-surface p-4 transition-all duration-base hover:-translate-y-0.5 hover:border-line-strong hover:shadow-sm"
                >
                  <TriangleAlert
                    aria-hidden
                    className={
                      finding.severity === "critical"
                        ? "mt-0.5 h-4 w-4 shrink-0 text-risk-critical"
                        : finding.severity === "high"
                          ? "mt-0.5 h-4 w-4 shrink-0 text-risk-high"
                          : "mt-0.5 h-4 w-4 shrink-0 text-risk-medium"
                    }
                  />
                  <span className="min-w-0 flex-1">
                    <span className="block text-sm font-medium text-ink">{finding.title}</span>
                    <span className="mt-1 block text-xs leading-relaxed text-ink-secondary">
                      {finding.whereFound[0]}
                      {finding.whereFound.length > 1
                        ? ` and ${finding.whereFound.length - 1} more`
                        : ""}
                    </span>
                  </span>
                  <span className="tabular shrink-0 text-xs text-ink-tertiary">
                    {finding.confidence.toFixed(2)}
                  </span>
                </Link>
              </li>
            ))}
          </ul>
        )}
      </div>
    </div>
  );
}
