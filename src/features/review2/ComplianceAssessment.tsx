"use client";

import { AnimatePresence, motion } from "framer-motion";
import { CheckCircle2, ChevronRight, FileCheck2, Gauge, LockKeyhole, RefreshCw, ShieldAlert, Sparkles, Target, XCircle } from "lucide-react";
import { useEffect, useState } from "react";
import { Globe2, Radar } from "lucide-react";
import { ConfidencePill, RuleResultPill, SeverityPill } from "@/components/common/Pills";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Progress } from "@/components/ui/Progress";
import type { RequirementAssessment, RuleEvaluationTrace, Review2Assessment } from "@/lib/review2";
import { review2Service } from "@/services/review2Service";
import { assessmentPhrase } from "@/lib/risk";

function riskBadgeTone(band: string): "critical" | "high" | "medium" | "low" | "neutral" {
  if (band === "critical") return "critical";
  if (band === "high") return "high";
  if (band === "moderate") return "medium";
  if (band === "low") return "low";
  return "neutral";
}

function ScoreRing({ score }: { score: number }) {
  const radius = 72;
  const circumference = 2 * Math.PI * radius;
  const dash = circumference * (score / 100);
  return (
    <div className="relative grid h-44 w-44 place-items-center">
      <svg viewBox="0 0 180 180" className="absolute inset-0 h-full w-full -rotate-90">
        <circle cx="90" cy="90" r={radius} fill="none" stroke="currentColor" strokeWidth="9" className="text-line-subtle" />
        <motion.circle
          cx="90" cy="90" r={radius} fill="none" stroke="currentColor" strokeWidth="9" strokeLinecap="round"
          className="text-burnt"
          initial={{ strokeDasharray: `0 ${circumference}` }}
          animate={{ strokeDasharray: `${dash} ${circumference}` }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
      </svg>
      <div className="relative text-center">
        <motion.p initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="font-display text-4xl font-semibold tabular text-ink">{score}</motion.p>
        <p className="text-2xs uppercase tracking-[0.12em] text-ink-tertiary">readiness / 100</p>
      </div>
    </div>
  );
}

function Stat({ label, value, detail, icon }: { label: string; value: string | number; detail: string; icon: React.ReactNode }) {
  return (
    <motion.div whileHover={{ y: -2 }} className="rounded-lg border border-line bg-surface p-4">
      <div className="flex items-start justify-between gap-3"><div className="text-ink-tertiary">{icon}</div><span className="font-mono text-2xs text-ink-tertiary">RULE ENGINE</span></div>
      <p className="mt-4 text-2xl font-semibold tabular text-ink">{value}</p>
      <p className="mt-1 text-xs font-medium text-ink">{label}</p>
      <p className="mt-1 text-2xs text-ink-tertiary">{detail}</p>
    </motion.div>
  );
}

function RequirementRow({ item, selected, onSelect }: { item: RequirementAssessment; selected: boolean; onSelect: () => void }) {
  return (
    <button type="button" onClick={onSelect} className={`w-full rounded-lg border p-4 text-left transition-all ${selected ? "border-burnt/50 bg-burnt/5" : "border-line bg-surface hover:border-line-strong"}`}>
      <div className="flex items-center gap-3">
        <div className="h-10 w-10 shrink-0 rounded-full bg-subtle grid place-items-center font-mono text-xs text-ink-secondary">{item.score}</div>
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-center gap-2"><span className="font-mono text-2xs text-ink-tertiary">{item.requirement.reference}</span><RuleResultPill result={item.result} /></div>
          <p className="mt-1 truncate text-sm font-medium text-ink">{item.requirement.title}</p>
          <p className="mt-1 text-2xs text-ink-tertiary">{item.rules.length} linked rule{item.rules.length === 1 ? "" : "s"} · {item.requirement.category}</p>
        </div>
        <ChevronRight className={`h-4 w-4 text-ink-tertiary transition-transform ${selected ? "rotate-90" : ""}`} />
      </div>
      <Progress value={item.score} label={`${item.requirement.title} score`} className="mt-3 h-1.5" />
    </button>
  );
}

function TraceCard({ trace }: { trace: RuleEvaluationTrace }) {
  return (
    <div className="rounded-lg border border-line bg-subtle p-4">
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="min-w-0"><p className="font-mono text-2xs text-ink-tertiary">{trace.rule.id}</p><p className="mt-1 text-sm font-medium text-ink">{trace.rule.title}</p></div>
        <div className="flex flex-wrap gap-2"><RuleResultPill result={trace.result} /><ConfidencePill value={trace.rule.confidence} /></div>
      </div>
      <p className="mt-2 text-xs leading-relaxed text-ink-secondary">{trace.rationale}</p>
      <div className="mt-3 grid gap-3 sm:grid-cols-3">
        <div><p className="text-eyebrow">Test method</p><p className="mt-1 text-xs text-ink">{trace.method}</p></div>
        <div><p className="text-eyebrow">Evidence</p><p className="mt-1 font-mono text-xs text-ink">{trace.evidenceCount} artifact{trace.evidenceCount === 1 ? "" : "s"}</p></div>
        <div><p className="text-eyebrow">Rule contribution</p><p className="mt-1 font-mono text-xs text-ink">{trace.score}/100</p></div>
      </div>
      {trace.rule.evidenceIds.length > 0 ? <div className="mt-3 flex flex-wrap gap-1.5">{trace.rule.evidenceIds.map((id) => <span key={id} className="rounded border border-evidence/25 bg-evidence/5 px-2 py-1 font-mono text-2xs text-evidence">{id}</span>)}</div> : <p className="mt-3 text-2xs text-ink-tertiary">No evidence captured — engine returns INSUFFICIENT_EVIDENCE.</p>}
    </div>
  );
}

export function ComplianceAssessment() {
  const [assessment, setAssessment] = useState<Review2Assessment | null>(null);
  const [selectedId, setSelectedId] = useState("req_notice");
  const [loading, setLoading] = useState(true);
  const [running, setRunning] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [targetUrl, setTargetUrl] = useState("");

  async function loadLatest() {
    setLoading(true);
    setError(null);
    try {
      const result = await review2Service.latest();
      setAssessment(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The Review 2 backend could not be reached.");
    } finally {
      setLoading(false);
    }
  }

  async function runAssessment() {
    setRunning(true);
    setError(null);
    try {
      const result = await review2Service.run(targetUrl);
      setAssessment(result);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The Review 2 assessment could not be completed.");
    } finally {
      setRunning(false);
    }
  }

  useEffect(() => { void loadLatest(); }, []);

  if (loading && !assessment) {
    return <div className="grid min-h-[60vh] place-items-center"><div className="text-center"><motion.div animate={{ rotate: 360 }} transition={{ duration: 1.1, repeat: Infinity, ease: "linear" }} className="mx-auto h-10 w-10 rounded-full border-2 border-line border-t-burnt" /><p className="mt-4 text-sm font-medium text-ink">Loading Review 2 intelligence engine…</p><p className="mt-1 text-xs text-ink-tertiary">Connecting to the local persistent backend.</p></div></div>;
  }

  if (!assessment) {
    return <div className="space-y-5"><PageHeader eyebrow="Review 2 · Compliance Intelligence" title="DPDP Compliance Assessment" description="The Review 2 engine requires the local backend. Start backend/server.py and reload this page." /><Card><CardBody><div className="rounded-lg border border-risk-high/25 bg-risk-high/5 p-5"><p className="font-medium text-ink">Backend connection required</p><p className="mt-2 text-sm text-ink-secondary">{error ?? "No assessment is available yet."}</p><div className="mt-4 rounded-md bg-surface p-3 font-mono text-xs text-ink-secondary">python backend/server.py</div><Button className="mt-4" variant="accent" onClick={loadLatest}>Retry connection</Button></div></CardBody></Card></div>;
  }

  const selected = assessment.requirements.find((item) => item.requirement.id === selectedId) ?? assessment.requirements[0];
  const criticalFindings = assessment.findings.filter((finding) => finding.severity === "critical" || finding.severity === "high").slice(0, 5);

  return (
    <div className="space-y-6">
      <Card className="overflow-hidden border-burnt/20 bg-gradient-to-br from-surface to-subtle">
        <CardBody>
          <div className="flex flex-col gap-4 lg:flex-row lg:items-end">
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2 text-2xs font-mono uppercase tracking-[0.14em] text-burnt"><Radar className="h-3.5 w-3.5" /> Universal website assessment</div>
              <label htmlFor="review2-target" className="mt-2 block text-sm font-medium text-ink">Enter any public website URL</label>
              <div className="mt-2 flex gap-2">
                <div className="relative flex-1">
                  <Globe2 className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-tertiary" />
                  <input id="review2-target" value={targetUrl} onChange={(e) => setTargetUrl(e.target.value)} placeholder="https://example.com" className="h-11 w-full rounded-md border border-line bg-surface pl-9 pr-3 text-sm text-ink outline-none transition focus:border-burnt/60 focus:ring-2 focus:ring-burnt/10" />
                </div>
                <Button variant="accent" onClick={() => void runAssessment()} disabled={running || !targetUrl.trim()}>{running ? "Crawling…" : "Assess website"}</Button>
              </div>
              <p className="mt-2 text-2xs text-ink-tertiary">The crawler attempts publicly reachable same-origin pages, discovers privacy-related links, extracts observable evidence, then evaluates it against the DPDP knowledge base. Blocked or inaccessible pages are reported as such.</p>
            </div>
          </div>
        </CardBody>
      </Card>

      <PageHeader
        eyebrow="Review 2 · Compliance Intelligence"
        title="DPDP Compliance Assessment"
        description={`${assessment.source === "live_web_crawl" ? `Live crawl of ${assessment.target?.url ?? "the submitted public website"} (${assessment.target?.pagesScanned ?? 0} pages).` : "Showing the fixed research demonstration assessment; no live crawl is attached to this result."} Evidence-linked, deterministic evaluation reports risk indicators and potential gaps; it does not certify legal compliance.`}
        meta={<><Badge tone={assessment.source === "live_web_crawl" ? "success" : "neutral"} dot>{assessment.source === "live_web_crawl" ? "LIVE · PUBLIC CRAWL" : "DEMO · FIXED DATA"}</Badge><Badge tone="evidence" icon={<LockKeyhole className="h-3 w-3" />}>Evidence bounded</Badge><Badge tone="ai" icon={<Sparkles className="h-3 w-3" />}>Deterministic rule engine</Badge></>}
        actions={<Button variant="accent" iconLeft={<RefreshCw className="h-4 w-4" />} onClick={() => void runAssessment()} disabled={running}>{running ? "Running…" : "Run assessment"}</Button>}
      />

      {error ? <div className="rounded-lg border border-risk-high/25 bg-risk-high/5 px-4 py-3 text-xs text-ink-secondary"><strong className="text-ink">Backend notice:</strong> {error}</div> : null}

      <Card className="overflow-hidden">
        <div className="grid gap-6 p-5 lg:grid-cols-[220px_1fr] lg:p-7">
          <div className="flex justify-center lg:justify-start"><ScoreRing score={assessment.score} /></div>
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2"><Badge tone={riskBadgeTone(assessment.band)} dot>{assessment.band} risk band</Badge><ConfidencePill value={assessment.confidence} /></div>
            <h2 className="mt-3 font-display text-xl font-semibold text-ink">{assessmentPhrase(assessment.band)}</h2>
            <p className="mt-2 max-w-3xl text-sm leading-relaxed text-ink-secondary">The score is calculated from the current evidence-linked rule outcomes. Missing evidence is kept separate from a failed observation.</p>
            <div className="mt-5 grid gap-3 sm:grid-cols-2 xl:grid-cols-4">
              <Stat label="Evidence coverage" value={`${assessment.evidenceCoverage}%`} detail="rules with captured artifacts" icon={<FileCheck2 className="h-4 w-4" />} />
              <Stat label="Rules evaluated" value={assessment.evaluatedRules} detail={`${assessment.pass} pass · ${assessment.fail} fail`} icon={<Target className="h-4 w-4" />} />
              <Stat label="Requirements" value={assessment.requirementsEvaluated} detail="mapped requirement groups" icon={<Gauge className="h-4 w-4" />} />
              <Stat label="Needs review" value={assessment.review + assessment.insufficient} detail={`${assessment.review} review · ${assessment.insufficient} insufficient`} icon={<ShieldAlert className="h-4 w-4" />} />
            </div>
          </div>
        </div>
        <div className="grid grid-cols-2 border-t border-line sm:grid-cols-5">
          {[["PASS", assessment.pass, "text-risk-resolved"], ["REVIEW", assessment.review, "text-risk-medium"], ["FAIL", assessment.fail, "text-risk-critical"], ["INSUFFICIENT", assessment.insufficient, "text-evidence"], ["N/A", assessment.notApplicable, "text-ink-tertiary"]].map(([label, value, tone]) => <div key={String(label)} className="border-r border-line px-4 py-3 last:border-r-0"><p className={`font-mono text-lg font-semibold ${tone}`}>{value}</p><p className="mt-0.5 text-2xs uppercase tracking-[0.1em] text-ink-tertiary">{label}</p></div>)}
        </div>
      </Card>

      <div className="grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <Card>
          <CardHeader title="Requirement posture" description="Select a requirement to inspect its evidence → rule → result trace." icon={<Target className="h-4 w-4" />} />
          <CardBody className="space-y-2">
            {assessment.requirements.filter((item) => item.rules.length > 0).map((item) => <RequirementRow key={item.requirement.id} item={item} selected={item.requirement.id === selectedId} onSelect={() => setSelectedId(item.requirement.id)} />)}
          </CardBody>
        </Card>

        <Card>
          <CardHeader title={selected?.requirement.title ?? "Requirement trace"} description={selected?.requirement.summary} icon={<ChevronRight className="h-4 w-4" />} actions={selected ? <Badge tone="neutral">{selected.requirement.reference}</Badge> : null} />
          <CardBody className="space-y-3">
            <AnimatePresence mode="wait">
              {selected ? <motion.div key={selected.requirement.id} initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: -8 }} className="space-y-3"><div className="rounded-lg border border-line bg-surface p-4"><div className="flex flex-wrap items-center justify-between gap-3"><div><p className="text-eyebrow">Requirement score</p><p className="mt-1 font-display text-3xl font-semibold tabular text-ink">{selected.score}<span className="text-sm text-ink-tertiary">/100</span></p></div><RuleResultPill result={selected.result} /></div><Progress value={selected.score} label="Requirement score" className="mt-3" /></div>{selected.rules.map((trace) => <TraceCard key={trace.rule.id} trace={trace} />)}</motion.div> : null}
            </AnimatePresence>
          </CardBody>
        </Card>
      </div>

      <div className="grid gap-6 lg:grid-cols-2">
        <Card>
          <CardHeader title="Consent intelligence" description="Six-dimensional consent posture carried forward from Review 1." icon={<CheckCircle2 className="h-4 w-4" />} actions={<Badge tone="medium">{assessment.consent.overall}/100</Badge>} />
          <CardBody className="space-y-3">{assessment.consent.dimensions.map((dimension) => <div key={dimension.id}><div className="flex items-center justify-between gap-3"><span className="text-xs font-medium text-ink">{dimension.label}</span><span className="font-mono text-2xs text-ink-secondary">{dimension.score}</span></div><Progress value={dimension.score} label={`${dimension.label} score`} className="mt-1.5 h-1.5" /><p className="mt-1 text-2xs leading-relaxed text-ink-tertiary">{dimension.observation}</p></div>)}</CardBody>
        </Card>
        <Card>
          <CardHeader title="Interface fairness" description="Platform-defined heuristics; these are not statutory requirements." icon={<XCircle className="h-4 w-4" />} actions={<Badge tone="critical">{assessment.fairness.filter((item) => item.detected).length} detected</Badge>} />
          <CardBody className="space-y-2">{assessment.fairness.filter((item) => item.detected).map((pattern) => <div key={pattern.id} className="flex items-center gap-3 rounded-md border border-line bg-subtle p-3"><SeverityPill severity={pattern.severity} /><div className="min-w-0 flex-1"><p className="text-xs font-medium text-ink">{pattern.name}</p><p className="mt-0.5 truncate text-2xs text-ink-tertiary">{pattern.observation}</p></div></div>)}</CardBody>
        </Card>
      </div>

      <Card>
        <CardHeader title="Priority findings" description="Existing evidence-backed findings surfaced by the Review 2 assessment." icon={<ShieldAlert className="h-4 w-4" />} />
        <CardBody className="grid gap-3 md:grid-cols-2">{criticalFindings.map((finding) => <motion.div key={finding.id} initial={{ opacity: 0, y: 6 }} animate={{ opacity: 1, y: 0 }} className="rounded-lg border border-line bg-subtle p-4"><div className="flex items-center justify-between gap-2"><SeverityPill severity={finding.severity} /><ConfidencePill value={finding.confidence} /></div><p className="mt-3 text-sm font-medium text-ink">{finding.title}</p><p className="mt-1 text-xs leading-relaxed text-ink-secondary">{finding.suggestedRemediation}</p><div className="mt-3 flex flex-wrap gap-1.5">{finding.evidenceIds.map((id) => <span key={id} className="rounded border border-evidence/25 bg-evidence/5 px-2 py-1 font-mono text-2xs text-evidence">{id}</span>)}</div></motion.div>)}</CardBody>
      </Card>

      <div className="rounded-lg border border-line bg-subtle px-5 py-4 text-xs leading-relaxed text-ink-secondary">
        <strong className="text-ink">Research boundary:</strong> Nexus reports automated risk indicators and potential gaps that require human review. The requirement catalogue in this build uses the project's documented plain-language DPDP themes; statutory wording and legal applicability must be verified against the authoritative Act and Rules before any real compliance decision.
      </div>
    </div>
  );
}
