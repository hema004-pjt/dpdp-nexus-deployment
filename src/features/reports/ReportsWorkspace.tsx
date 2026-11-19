"use client";

import { useEffect, useState } from "react";
import { Download, ExternalLink, Eye, FileCheck, FileText, Loader2, Printer, ShieldCheck, X } from "lucide-react";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { SkeletonBlock, useToast } from "@/components/ui/Feedback";
import { useService } from "@/hooks/useService";
import { formatDateTime } from "@/lib/format";
import { listReportDefinitions } from "@/services/reportService";
import { review2Service } from "@/services/review2Service";
import type { AssessmentHistoryItem, LiveAssessment } from "@/types/liveAssessment";
import type { ReportKind } from "@/types";
import { API_BASE } from "@/config/api";

export function ReportsWorkspace() {
  const { data: definitions, loading: loadingDefs } = useService(() => listReportDefinitions(), []);
  const { push } = useToast();
  const [history, setHistory] = useState<AssessmentHistoryItem[]>([]);
  const [selectedAssessmentId, setSelectedAssessmentId] = useState<string>("");
  const [selectedAssessment, setSelectedAssessment] = useState<LiveAssessment | null>(null);
  const [loadingAssessment, setLoadingAssessment] = useState<boolean>(false);
  const [busyKind, setBusyKind] = useState<ReportKind | null>(null);
  const [previewOpen, setPreviewOpen] = useState<boolean>(false);
  const [previewLoading, setPreviewLoading] = useState<boolean>(false);

  useEffect(() => {
    review2Service.history(50).then((res) => {
      setHistory(res.items);
      if (res.items.length > 0) {
        setSelectedAssessmentId(res.items[0].assessmentId);
      }
    }).catch(() => {});
  }, []);

  useEffect(() => {
    if (!selectedAssessmentId) return;
    setLoadingAssessment(true);
    review2Service.detail(selectedAssessmentId).then((res) => {
      setSelectedAssessment(res);
    }).catch(() => {
      setSelectedAssessment(null);
    }).finally(() => {
      setLoadingAssessment(false);
    });
  }, [selectedAssessmentId]);

  const reportUrl = selectedAssessmentId 
    ? `${API_BASE}/reports/export/${encodeURIComponent(selectedAssessmentId)}?format=html`
    : "";

  const downloadReport = (kind: ReportKind) => {
    if (!selectedAssessmentId) {
      push({
        tone: "critical",
        title: "No assessment selected",
        detail: "Please select an assessment to generate its compliance report.",
      });
      return;
    }
    setBusyKind(kind);
    const win = window.open(reportUrl, "_blank");
    if (win) {
      win.focus();
    }
    push({
      tone: "success",
      title: "Statutory report generated",
      detail: "Official DPDP compliance docket opened in print-ready layout.",
    });
    setBusyKind(null);
  };

  const downloadHtmlFile = async () => {
    if (!selectedAssessmentId) return;
    try {
      const res = await fetch(reportUrl);
      const htmlText = await res.text();
      const blob = new Blob([htmlText], { type: "text/html" });
      const a = document.createElement("a");
      a.href = URL.createObjectURL(blob);
      a.download = `DPDP-Docket-${selectedAssessmentId}.html`;
      a.click();
      URL.revokeObjectURL(a.href);
      push({
        tone: "success",
        title: "Docket downloaded",
        detail: "Audit docket saved as self-contained standalone HTML document.",
      });
    } catch {
      push({
        tone: "critical",
        title: "Download failed",
        detail: "Could not retrieve docket HTML. Please check backend connectivity.",
      });
    }
  };

  const exportJson = () => {
    if (!selectedAssessment) return;
    const blob = new Blob([JSON.stringify(selectedAssessment, null, 2)], { type: "application/json" });
    const a = document.createElement("a");
    a.href = URL.createObjectURL(blob);
    a.download = `DPDP-Nexus-Docket-${selectedAssessment.assessmentId}.json`;
    a.click();
    URL.revokeObjectURL(a.href);
    push({
      tone: "success",
      title: "JSON exported",
      detail: "Cryptographic evidence payload downloaded successfully.",
    });
  };

  if (loadingDefs || !definitions) return <SkeletonBlock rows={8} />;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Deliver"
        title="Statutory Reports & Dockets"
        description="Generate official consulting-firm grade audit dockets and executive compliance summaries backed by real captured evidence and DPDP statutory rules."
        actions={
          selectedAssessment ? (
            <div className="flex flex-wrap gap-2">
              <Button
                variant="secondary"
                iconLeft={<Eye className="h-4 w-4" />}
                onClick={() => setPreviewOpen(true)}
              >
                Live Preview
              </Button>
              <Button
                variant="secondary"
                iconLeft={<Download className="h-4 w-4" />}
                onClick={downloadHtmlFile}
              >
                Download HTML
              </Button>
              <Button
                variant="secondary"
                iconLeft={<Download className="h-4 w-4" />}
                onClick={exportJson}
              >
                Export JSON
              </Button>
              <Button
                variant="accent"
                iconLeft={<Printer className="h-4 w-4" />}
                onClick={() => downloadReport("technical")}
              >
                Print / Save PDF
              </Button>
            </div>
          ) : null
        }
      />

      {/* Target Assessment Selector */}
      <Card>
        <CardBody>
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="flex-1">
              <label htmlFor="assessment-select" className="text-eyebrow mb-1 block">
                Select Assessment for Reporting
              </label>
              <select
                id="assessment-select"
                value={selectedAssessmentId}
                onChange={(e) => setSelectedAssessmentId(e.target.value)}
                className="h-11 w-full rounded-lg border border-line bg-surface px-3 text-sm font-medium text-ink outline-none transition focus:border-burnt/60 focus:ring-2 focus:ring-burnt/10"
              >
                {history.map((item) => (
                  <option key={item.assessmentId} value={item.assessmentId}>
                    {item.url} — Score {item.score}/100 ({item.band} risk) · {new Date(item.createdAt).toLocaleDateString()}
                  </option>
                ))}
              </select>
            </div>

            {selectedAssessment ? (
              <div className="flex items-center gap-4 rounded-xl border border-line bg-subtle px-4 py-2.5">
                <div>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-ink-tertiary">Posture Score</p>
                  <p className="font-display text-2xl font-semibold text-ink">{selectedAssessment.score}/100</p>
                </div>
                <div className="h-8 w-px bg-line" />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-ink-tertiary">Risk Tier</p>
                  <Badge tone={selectedAssessment.band === "low" ? "success" : selectedAssessment.band === "moderate" ? "medium" : "critical"}>
                    {selectedAssessment.band.toUpperCase()}
                  </Badge>
                </div>
                <div className="h-8 w-px bg-line" />
                <div>
                  <p className="text-[10px] uppercase tracking-[0.1em] text-ink-tertiary">Findings</p>
                  <p className="font-mono text-sm font-semibold text-ink">{selectedAssessment.findings.length}</p>
                </div>
              </div>
            ) : null}
          </div>
        </CardBody>
      </Card>

      {/* Report Definitions */}
      <div className="grid gap-6 md:grid-cols-3">
        {definitions.map((definition) => (
          <Card key={definition.id} className="flex flex-col justify-between">
            <div>
              <CardHeader
                title={definition.name}
                description={definition.description}
                icon={<FileText className="h-4 w-4" />}
                actions={<Badge tone="neutral">≈{definition.estimatedPages} pages</Badge>}
              />
              <CardBody className="space-y-4">
                <div>
                  <p className="text-eyebrow mb-1.5">Primary Audience</p>
                  <p className="text-sm font-medium text-ink">{definition.audience}</p>
                </div>
                <div>
                  <p className="text-eyebrow mb-1.5">Docket Sections Included</p>
                  <ul className="space-y-1.5">
                    {definition.sections.map((section) => (
                      <li key={section} className="flex items-start gap-2 text-xs text-ink-secondary">
                        <FileCheck className="mt-0.5 h-3.5 w-3.5 shrink-0 text-burnt" />
                        <span>{section}</span>
                      </li>
                    ))}
                  </ul>
                </div>
              </CardBody>
            </div>
            <div className="p-5 pt-0 space-y-2">
              <Button
                fullWidth
                variant="accent"
                loading={busyKind === definition.id}
                onClick={() => downloadReport(definition.id)}
                iconLeft={busyKind === definition.id ? <Loader2 className="h-4 w-4 animate-spin" /> : <Printer className="h-4 w-4" />}
              >
                Generate &amp; Print Docket
              </Button>
            </div>
          </Card>
        ))}
      </div>

      {/* Live Report Preview Modal */}
      {previewOpen && reportUrl && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
          <div className="relative flex h-[90vh] w-full max-w-5xl flex-col rounded-2xl border border-line bg-surface shadow-2xl overflow-hidden">
            <div className="flex items-center justify-between border-b border-line px-6 py-4 bg-subtle">
              <div className="flex items-center gap-3">
                <FileText className="h-5 w-5 text-burnt" />
                <div>
                  <h3 className="text-sm font-bold text-ink">Commercial Audit Docket Live Preview</h3>
                  <p className="text-xs text-ink-secondary font-mono">Reference: {selectedAssessmentId}</p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="secondary"
                  iconLeft={<Download className="h-3.5 w-3.5" />}
                  onClick={downloadHtmlFile}
                >
                  Download HTML
                </Button>
                <Button
                  size="sm"
                  variant="accent"
                  iconLeft={<Printer className="h-3.5 w-3.5" />}
                  onClick={() => downloadReport("technical")}
                >
                  Print / Save PDF
                </Button>
                <button
                  type="button"
                  onClick={() => setPreviewOpen(false)}
                  className="rounded-lg p-1.5 text-ink-tertiary hover:bg-surface hover:text-ink transition"
                >
                  <X className="h-5 w-5" />
                </button>
              </div>
            </div>
            <div className="relative flex-1 bg-neutral-100 p-2 sm:p-4 overflow-hidden">
              <iframe
                src={reportUrl}
                title="Statutory Report Preview"
                className="h-full w-full rounded-xl border border-line/60 bg-white shadow-sm"
              />
            </div>
          </div>
        </div>
      )}

      {/* Live Report Status Banner */}
      {selectedAssessment ? (
        <Card className="border-burnt/20 bg-gradient-to-r from-surface to-subtle">
          <CardBody>
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex items-center gap-3">
                <div className="grid h-10 w-10 place-items-center rounded-xl bg-burnt/10 text-burnt">
                  <ShieldCheck className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="text-sm font-semibold text-ink">Ready for statutory submission</h4>
                  <p className="text-xs text-ink-secondary">
                    Assessment {selectedAssessment.assessmentId} contains {selectedAssessment.evaluatedRules} rules evaluated against India&apos;s Digital Personal Data Protection Act, 2023.
                  </p>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  variant="secondary"
                  size="sm"
                  iconLeft={<Eye className="h-3.5 w-3.5" />}
                  onClick={() => setPreviewOpen(true)}
                >
                  Quick Preview
                </Button>
                <Button
                  variant="secondary"
                  size="sm"
                  iconRight={<ExternalLink className="h-3.5 w-3.5" />}
                  onClick={() => downloadReport("regulatory")}
                >
                  Open Full Docket
                </Button>
              </div>
            </div>
          </CardBody>
        </Card>
      ) : null}
    </div>
  );
}
