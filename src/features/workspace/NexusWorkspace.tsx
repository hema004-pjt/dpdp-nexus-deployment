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
  LiveAssessment,
  LiveEvidence,
  LiveRequirement,
} from "@/types/liveAssessment";
import { Button } from "@/components/ui/Button";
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
    <span className={`inline-flex items-center rounded-full border px-2 py-1 font-mono text-[10px] font-semibold tracking-[0.08em] ${statusClass(result)}`}>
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

function ProgressBar({ value }: { value: number }) {
  return (
    <div className="h-2 overflow-hidden rounded-full bg-subtle">
      <motion.div
        className="h-full rounded-full bg-burnt"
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
    <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
      {assessment.requirements.map((item) => (
        <button
          type="button"
          key={item.id}
          onClick={() => onSelect(item)}
          className={`group rounded-xl border p-4 text-left transition-all hover:-translate-y-0.5 hover:shadow-sm ${
            selected === item.id ? "border-burnt/50 bg-burnt/5" : "border-line bg-surface"
          }`}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <p className="font-mono text-[10px] text-ink-tertiary">{item.reference}</p>
              <p className="mt-1 line-clamp-2 text-sm font-semibold text-ink">{item.title}</p>
            </div>
            <StatusBadge result={item.result} />
          </div>
          <div className="mt-4">
            <ProgressBar value={item.score} />
            <div className="mt-1 flex items-center justify-between text-[10px] text-ink-tertiary">
              <span>{item.category.replace("_", " ")}</span>
              <span className="font-mono">{item.score}/100</span>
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
            <ProgressBar value={item.score} />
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
    setProgress(8);
    setStage("Validating public target…");
    const steps = [
      [25, "Discovering same-origin pages…"],
      [45, "Extracting privacy evidence…"],
      [65, "Mapping evidence to requirements…"],
      [82, "Evaluating rules and scoring…"],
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

function Dashboard({ assessment, history }: { assessment: LiveAssessment; history: AssessmentHistoryItem[] }) {
  const [selected, setSelected] = useState<LiveRequirement | null>(assessment.requirements[0] ?? null);
  // Reset selection only when a new assessment arrives — not on every requirements reference change.
  useEffect(() => {
    setSelected(assessment.requirements[0] ?? null);
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [assessment.assessmentId]);

  const counts = {
    pass: assessment.pass,
    review: assessment.review,
    fail: assessment.fail,
    insufficient: assessment.insufficient,
  };
  const total = counts.pass + counts.review + counts.fail + counts.insufficient;
  const segments = [
    { key: "pass", value: counts.pass, label: "Pass" },
    { key: "review", value: counts.review, label: "Review" },
    { key: "fail", value: counts.fail, label: "Fail" },
    { key: "insufficient", value: counts.insufficient, label: "Insufficient" },
  ];
  const latestHistory = history.slice(0, 8).reverse();
  const maxEvidence = Math.max(1, ...assessment.requirements.map((r) => r.rules.reduce((n, x) => n + x.evidenceCount, 0)));

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="text-eyebrow">Dashboard</p>
          <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">Privacy intelligence overview</h2>
          <p className="mt-2 text-sm text-ink-secondary">{assessment.target?.url ?? "Latest assessment"} · {assessment.target?.pagesScanned ?? 0} pages observed</p>
        </div>
        <div className="flex gap-2">
          <Button variant="secondary" iconLeft={<Download className="h-4 w-4" />} onClick={() => window.print()}>Print report</Button>
          <Button variant="secondary" iconLeft={<Download className="h-4 w-4" />} onClick={() => {
            const blob = new Blob([JSON.stringify(assessment, null, 2)], { type: "application/json" });
            const a = document.createElement("a");
            a.href = URL.createObjectURL(blob);
            a.download = `dpdp-nexus-${assessment.assessmentId}.json`;
            a.click();
            URL.revokeObjectURL(a.href);
          }}>Export JSON</Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        <div className="grid gap-6 p-5 sm:p-7 lg:grid-cols-[180px_1fr]">
          <div className="flex justify-center lg:justify-start"><ScoreRing score={assessment.score} /></div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <Badge tone={assessment.band === "low" ? "success" : assessment.band === "moderate" ? "medium" : "critical"} dot>{bandLabel(assessment.band)}</Badge>
              <span className="rounded-full border border-ai/20 bg-ai-soft px-2.5 py-1 text-[10px] font-semibold text-ai">Evidence-bounded</span>
            </div>
            <h3 className="mt-3 font-display text-2xl font-semibold text-ink">What the crawler could observe</h3>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-secondary">
              This score is a research/readiness indicator derived from observable website evidence and predefined rules. It is not a legal compliance certification.
            </p>
            <div className="mt-5"><AssessmentSummary assessment={assessment} /></div>
          </div>
        </div>
        <div className="grid grid-cols-2 border-t border-line sm:grid-cols-5">
          {[
            ["PASS", assessment.pass, "text-risk-resolved"],
            ["REVIEW", assessment.review, "text-risk-medium"],
            ["FAIL", assessment.fail, "text-risk-critical"],
            ["INSUFFICIENT", assessment.insufficient, "text-evidence"],
            ["N/A", assessment.notApplicable, "text-ink-tertiary"],
          ].map(([label, value, cls]) => (
            <div key={String(label)} className="border-r border-line px-4 py-3 last:border-r-0">
              <p className={`font-mono text-lg font-semibold ${cls}`}>{value}</p>
              <p className="text-[10px] uppercase tracking-[0.1em] text-ink-tertiary">{label}</p>
            </div>
          ))}
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[1.1fr_0.9fr]">
        <Card>
          <CardHeader title="Requirement heatmap" description="Click a card to trace the result back to rules and evidence." icon={<Target className="h-4 w-4" />} />
          <CardBody><RequirementHeatmap assessment={assessment} selected={selected?.id ?? null} onSelect={setSelected} /></CardBody>
        </Card>
        <Card>
          <CardHeader title="Result distribution" description="Current rule outcomes" icon={<Sparkles className="h-4 w-4" />} />
          <CardBody>
            <div className="mx-auto mt-2 h-44 w-44 rounded-full p-6" style={{
              background: total ? `conic-gradient(rgb(var(--accent-emerald)) 0 ${(counts.pass/total)*100}%, rgb(var(--accent-gold)) ${(counts.pass/total)*100}% ${((counts.pass+counts.review)/total)*100}%, rgb(var(--accent-burnt)) ${((counts.pass+counts.review)/total)*100}% ${((counts.pass+counts.review+counts.fail)/total)*100}%, rgb(var(--evidence)) ${((counts.pass+counts.review+counts.fail)/total)*100}% 100%)` : "rgb(var(--border))"
            }}>
              <div className="grid h-full place-items-center rounded-full bg-surface text-center">
                <div><div className="font-display text-3xl font-semibold text-ink">{total}</div><div className="text-[10px] uppercase tracking-[0.12em] text-ink-tertiary">rules</div></div>
              </div>
            </div>
            <div className="mt-5 grid grid-cols-2 gap-2">
              {segments.map((s) => <div key={s.key} className="rounded-lg border border-line bg-subtle p-3"><p className="text-xs font-medium text-ink">{s.label}</p><p className="mt-1 font-mono text-lg text-ink">{s.value}</p></div>)}
            </div>
          </CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Interactive requirement trace" description="Evidence → rule → outcome. Select another requirement above to switch the trace." icon={<FileCheck2 className="h-4 w-4" />} />
        <CardBody><RequirementTrace item={selected} /></CardBody>
      </Card>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Evidence by requirement" description="Number of captured artifacts linked to each requirement." icon={<FileCheck2 className="h-4 w-4" />} />
          <CardBody className="space-y-3">
            {assessment.requirements.slice(0, 10).map((r) => {
              const evidenceCount = r.rules.reduce((n, x) => n + x.evidenceCount, 0);
              return <div key={r.id}><div className="mb-1 flex justify-between gap-3 text-xs"><span className="truncate text-ink-secondary">{r.title}</span><span className="font-mono text-ink-tertiary">{evidenceCount}</span></div><ProgressBar value={(evidenceCount / maxEvidence) * 100} /></div>;
            })}
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Priority findings" description="Automated risk indicators that need human review." icon={<TriangleAlert className="h-4 w-4" />} />
          <CardBody><Findings assessment={assessment} /></CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Assessment trend" description="Previous runs stored by the local backend." icon={<History className="h-4 w-4" />} actions={<Link href={routes.history} className="text-xs font-medium text-burnt hover:underline">View history</Link>} />
        <CardBody>
          {latestHistory.length > 1 ? (
            <div className="h-32 w-full">
              <svg viewBox="0 0 800 140" className="h-full w-full">
                <polyline points={latestHistory.map((item, index) => `${40 + index * (720 / Math.max(1, latestHistory.length - 1))},${125 - item.score * 1.05}`).join(" ")} fill="none" stroke="rgb(var(--accent-burnt))" strokeWidth="3" strokeLinecap="round" strokeLinejoin="round" />
                {latestHistory.map((item, index) => <circle key={item.assessmentId} cx={40 + index * (720 / Math.max(1, latestHistory.length - 1))} cy={125 - item.score * 1.05} r="4" fill="rgb(var(--accent-burnt))" />)}
              </svg>
            </div>
          ) : (
            <div className="rounded-xl border border-dashed border-line p-8 text-center text-sm text-ink-tertiary">Run at least two assessments to populate the trend.</div>
          )}
        </CardBody>
      </Card>

      <div className="rounded-xl border border-ai/20 bg-ai-soft p-4 text-xs leading-relaxed text-ai">
        <strong>Research boundary:</strong> DPDP Nexus reports observable privacy evidence and rule-based readiness indicators. It cannot verify private backend processing, actual retention, contractual arrangements or legal applicability. Human/legal review remains necessary.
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
                  <td className="px-5 py-4 text-right"><Link href={routes.dashboard} className="inline-flex items-center gap-1 text-xs font-medium text-burnt">Latest <ChevronRight className="h-3.5 w-3.5" /></Link></td>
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
  return (
    <div className="space-y-6">
      <div>
        <p className="text-eyebrow">Browser extension</p>
        <h2 className="mt-1 font-display text-3xl font-semibold tracking-tight text-ink">Privacy intelligence in one click.</h2>
        <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">The included Chrome/Edge Manifest V3 extension reads the active tab URL and sends it to the same Nexus backend. It never submits website forms.</p>
      </div>
      <div className="grid gap-6 lg:grid-cols-[0.8fr_1.2fr]">
        <Card>
          <CardBody>
            <div className="mx-auto max-w-[300px] rounded-2xl border border-line bg-surface p-5 shadow-sm">
              <div className="flex items-center gap-2"><div className="grid h-8 w-8 place-items-center rounded-lg bg-surface-inverse text-ink-inverse"><Shield className="h-4 w-4" /></div><div><p className="text-sm font-semibold text-ink">DPDP Nexus</p><p className="text-[10px] text-ink-tertiary">Privacy Intelligence</p></div></div>
              <div className="mt-5 rounded-xl border border-line bg-subtle p-4"><p className="text-[10px] text-ink-tertiary">CURRENT TAB</p><p className="mt-1 truncate text-xs font-medium text-ink">example.com</p><div className="mt-4 text-center"><p className="font-display text-4xl font-semibold text-ink">78</p><p className="text-[10px] uppercase tracking-[0.12em] text-ink-tertiary">privacy readiness</p></div><div className="mt-4 rounded-lg border border-risk-medium/20 bg-risk-medium/5 px-3 py-2 text-center text-[10px] font-semibold text-risk-medium">MODERATE RISK</div></div>
              <button type="button" className="mt-4 w-full rounded-lg bg-surface-inverse px-3 py-2 text-xs font-semibold text-ink-inverse">Open Full Analysis</button>
            </div>
          </CardBody>
        </Card>
        <Card>
          <CardHeader title="Install locally" description="No store account is required for a college demo." icon={<ExternalLink className="h-4 w-4" />} />
          <CardBody className="space-y-4 text-sm text-ink-secondary">
            <ol className="space-y-3">
              <li><strong className="text-ink">1. Start the backend.</strong> Run <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-xs">python backend/server.py</code>.</li>
              <li><strong className="text-ink">2. Open Chrome/Edge extensions.</strong> Visit <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-xs">chrome://extensions</code> and enable Developer mode.</li>
              <li><strong className="text-ink">3. Load unpacked.</strong> Select the project <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-xs">extension/</code> folder.</li>
              <li><strong className="text-ink">4. Configure.</strong> The popup defaults to <code className="rounded bg-subtle px-1.5 py-0.5 font-mono text-xs">http://localhost:8000</code>; change it if your backend is hosted elsewhere.</li>
            </ol>
            <div className="rounded-xl border border-ai/20 bg-ai-soft p-4 text-xs leading-relaxed text-ai"><strong>Extension scope:</strong> it provides a quick privacy snapshot. The full evidence trace remains in the Nexus dashboard.</div>
          </CardBody>
        </Card>
      </div>
    </div>
  );
}

export function NexusWorkspace({ initialView }: { initialView: WorkspaceView }) {
  const [assessment, setAssessment] = useState<LiveAssessment | null>(null);
  const [history, setHistory] = useState<AssessmentHistoryItem[]>([]);
  const [evidence, setEvidence] = useState<LiveEvidence[]>([]);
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
      if (initialView === "evidence") {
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
  useEffect(() => { void load(); }, [initialView]);

  async function handleComplete(next: LiveAssessment) {
    setAssessment(next);
    try {
      const historyResult = await review2Service.history(20);
      setHistory(historyResult.items);
      if (initialView === "evidence") {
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
      {initialView === "scan" ? <Scanner assessment={assessment} onComplete={handleComplete} /> : null}
      {initialView === "dashboard" && assessment ? <Dashboard assessment={assessment} history={history} /> : null}
      {initialView === "evidence" ? <EvidenceView assessment={assessment} evidence={evidence} /> : null}
      {initialView === "history" ? <HistoryView history={history} /> : null}
      {initialView === "extension" ? <ExtensionView /> : null}
      {initialView !== "scan" && !assessment && !loading ? <div className="rounded-xl border border-dashed border-line p-10 text-center text-sm text-ink-tertiary">Run a scan first to populate the workspace.</div> : null}
    </div>
  );
}
