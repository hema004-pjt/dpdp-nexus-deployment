"use client";

import { useState } from "react";
import Link from "next/link";
import { ArrowLeft, Sparkles, Wand2 } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { KeyValue } from "@/components/common/KeyValue";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfidencePill, ReviewPill, SeverityPill, StatusPill } from "@/components/common/Pills";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState, Notice, SkeletonBlock, useToast } from "@/components/ui/Feedback";
import { routes } from "@/config/routes";
import { getRequirementsSync } from "@/services/ruleService";
import { useService } from "@/hooks/useService";
import { AGENT_LABEL, CATEGORY_LABEL, formatDateTime, titleCase } from "@/lib/format";
import { resolveEvidence } from "@/services/evidenceService";
import { generateSuggestedFix, getFinding, updateFindingStatus } from "@/services/findingService";
import type { SuggestedFix } from "@/services/findingService";
import type { FindingStatus } from "@/types";

const STATUS_OPTIONS: FindingStatus[] = [
  "open",
  "review",
  "assigned",
  "in_progress",
  "verified",
  "closed",
  "accepted_risk",
];

export function FindingDetail({ findingId }: { findingId: string }) {
  const { data, loading } = useService(() => getFinding(findingId), [findingId]);
  const { push } = useToast();
  const [status, setStatus] = useState<FindingStatus | null>(null);
  const [fixes, setFixes] = useState<SuggestedFix[] | null>(null);
  const [busy, setBusy] = useState(false);

  if (loading) return <SkeletonBlock rows={10} />;

  if (!data) {
    return (
      <EmptyState
        title="Finding not found"
        description={`No finding with the identifier ${findingId} exists in the demonstration dataset.`}
        action={
          <Link href={routes.findings}>
            <Button size="sm" variant="secondary">
              Back to findings
            </Button>
          </Link>
        }
      />
    );
  }

  const currentStatus = status ?? data.status;
  const evidence = resolveEvidence(data.evidenceIds);
  const requirements = getRequirementsSync().filter((requirement) =>
    data.relatedRequirementIds.includes(requirement.id),
  );

  const changeStatus = async (next: FindingStatus) => {
    setBusy(true);
    await updateFindingStatus(data.id, next);
    setStatus(next);
    setBusy(false);
    push({ tone: "success", title: "Status updated", detail: `Now ${titleCase(next)} (session only).` });
  };

  const suggest = async () => {
    setBusy(true);
    const result = await generateSuggestedFix(data);
    setFixes(result);
    setBusy(false);
  };

  return (
    <div className="space-y-6">
      <Link
        href={routes.findings}
        className="inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary hover:text-ink"
      >
        <ArrowLeft className="h-3.5 w-3.5" aria-hidden />
        All findings
      </Link>

      <PageHeader
        eyebrow={`Finding ${data.id}`}
        title={data.title}
        meta={
          <>
            <DemoBadge />
            <SeverityPill severity={data.severity} />
            <StatusPill status={currentStatus} />
            <ConfidencePill value={data.confidence} />
            <ReviewPill required={data.requiresHumanReview} />
          </>
        }
        actions={
          <>
            <label htmlFor="status-select" className="sr-only">
              Change finding status
            </label>
            <select
              id="status-select"
              value={currentStatus}
              disabled={busy}
              onChange={(event) => void changeStatus(event.target.value as FindingStatus)}
              className="h-11 rounded-md border border-line bg-surface px-3 text-sm text-ink"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option} value={option}>
                  {titleCase(option)}
                </option>
              ))}
            </select>
            <Button onClick={() => void suggest()} loading={busy} iconLeft={<Wand2 className="h-4 w-4" />}>
              Generate Suggested Fix
            </Button>
          </>
        }
      />

      {data.requiresHumanReview ? (
        <Notice tone="warning" title="Human review required">
          This finding involves a judgement Nexus should not make on its own. Treat the observation as
          input to a decision, not as the decision.
        </Notice>
      ) : null}

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <div className="space-y-4">
          <Card>
            <CardHeader title="What was found" />
            <CardBody className="space-y-4">
              <p className="text-sm leading-relaxed text-ink">{data.whatWasFound}</p>
              <div>
                <p className="text-eyebrow mb-2">Where</p>
                <ul className="space-y-1">
                  {data.whereFound.map((location) => (
                    <li key={location} className="font-mono text-xs text-ink-secondary">
                      {location}
                    </li>
                  ))}
                </ul>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Why it matters" />
            <CardBody>
              <p className="text-sm leading-relaxed text-ink">{data.whyItMatters}</p>
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Suggested remediation"
              description="Written for the team that will implement it."
            />
            <CardBody className="space-y-4">
              <p className="text-sm leading-relaxed text-ink">{data.suggestedRemediation}</p>
              {fixes ? (
                <div className="space-y-3">
                  <Notice tone="ai" title="AI-assisted suggestions">
                    Generated assistance based on this finding and its category. Human and legal review
                    is recommended before publishing anything derived from it.
                  </Notice>
                  {fixes.map((fix) => (
                    <div key={fix.kind} className="rounded-md border border-ai/25 bg-ai/5 p-4">
                      <div className="flex items-center gap-2">
                        <Sparkles className="h-3.5 w-3.5 text-ai" aria-hidden />
                        <p className="text-xs font-semibold uppercase tracking-[0.1em] text-ai">
                          {fix.title}
                        </p>
                      </div>
                      <p className="mt-2 text-sm leading-relaxed text-ink">{fix.body}</p>
                    </div>
                  ))}
                </div>
              ) : null}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Evidence"
              description={`${evidence.length} artefacts support this finding.`}
            />
            <CardBody>
              {evidence.length === 0 ? (
                <p className="text-xs text-ink-tertiary">No evidence linked to this finding.</p>
              ) : (
                <ul className="space-y-2">
                  {evidence.map((item) => (
                    <li key={item.id} className="rounded-md border border-line bg-subtle p-3">
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <span className="font-mono text-2xs text-ink-tertiary">{item.id}</span>
                        <Badge tone="evidence">{item.type.replace(/_/g, " ")}</Badge>
                      </div>
                      <p className="mt-1.5 text-sm font-medium text-ink">{item.title}</p>
                      <p className="mt-1 font-mono text-2xs leading-relaxed text-ink-secondary">
                        {item.excerpt}
                      </p>
                      <p className="mt-2 font-mono text-2xs text-ink-tertiary">
                        {item.hash} · {formatDateTime(item.capturedAt)}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
            </CardBody>
          </Card>
        </div>

        <div className="space-y-4">
          <Card>
            <CardHeader title="Attribution" />
            <CardBody>
              <KeyValue
                items={[
                  { label: "Category", value: CATEGORY_LABEL[data.category] },
                  { label: "Detected by", value: `${AGENT_LABEL[data.agentId]} agent` },
                  { label: "Detected at", value: formatDateTime(data.detectedAt) },
                  { label: "Assessment", value: data.assessmentId },
                  { label: "Owner", value: data.owner ?? "Unassigned" },
                ]}
              />
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="Related requirements"
              description="Plain-language summaries, not legal text."
            />
            <CardBody>
              {requirements.length === 0 ? (
                <p className="text-xs text-ink-tertiary">No requirement linked.</p>
              ) : (
                <ul className="space-y-3">
                  {requirements.map((requirement) => (
                    <li key={requirement.id}>
                      <p className="text-2xs uppercase tracking-[0.1em] text-ink-tertiary">
                        {requirement.reference}
                      </p>
                      <p className="mt-0.5 text-sm font-medium text-ink">{requirement.title}</p>
                      <p className="mt-1 text-xs leading-relaxed text-ink-secondary">
                        {requirement.summary}
                      </p>
                    </li>
                  ))}
                </ul>
              )}
              <Link href={routes.rules}>
                <Button size="sm" variant="secondary" fullWidth className="mt-4">
                  Open Rule Explorer
                </Button>
              </Link>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Next steps" />
            <CardBody className="space-y-2">
              <Link href={routes.remediation}>
                <Button size="sm" variant="secondary" fullWidth>
                  Track in Remediation
                </Button>
              </Link>
              <Link href={routes.evidence}>
                <Button size="sm" variant="ghost" fullWidth>
                  Open Evidence Vault
                </Button>
              </Link>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
