"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { AnimatePresence, motion } from "framer-motion";
import {
  ArrowUpRight,
  CheckCircle2,
  ChevronRight,
  CircleAlert,
  Download,
  ExternalLink,
  FileCheck2,
  Globe2,
  History,
  Loader2,
  LockKeyhole,
  Radar,
  RefreshCw,
  ScanSearch,
  Shield,
  Sparkles,
  Target,
  TriangleAlert,
  XCircle,
} from "lucide-react";
import { review2Service } from "@/services/review2Service";
import type {
  AssessmentHistoryItem,
  DashboardOverview,
  LiveAssessment,
  LiveEvidence,
  LiveRequirement,
} from "@/types/liveAssessment";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { routes } from "@/config/routes";

type WorkspaceView = "scan" | "dashboard" | "evidence" | "history" | "extension";

const statusLabel: Record<string, string> = {
  pass: "PASS",
  review: "REVIEW",
  fail: "FAIL",
  insufficient_evidence: "INSUFFICIENT",
  not_applicable: "N/A",
};

function statusClass(result: string) {
  if (result === "pass") return "text-risk-resolved border-risk-resolved/25 bg-risk-resolved/5";
  if (result === "fail") return "text-risk-critical border-risk-critical/25 bg-risk-critical/5";
  if (result === "insufficient_evidence") return "text-evidence border-evidence/25 bg-evidence/5";
  if (result === "not_applicable") return "text-ink-tertiary border-line bg-subtle";
  return "text-risk-medium border-risk-medium/25 bg-risk-medium/5";
}

function bandLabel(band?: string) {
  return band ? `${band.charAt(0).toUpperCase()}${band.slice(1)} risk` : "Waiting";
}

function ScoreRing({ score }: { score: number }) {
  const radius = 64;
  const circumference = 2 * Math.PI * radius;
  const dash = Math.max(0, Math.min(100, score)) / 100 * circumference;
  return (
    <div className="relative h-40 w-40 shrink-0">
      <svg viewBox="0 0 160 160" className="-rotate-90 h-full w-full">
        <circle cx="80" cy="80" r={radius} fill="none" stroke="rgb(var(--border))" strokeWidth="10" />
        <motion.circle
          cx="80"
          cy="80"
          r={radius}
          fill="none"
          stroke="rgb(var(--accent-burnt))"
          strokeWidth="10"
          strokeLinecap="round"
          strokeDasharray={`${dash} ${circumference}`}
          initial={{ strokeDasharray: `0 ${circumference}` }}
          animate={{ strokeDasharray: `${dash} ${circumference}` }}
          transition={{ duration: 0.9, ease: "easeOut" }}
        />
      </svg>
      <div className="absolute inset-0 grid place-items-center text-center">
        <div>
          <div className="font-display text-4xl font-semibold tabular text-ink">{score}</div>
          <div className="text-2xs uppercase tracking-[0.15em] text-ink-tertiary">/ 100</div>
        </div>
      </div>
    </div>
  );
}

function StatusBadge({ result }: { result: string }) {
  return (
    <span className={`inline-flex shrink-0 items-center whitespace-nowrap rounded-full border px-2 py-0.5 font-mono text-[10px] font-semibold leading-none tracking-[0.06em] ${statusClass(result)}`}>
      {statusLabel[result] ?? result}
    </span>
  );
}

function Stat({ label, value, detail }: { label: string; value: string | number; detail: string }) {
  return (
    <div className="rounded-xl border border-line bg-surface p-4">
      <p className="text-eyebrow">{label}</p>
      <p className="mt-1 font-display text-2xl font-semibold tabular text-ink">{value}</p>
      <p className="mt-1 text-2xs text-ink-tertiary">{detail}</p>
    </div>
  );
}

function progressTone(result?: string) {
  if (result === "pass") return "bg-risk-resolved";
  if (result === "fail") return "bg-risk-critical";
  if (result === "insufficient_evidence") return "bg-evidence";
  if (result === "not_applicable") return "bg-line-strong";
  if (result === "review") return "bg-risk-medium";
  return "bg-burnt";
}

function ProgressBar({ value, result }: { value: number; result?: string }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-subtle">
      <motion.div
        className={`h-full rounded-full ${progressTone(result)}`}
        initial={{ width: 0 }}
        animate={{ width: `${Math.max(0, Math.min(100, value))}%` }}
        transition={{ duration: 0.6 }}
      />
    </div>
  );
}

function RequirementHeatmap({
  assessment,
  selected,
  onSelect,
}: {
  assessment: LiveAssessment;
  selected: string | null;
  onSelect: (item: LiveRequirement) => void;
}) {
  return (
    <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {assessment.requirements.map((item) => (
        <button
          type="button"
          key={item.id}
          onClick={() => onSelect(item)}
          className={`group flex h-full min-w-0 flex-col overflow-hidden rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm ${
            selected === item.id ? "border-burnt/60 bg-burnt/5 ring-1 ring-burnt/20" : "border-line bg-surface hover:border-line-strong"
          }`}
        >
          <div className="flex w-full min-w-0 items-center justify-between gap-2">
            <p className="min-w-0 truncate font-mono text-[10px] font-medium text-ink-tertiary" title={item.reference}>
              {item.reference}
            </p>
            <StatusBadge result={item.result} />
          </div>
          <p className="mt-2.5 line-clamp-2 min-h-[2.5rem] text-sm font-semibold leading-snug text-ink">
            {item.title}
          </p>
          <div className="mt-auto w-full pt-3">
            <ProgressBar value={item.score} result={item.result} />
            <div className="mt-1.5 flex items-center justify-between gap-2 text-[10px] text-ink-tertiary">
              <span className="truncate capitalize">{item.category.replace(/_/g, " ")}</span>
              <span className="shrink-0 font-mono font-medium text-ink-secondary">{item.score}/100</span>
            </div>
          </div>
        </button>
      ))}
    </div>
  );
}

function RequirementTrace({ item }: { item: LiveRequirement | null }) {
  if (!item) {
    return <div className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-ink-tertiary">Select a requirement to inspect its rules and evidence.</div>;
  }

  return (
    <AnimatePresence mode="wait">
      <motion.div key={item.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="space-y-3">
        <div className="rounded-xl border border-line bg-surface p-5">
          <div className="flex flex-wrap items-start justify-between gap-3">
            <div>
              <p className="text-eyebrow">{item.reference}</p>
              <h3 className="mt-1 font-display text-xl font-semibold text-ink">{item.title}</h3>
              <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-secondary">{item.summary}</p>
            </div>
            <StatusBadge result={item.result} />
          </div>
          <div className="mt-5">
            <div className="mb-2 flex justify-between text-xs text-ink-tertiary">
              <span>Requirement posture</span><span className="font-mono">{item.score}/100</span>
            </div>
            <ProgressBar value={item.score} result={item.result} />
          </div>
        </div>
        {item.rules.map((trace) => (
          <div key={trace.rule.id} className="rounded-xl border border-line bg-subtle p-4">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div>
                <p className="font-mono text-[10px] text-ink-tertiary">{trace.rule.id}</p>
                <p className="mt-1 text-sm font-semibold text-ink">{trace.rule.title}</p>
              </div>
              <div className="flex gap-2"><StatusBadge result={trace.result} /><span className="rounded-full border border-line bg-surface px-2 py-1 font-mono text-[10px] text-ink-secondary">{Math.round(trace.rule.confidence * 100)}% confidence</span></div>
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-secondary">{trace.rationale}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-3">
              <div><p className="text-eyebrow">Method</p><p className="mt-1 text-xs text-ink">{trace.method || "Evidence heuristic"}</p></div>
              <div><p className="text-eyebrow">Evidence</p><p className="mt-1 font-mono text-xs text-ink">{trace.evidenceCount} artifact{trace.evidenceCount === 1 ? "" : "s"}</p></div>
              <div><p className="text-eyebrow">Contribution</p><p className="mt-1 font-mono text-xs text-ink">{trace.score}/100</p></div>
            </div>
            <div className="mt-3 flex flex-wrap gap-1.5">
              {trace.rule.evidenceIds.length ? trace.rule.evidenceIds.map((id) => <span key={id} className="rounded-md border border-evidence/20 bg-evidence/5 px-2 py-1 font-mono text-[10px] text-evidence">{id}</span>) : <span className="text-xs text-ink-tertiary">No observable evidence linked.</span>}
            </div>
          </div>
        ))}
      </motion.div>
    </AnimatePresence>
  );
}

function Findings({ assessment }: { assessment: LiveAssessment }) {
  const findings = assessment.findings.slice(0, 8);
  return (
    <div className="space-y-2">
      {findings.length ? findings.map((finding) => (
        <div key={finding.id} className="flex gap-3 rounded-xl border border-line bg-surface p-4">
          <div className="mt-0.5">
            {finding.severity === "critical" || finding.severity === "high" ? <CircleAlert className="h-4 w-4 text-risk-critical" /> : <TriangleAlert className="h-4 w-4 text-risk-medium" />}
          </div>
          <div className="min-w-0 flex-1">
            <div className="flex flex-wrap items-center justify-between gap-2">
              <p className="text-sm font-semibold text-ink">{finding.title}</p>
              <span className="font-mono text-[10px] uppercase tracking-[0.08em] text-ink-tertiary">{finding.severity}</span>
            </div>
            <p className="mt-1 text-xs leading-relaxed text-ink-secondary">{finding.suggestedRemediation}</p>
          </div>
        </div>
      )) : (
        <div className="rounded-xl border border-dashed border-line p-6 text-center text-sm text-ink-tertiary">No review findings were produced for this assessment.</div>
      )}
    </div>
  );
}

function AssessmentSummary({ assessment }: { assessment: LiveAssessment }) {
  return (
    <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
      <Stat label="Score" value={`${assessment.score}/100`} detail={bandLabel(assessment.band)} />
      <Stat label="Confidence" value={`${Math.round(assessment.confidence * 100)}%`} detail="Average rule confidence" />
      <Stat label="Evidence" value={`${assessment.evidenceCoverage}%`} detail="Rules linked to evidence" />
      <Stat label="Rules" value={assessment.evaluatedRules} detail={`${assessment.requirementsEvaluated} requirements evaluated`} />
    </div>
  );
}

function Scanner({
  assessment,
  onComplete,
}: {
  assessment: LiveAssessment | null;
  onComplete: (assessment: LiveAssessment) => void;
}) {
  const [url, setUrl] = useState("");
  const [running, setRunning] = useState(false);
  const [progress, setProgress] = useState(0);
  const [stage, setStage] = useState("Ready to scan");
  const [error, setError] = useState<string | null>(null);

  async function run() {
    const normalized = url.trim();
    if (!normalized) return;
    setRunning(true);
    setError(null);
    setProgress(5);
    setStage("Connecting to website…");
    const steps = [
      [15, "Connecting to website…"],
      [28, "Discovering relevant pages…"],
      [42, "Finding privacy policies…"],
      [58, "Extracting evidence…"],
      [72, "Analysing privacy disclosures…"],
      [85, "Evaluating DPDP requirements…"],
      [94, "Preparing assessment results…"],
    ] as const;
    let timer = window.setInterval(() => {
      setProgress((p) => {
        const next = steps.find(([threshold]) => p < threshold);
        if (next) {
          setStage(next[1]);
          return Math.min(next[0], p + 4);
        }
        return p;
      });
    }, 300);
    try {
      const result = await review2Service.runLive(normalized);
      window.clearInterval(timer);
      setProgress(100);
      setStage("Assessment complete");
      onComplete(result);
      setUrl(normalized);
    } catch (cause) {
      window.clearInterval(timer);
      setError(cause instanceof Error ? cause.message : "The assessment could not be completed.");
      setStage("Scan failed");
    } finally {
      setRunning(false);
    }
  }

  return (
    <Card className="overflow-hidden border-burnt/20">
      <div className="bg-gradient-to-br from-surface to-subtle p-5 sm:p-7">
        <div className="flex flex-col gap-5 lg:flex-row lg:items-end">
          <div className="flex-1">
            <div className="flex items-center gap-2 text-2xs font-mono uppercase tracking-[0.14em] text-burnt">
              <Radar className="h-3.5 w-3.5" /> Live website assessment
            </div>
            <h1 className="mt-2 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">Assess website privacy readiness.</h1>
            <p className="mt-3 max-w-2xl text-sm leading-relaxed text-ink-secondary">
              Enter a public website. Nexus crawls observable same-origin pages, extracts privacy-related evidence, maps it to the project requirement catalogue and returns an explainable assessment.
            </p>
          </div>
        </div>
        <div className="mt-5 flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Globe2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-tertiary" />
            <input
              value={url}
              onChange={(e) => setUrl(e.target.value)}
              onKeyDown={(e) => { if (e.key === "Enter") void run(); }}
              placeholder="https://example.com"
              aria-label="Website URL"
              className="h-12 w-full rounded-lg border border-line bg-surface pl-9 pr-3 text-sm text-ink outline-none transition focus:border-burnt/60 focus:ring-2 focus:ring-burnt/10"
            />
          </div>
          <Button variant="accent" onClick={() => void run()} disabled={running || !url.trim()} iconLeft={running ? <Loader2 className="h-4 w-4 animate-spin" /> : <ScanSearch className="h-4 w-4" />}>
            {running ? "Scanning…" : "Start scan"}
          </Button>
        </div>
        <div className="mt-4 flex flex-wrap items-center gap-2 text-[11px] text-ink-tertiary">
          <span className="inline-flex items-center gap-1.5"><LockKeyhole className="h-3 w-3" /> Public pages only</span>
          <span>•</span><span>No form submission</span><span>•</span><span>Missing evidence ≠ confirmed violation</span>
        </div>
        {running || progress > 0 ? (
          <div className="mt-5 rounded-xl border border-line bg-surface p-4">
            <div className="flex items-center justify-between gap-3 text-xs">
              <span className="font-medium text-ink">{stage}</span><span className="font-mono text-ink-tertiary">{progress}%</span>
            </div>
            <div className="mt-2"><ProgressBar value={progress} /></div>
          </div>
        ) : null}
        {error ? <div className="mt-4 rounded-lg border border-risk-critical/25 bg-risk-critical/5 p-3 text-xs text-risk-critical">{error}</div> : null}
      </div>
      {assessment ? (
        <div className="border-t border-line p-5 sm:p-7">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div><p className="text-eyebrow">Latest assessment</p><p className="mt-1 text-sm font-semibold text-ink">{assessment.target?.url ?? "Assessment result"}</p></div>
            <Link href={routes.dashboard} className="inline-flex items-center gap-1 text-xs font-medium text-burnt hover:underline">Open dashboard <ArrowUpRight className="h-3.5 w-3.5" /></Link>
          </div>
          <div className="mt-4"><AssessmentSummary assessment={assessment} /></div>
        </div>
      ) : null}
    </Card>
  );
}

function CommercialDashboard({
  assessment,
  history,
  overview,
  onStartScan,
}: {
  assessment: LiveAssessment;
  history: AssessmentHistoryItem[];
  overview: DashboardOverview | null;
  onStartScan: () => void;
}) {
  const [selected, setSelected] = useState<LiveRequirement | null>(assessment.requirements[0] ?? null);
  useEffect(() => {
    setSelected(assessment.requirements[0] ?? null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assessment.assessmentId]);

  const totalAssessed  = overview?.totalWebsitesAssessed ?? history.length;
  const avgScore       = overview?.averageComplianceScore ?? assessment.score;
  const criticalCount  = overview?.criticalFindings ?? assessment.findings.filter(f => f.severity === "critical" || f.severity === "high").length;
  const openRemediation = overview?.activeRemediationTasks ?? 0;
  const latestHistory  = history.slice(0, 6).reverse();
  const topFindings    = assessment.findings.filter(f => f.severity === "critical" || f.severity === "high").slice(0, 5);

  const bandColor = assessment.band === "low" ? "text-risk-resolved" : assessment.band === "moderate" ? "text-risk-medium" : "text-risk-critical";
  const bandTone  = assessment.band === "low" ? "success" : assessment.band === "moderate" ? "medium" : "critical";

  return (
    <div className="space-y-6">
      {/* ── Executive Header ── */}
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-eyebrow">Executive Overview</p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">Privacy Compliance Intelligence</h2>
          <p className="mt-2 text-sm text-ink-secondary">
            Live data from your assessment portfolio · Last updated {new Date(assessment.generatedAt).toLocaleString()}
          </p>
        </div>
        <Button variant="accent" iconLeft={<ScanSearch className="h-4 w-4" />} onClick={onStartScan}>
          New Assessment
        </Button>
      </div>

      {/* ── 5 Executive KPI Metrics ── */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-5">
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-eyebrow">Websites Assessed</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">{totalAssessed}</p>
          <p className="mt-1 text-xs text-ink-tertiary">Unique public domains</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-eyebrow">Portfolio Average</p>
          <p className={`mt-2 font-display text-3xl font-semibold ${avgScore >= 70 ? "text-risk-resolved" : avgScore >= 50 ? "text-risk-medium" : "text-risk-critical"}`}>{avgScore}/100</p>
          <p className="mt-1 text-xs text-ink-tertiary">Compliance score</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-eyebrow">Critical / High Risks</p>
          <p className={`mt-2 font-display text-3xl font-semibold ${criticalCount > 0 ? "text-risk-critical" : "text-risk-resolved"}`}>{criticalCount}</p>
          <p className="mt-1 text-xs text-ink-tertiary">Open findings</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-eyebrow">Evidence Coverage</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">{assessment.evidenceCoverage}%</p>
          <p className="mt-1 text-xs text-ink-tertiary">{assessment.target?.evidenceIds?.length ?? 0} artefacts linked</p>
        </div>
        <div className="rounded-xl border border-line bg-surface p-4">
          <p className="text-eyebrow">Rules Evaluated</p>
          <p className="mt-2 font-display text-3xl font-semibold text-ink">{assessment.evaluatedRules}</p>
          <p className="mt-1 text-xs text-ink-tertiary">Latest scan</p>
        </div>
      </div>

      {/* ── Latest Assessment Spotlight ── */}
      <Card className="overflow-hidden border-burnt/20">
        <div className="grid gap-6 bg-gradient-to-br from-surface to-subtle p-5 sm:p-7 lg:grid-cols-[160px_1fr]">
          <div className="flex justify-center lg:justify-start"><ScoreRing score={assessment.score} /></div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={bandTone} dot>{bandLabel(assessment.band)}</Badge>
              <span className="rounded-full border border-line bg-surface px-2.5 py-1 text-[10px] font-semibold text-ink-secondary">
                Latest Assessment
              </span>
            </div>
            <h3 className="mt-3 font-display text-xl font-semibold text-ink truncate">{assessment.target?.url ?? "Demo assessment"}</h3>
            <p className="mt-1 text-sm text-ink-secondary">{assessment.target?.pagesScanned ?? 0} pages scanned · {assessment.evaluatedRules} rules · {Math.round(assessment.confidence * 100)}% confidence</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-4">
              {[
                { label: "PASS", value: assessment.pass, cls: "text-risk-resolved" },
                { label: "REVIEW", value: assessment.review, cls: "text-risk-medium" },
                { label: "FAIL", value: assessment.fail, cls: "text-risk-critical" },
                { label: "INSUFFICIENT", value: assessment.insufficient, cls: "text-evidence" },
              ].map(({ label, value, cls }) => (
                <div key={label} className="rounded-lg border border-line bg-surface px-3 py-2">
                  <p className={`font-mono text-lg font-semibold ${cls}`}>{value}</p>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-ink-tertiary">{label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </Card>

      {/* ── DPDP Requirement Status (full width so cards never overlap) ── */}
      <Card>
        <CardHeader
          title="DPDP Requirement Status"
          description="Select any statutory requirement below to inspect its underlying rule checks and supporting evidence."
          icon={<Target className="h-4 w-4" />}
        />
        <CardBody>
          <RequirementHeatmap assessment={assessment} selected={selected?.id ?? null} onSelect={setSelected} />
        </CardBody>
      </Card>

      {/* ── Requirement Trace (expandable) ── */}
      {selected && (
        <Card>
          <CardHeader title="Evidence trace" description={`Tracing: ${selected.reference} — ${selected.title}`} icon={<FileCheck2 className="h-4 w-4" />} />
          <CardBody><RequirementTrace item={selected} /></CardBody>
        </Card>
      )}

      {/* ── Critical Findings ── */}
      <Card>
        <CardHeader
          title="Critical Findings"
          description="Highest-severity privacy gaps surfaced by the latest assessment that merit immediate review."
          icon={<TriangleAlert className="h-4 w-4" />}
          actions={<Link href={routes.findings} className="text-xs font-medium text-burnt hover:underline">All findings</Link>}
        />
        <CardBody>
          {topFindings.length ? (
            <div className="grid gap-3 md:grid-cols-2">
              {topFindings.map(finding => (
                <div key={finding.id} className="flex gap-3 rounded-xl border border-line bg-surface p-4 transition hover:border-line-strong">
                  <div className="mt-0.5 shrink-0">
                    {finding.severity === "critical" ? <CircleAlert className="h-4 w-4 text-risk-critical" /> : <TriangleAlert className="h-4 w-4 text-risk-medium" />}
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-semibold leading-snug text-ink">{finding.title}</p>
                      <span className="shrink-0 rounded-full border border-line bg-subtle px-2 py-0.5 font-mono text-[10px] uppercase tracking-[0.06em] text-ink-tertiary">{finding.severity}</span>
                    </div>
                    <p className="mt-1.5 text-xs leading-relaxed text-ink-secondary">{finding.suggestedRemediation}</p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-line p-8 text-center">
              <CheckCircle2 className="mx-auto h-8 w-8 text-risk-resolved" />
              <p className="mt-2 text-sm font-medium text-ink">No critical findings</p>
              <p className="mt-1 text-xs text-ink-tertiary">The latest assessment identified no critical or high-severity gaps.</p>
            </div>
          )}
        </CardBody>
      </Card>

      {/* ── Assessment History Table ── */}
      <Card>
        <CardHeader
          title="Recent Assessments"
          description="All past runs stored by the backend engine."
          icon={<History className="h-4 w-4" />}
          actions={<Link href={routes.history} className="text-xs font-medium text-burnt hover:underline">Full history →</Link>}
        />
        <CardBody className="overflow-x-auto p-0">
          <table className="w-full min-w-[700px] text-left">
            <thead>
              <tr className="border-b border-line bg-subtle text-[10px] uppercase tracking-[0.12em] text-ink-tertiary">
                <th className="px-5 py-3">Website</th>
                <th className="px-5 py-3">Date</th>
                <th className="px-5 py-3">Score</th>
                <th className="px-5 py-3">Risk</th>
                <th className="px-5 py-3">Pages</th>
                <th className="px-5 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody>
              {history.slice(0, 8).map(item => (
                <tr key={item.assessmentId} className="border-b border-line last:border-0 hover:bg-subtle/60 transition">
                  <td className="px-5 py-3.5">
                    <div className="max-w-[260px] truncate text-sm font-medium text-ink">{item.url}</div>
                    <div className="mt-0.5 font-mono text-[10px] text-ink-tertiary">{item.assessmentId}</div>
                  </td>
                  <td className="px-5 py-3.5 text-xs text-ink-secondary">{new Date(item.createdAt).toLocaleDateString()}</td>
                  <td className="px-5 py-3.5">
                    <span className={`font-mono text-sm font-bold ${item.score >= 70 ? "text-risk-resolved" : item.score >= 50 ? "text-risk-medium" : "text-risk-critical"}`}>
                      {item.score}/100
                    </span>
                  </td>
                  <td className="px-5 py-3.5">
                    <Badge tone={item.band === "low" ? "success" : item.band === "moderate" ? "medium" : "critical"}>
                      {item.band}
                    </Badge>
                  </td>
                  <td className="px-5 py-3.5 font-mono text-xs text-ink-secondary">{item.pagesScanned}</td>
                  <td className="px-5 py-3.5 text-right">
                    <div className="flex justify-end gap-2">
                      <Link href={routes.assessment(item.assessmentId)} className="inline-flex items-center gap-1 text-xs font-medium text-burnt hover:underline">
                        View <ChevronRight className="h-3 w-3" />
                      </Link>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!history.length && (
            <div className="p-10 text-center">
              <Globe2 className="mx-auto h-10 w-10 text-ink-tertiary" />
              <p className="mt-3 text-sm font-medium text-ink">No assessments yet</p>
              <p className="mt-1 text-xs text-ink-tertiary">Use the scanner to run your first website privacy assessment.</p>
              <Button className="mt-4" variant="accent" iconLeft={<ScanSearch className="h-4 w-4" />} onClick={onStartScan}>
                Start First Assessment
              </Button>
            </div>
          )}
        </CardBody>
      </Card>

      {/* ── Score Trend ── */}
      {latestHistory.length > 1 && (
        <Card>
          <CardHeader title="Compliance Score Trend" description="Scores across recent assessment runs." icon={<History className="h-4 w-4" />} />
          <CardBody>
            <div className="h-32 w-full">
              <svg viewBox="0 0 800 140" className="h-full w-full">
                <polyline
                  points={latestHistory.map((item, i) => `${40 + i * (720 / Math.max(1, latestHistory.length - 1))},${125 - item.score * 1.05}`).join(" ")}
                  fill="none" stroke="rgb(var(--accent-burnt))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round"
                />
                {latestHistory.map((item, i) => (
                  <g key={item.assessmentId}>
                    <circle cx={40 + i * (720 / Math.max(1, latestHistory.length - 1))} cy={125 - item.score * 1.05} r="5" fill="rgb(var(--accent-burnt))" />
                    <text x={40 + i * (720 / Math.max(1, latestHistory.length - 1))} y={125 - item.score * 1.05 - 10} textAnchor="middle" fontSize="10" fill="rgb(var(--text-tertiary))">{item.score}</text>
                  </g>
                ))}
              </svg>
            </div>
          </CardBody>
        </Card>
      )}

      <div className="rounded-xl border border-ai/20 bg-ai-soft p-4 text-xs leading-relaxed text-ai">
        <strong>Research boundary:</strong> DPDP Nexus reports observable privacy evidence and rule-based readiness indicators derived from public website interfaces. It cannot verify private backend processing, internal data storage security, or contractual arrangements. Human/legal review remains necessary for formal compliance certification.
      </div>
    </div>
  );
}

function EvidenceView({ assessment, evidence }: { assessment: LiveAssessment | null; evidence: LiveEvidence[] }) {
  const [query, setQuery] = useState("");
  const filtered = evidence.filter((e) => `${e.title} ${e.excerpt} ${e.url} ${e.type}`.toLowerCase().includes(query.toLowerCase()));
  return (
    <div className="space-y-6">
      <div>
        <p className="text-eyebrow">Evidence explorer</p>
        <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">What the crawler actually saw</h2>
        <p className="mt-2 max-w-2xl text-sm text-ink-secondary">Every assessment result should be traceable to an observable page, excerpt or structured observation.</p>
      </div>
      <Card>
        <CardBody>
          <div className="flex flex-col gap-3 sm:flex-row">
            <input value={query} onChange={(e) => setQuery(e.target.value)} placeholder="Search evidence, category or URL…" className="h-11 flex-1 rounded-lg border border-line bg-surface px-3 text-sm text-ink outline-none focus:border-burnt/50" />
            <div className="rounded-lg border border-line bg-subtle px-3 py-2 text-xs text-ink-secondary">{filtered.length} artifacts</div>
          </div>
        </CardBody>
      </Card>
      {assessment ? <AssessmentSummary assessment={assessment} /> : null}
      <div className="space-y-3">
        {filtered.map((item) => (
          <Card key={item.id}>
            <CardBody>
              <div className="flex flex-col gap-3 lg:flex-row lg:items-start">
                <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-evidence/10 text-evidence"><FileCheck2 className="h-4 w-4" /></div>
                <div className="min-w-0 flex-1">
                  <div className="flex flex-wrap items-start justify-between gap-2">
                    <div><p className="font-mono text-[10px] text-ink-tertiary">{item.id}</p><h3 className="mt-1 text-sm font-semibold text-ink">{item.title}</h3></div>
                    <span className="rounded-full border border-line bg-subtle px-2 py-1 text-[10px] font-medium text-ink-secondary">{item.type.replace("web_", "")}</span>
                  </div>
                  <p className="mt-3 text-sm leading-relaxed text-ink-secondary">{item.excerpt}</p>
                  <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-[10px] text-ink-tertiary">
                    <span className="truncate">{item.url}</span><span>{Math.round(item.confidence * 100)}% confidence</span><span className="font-mono">{item.hash.slice(0, 18)}…</span>
                  </div>
                </div>
              </div>
            </CardBody>
          </Card>
        ))}
        {!filtered.length ? <div className="rounded-xl border border-dashed border-line p-10 text-center text-sm text-ink-tertiary">No evidence matches the current search.</div> : null}
      </div>
    </div>
  );
}

function HistoryView({ history }: { history: AssessmentHistoryItem[] }) {
  return (
    <div className="space-y-6">
      <div>
        <p className="text-eyebrow">History</p>
        <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">Past assessments</h2>
        <p className="mt-2 text-sm text-ink-secondary">Each row is a separate stored assessment. No synthetic history is added.</p>
      </div>
      <Card>
        <CardBody className="overflow-x-auto p-0">
          <table className="w-full min-w-[760px] text-left">
            <thead><tr className="border-b border-line bg-subtle text-[10px] uppercase tracking-[0.12em] text-ink-tertiary"><th className="px-5 py-3">Website</th><th className="px-5 py-3">Date</th><th className="px-5 py-3">Score</th><th className="px-5 py-3">Risk</th><th className="px-5 py-3">Confidence</th><th className="px-5 py-3">Pages</th><th className="px-5 py-3" /></tr></thead>
            <tbody>
              {history.map((item) => (
                <tr key={item.assessmentId} className="border-b border-line last:border-0 hover:bg-subtle/60">
                  <td className="px-5 py-4"><div className="max-w-[280px] truncate text-sm font-medium text-ink">{item.url}</div><div className="mt-1 font-mono text-[10px] text-ink-tertiary">{item.assessmentId}</div></td>
                  <td className="px-5 py-4 text-xs text-ink-secondary">{new Date(item.createdAt).toLocaleString()}</td>
                  <td className="px-5 py-4 font-mono text-sm font-semibold text-ink">{item.score}</td>
                  <td className="px-5 py-4"><span className="rounded-full border border-line bg-subtle px-2 py-1 text-[10px] font-medium text-ink-secondary">{bandLabel(item.band)}</span></td>
                  <td className="px-5 py-4 font-mono text-xs text-ink-secondary">{Math.round(item.confidence * 100)}%</td>
                  <td className="px-5 py-4 font-mono text-xs text-ink-secondary">{item.pagesScanned}</td>
                  <td className="px-5 py-4 text-right"><Link href={routes.assessment(item.assessmentId)} className="inline-flex items-center gap-1 text-xs font-medium text-burnt hover:underline">View <ChevronRight className="h-3.5 w-3.5" /></Link></td>
                </tr>
              ))}
            </tbody>
          </table>
          {!history.length ? <div className="p-10 text-center text-sm text-ink-tertiary">No assessments yet. Start a scan from the Scan tab.</div> : null}
        </CardBody>
      </Card>
    </div>
  );
}

function ExtensionView() {
  const [backendAlive, setBackendAlive] = useState<boolean | null>(null);

  useEffect(() => {
    fetch("/health")
      .then((r) => setBackendAlive(r.ok))
      .catch(() => setBackendAlive(false));
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <p className="text-eyebrow">Enterprise Browser Extension</p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">
            Instant DPDP compliance inspection in one click.
          </h2>
          <p className="mt-1 max-w-2xl text-sm leading-relaxed text-ink-secondary">
            Inspect active website DOM privacy policies, tracking scripts, form personal data collection, and Section 6 consent symmetry directly while browsing.
          </p>
        </div>
        <div className="flex items-center gap-2 rounded-full border border-line bg-subtle px-3 py-1.5 text-xs">
          <span
            className={cn(
              "h-2 w-2 rounded-full",
              backendAlive === true
                ? "bg-emerald"
                : backendAlive === false
                  ? "bg-risk-high"
                  : "bg-ink-tertiary animate-pulse"
            )}
          />
          <span className="font-medium text-ink">
            {backendAlive === true
              ? "Backend Engine Connected (Port 8000)"
              : backendAlive === false
                ? "Backend Offline — Run START-DPDP-NEXUS.bat"
                : "Checking engine status…"}
          </span>
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardHeader
            title="Download Extension Packages"
            description="Pre-packaged Manifest V3 extensions for Google Chrome and Microsoft Edge."
            icon={<Download className="h-4 w-4" />}
          />
          <CardBody className="space-y-5">
            <div className="mx-auto max-w-[300px] rounded-2xl border border-line bg-surface p-5 shadow-sm">
              <div className="flex items-center gap-2">
                <div className="grid h-8 w-8 place-items-center rounded-lg bg-surface-inverse text-ink-inverse">
                  <Shield className="h-4 w-4" />
                </div>
                <div>
                  <p className="text-sm font-semibold text-ink">DPDP Nexus</p>
                  <p className="text-[10px] text-ink-tertiary">Privacy Intelligence Extension</p>
                </div>
              </div>
              <div className="mt-4 rounded-xl border border-line bg-subtle p-3.5">
                <p className="text-[10px] font-semibold uppercase tracking-wider text-ink-tertiary">ACTIVE TAB</p>
                <p className="mt-1 truncate text-xs font-medium text-ink">target-domain.in</p>
                <div className="mt-3 text-center">
                  <p className="font-display text-3xl font-semibold text-emerald">82</p>
                  <p className="text-[10px] uppercase tracking-[0.12em] text-ink-tertiary">readiness score</p>
                </div>
                <div className="mt-3 rounded-lg border border-emerald/20 bg-emerald/10 px-2.5 py-1 text-center text-[10px] font-semibold text-emerald">
                  LOW STATUTORY RISK
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
              <a
                href="/download/DPDP-NEXUS-CHROME-EXTENSION.zip"
                download="DPDP-NEXUS-CHROME-EXTENSION.zip"
                className="w-full inline-block"
              >
                <Button size="md" variant="primary" fullWidth iconLeft={<Download className="h-4 w-4" />}>
                  Download Chrome ZIP
                </Button>
              </a>
              <a
                href="/download/DPDP-NEXUS-EDGE-EXTENSION.zip"
                download="DPDP-NEXUS-EDGE-EXTENSION.zip"
                className="w-full inline-block"
              >
                <Button size="md" variant="secondary" fullWidth iconLeft={<Download className="h-4 w-4" />}>
                  Download Edge ZIP
                </Button>
              </a>
            </div>
            <p className="text-center text-xs text-ink-tertiary">
              Manifest V3 • 41 KB • Includes background worker, content script & options page.
            </p>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Installation Instructions"
            description="Follow these 6 simple steps to load the extension in under 60 seconds."
            icon={<ExternalLink className="h-4 w-4" />}
          />
          <CardBody className="space-y-4 text-sm text-ink-secondary">
            <ol className="space-y-3.5">
              <li className="flex gap-3 items-start">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/10 font-mono text-xs font-semibold text-accent">
                  1
                </span>
                <div>
                  <strong className="text-ink">Download the extension ZIP</strong> using the button on the left (Chrome or Edge).
                </div>
              </li>
              <li className="flex gap-3 items-start">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/10 font-mono text-xs font-semibold text-accent">
                  2
                </span>
                <div>
                  <strong className="text-ink">Extract the ZIP file</strong> to a permanent folder on your computer.
                </div>
              </li>
              <li className="flex gap-3 items-start">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/10 font-mono text-xs font-semibold text-accent">
                  3
                </span>
                <div>
                  <strong className="text-ink">Open extensions management:</strong>
                  <div className="mt-1 flex flex-wrap gap-2 text-xs">
                    <span className="rounded bg-subtle px-2 py-0.5 font-mono text-ink">chrome://extensions</span>
                    <span className="text-ink-tertiary">or</span>
                    <span className="rounded bg-subtle px-2 py-0.5 font-mono text-ink">edge://extensions</span>
                  </div>
                </div>
              </li>
              <li className="flex gap-3 items-start">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/10 font-mono text-xs font-semibold text-accent">
                  4
                </span>
                <div>
                  <strong className="text-ink">Enable Developer Mode</strong> using the toggle switch located in the top-right corner.
                </div>
              </li>
              <li className="flex gap-3 items-start">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/10 font-mono text-xs font-semibold text-accent">
                  5
                </span>
                <div>
                  <strong className="text-ink">Click "Load unpacked"</strong> in the top toolbar.
                </div>
              </li>
              <li className="flex gap-3 items-start">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-accent/10 font-mono text-xs font-semibold text-accent">
                  6
                </span>
                <div>
                  <strong className="text-ink">Select the extracted extension folder</strong> containing <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-xs">manifest.json</code>.
                </div>
              </li>
            </ol>
            <div className="rounded-xl border border-line bg-subtle p-3.5 text-xs text-ink-secondary">
              <strong>Connection Details:</strong> The extension automatically connects to your local engine at <code className="font-mono text-ink">http://localhost:8000</code>. When local engine is stopped, it automatically routes through cloud endpoints.
            </div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export function NexusWorkspace({ initialView }: { initialView: WorkspaceView }) {
  const [view, setView] = useState<WorkspaceView>(initialView);
  const [assessment, setAssessment] = useState<LiveAssessment | null>(null);
  const [history, setHistory] = useState<AssessmentHistoryItem[]>([]);
  const [evidence, setEvidence] = useState<LiveEvidence[]>([]);
  const [overview, setOverview] = useState<DashboardOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  async function load() {
    setLoading(true);
    setError(null);
    try {
      const [latest, historyResult] = await Promise.all([
        review2Service.latestLive(),
        review2Service.history(20),
      ]);
      setAssessment(latest);
      setHistory(historyResult.items);
      // Fetch overview in background (non-blocking)
      review2Service.overview().then(setOverview).catch(() => null);
      if (view === "evidence") {
        const evidenceResult = await review2Service.evidence(latest.assessmentId);
        setEvidence(evidenceResult.items);
      }
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The Nexus backend could not be reached.");
    } finally {
      setLoading(false);
    }
  }

  // eslint-disable-next-line react-hooks/exhaustive-deps
  useEffect(() => { void load(); }, [view]);

  async function handleComplete(next: LiveAssessment) {
    setAssessment(next);
    try {
      const historyResult = await review2Service.history(20);
      setHistory(historyResult.items);
      review2Service.overview().then(setOverview).catch(() => null);
      if (view === "evidence") {
        const evidenceResult = await review2Service.evidence(next.assessmentId);
        setEvidence(evidenceResult.items);
      }
    } catch {
      // The scan itself succeeded; history/evidence can be refreshed separately.
    }
  }

  if (loading && !assessment) {
    return <div className="grid min-h-[65vh] place-items-center"><div className="text-center"><Loader2 className="mx-auto h-9 w-9 animate-spin text-burnt" /><p className="mt-4 text-sm font-medium text-ink">Connecting to DPDP Nexus…</p><p className="mt-1 text-xs text-ink-tertiary">Starting the evidence-backed workspace.</p></div></div>;
  }

  if (error && !assessment) {
    return <div className="mx-auto max-w-2xl py-16"><Card><CardBody><div className="flex gap-3"><XCircle className="h-5 w-5 text-risk-critical" /><div><h2 className="font-semibold text-ink">Backend connection required</h2><p className="mt-2 text-sm text-ink-secondary">{error}</p><div className="mt-4 rounded-lg bg-subtle p-3 font-mono text-xs text-ink-secondary">python backend/server.py</div><Button className="mt-4" variant="accent" onClick={() => void load()} iconLeft={<RefreshCw className="h-4 w-4" />}>Retry</Button></div></div></CardBody></Card></div>;
  }

  return (
    <div className="space-y-6">
      {view === "scan" ? <Scanner assessment={assessment} onComplete={handleComplete} /> : null}
      {view === "dashboard" && assessment ? (
        <CommercialDashboard
          assessment={assessment}
          history={history}
          overview={overview}
          onStartScan={() => setView("scan")}
        />
      ) : null}
      {view === "evidence" ? <EvidenceView assessment={assessment} evidence={evidence} /> : null}
      {view === "history" ? <HistoryView history={history} /> : null}
      {view === "extension" ? <ExtensionView /> : null}
      {view !== "scan" && !assessment && !loading ? <div className="rounded-xl border border-dashed border-line p-10 text-center text-sm text-ink-tertiary">Run a scan first to populate the workspace.</div> : null}
    </div>
  );
}
