"use client";

import { Badge } from "@/components/ui/Badge";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Globe, Play, ShieldCheck } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Checkbox, Input } from "@/components/ui/Field";
import { Notice, useToast } from "@/components/ui/Feedback";
import { routes } from "@/config/routes";
import { getOrganisationSync } from "@/services/organisationService";
import { review2Service } from "@/services/review2Service";

import {
  defaultAssessmentOptions,
  getStages,
  normaliseUrl,
  startAssessment,
} from "@/services/assessmentService";
import type { AssessmentDepth, AssessmentOptions } from "@/types";
import { cn } from "@/lib/cn";

const organisation = getOrganisationSync();

const DEPTHS: {
  value: AssessmentDepth;
  label: string;
  detail: string;
  duration: string;
  pages: string;
}[] = [
  { value: "quick", label: "Quick Scan", detail: "Entry page and immediately linked pages. Fast signal, lower coverage.", duration: "≈ 2 minutes", pages: "up to 5 pages" },
  { value: "standard", label: "Standard", detail: "Primary journeys including account and checkout, with consent inspection.", duration: "≈ 12 minutes", pages: "up to 25 pages" },
  { value: "deep", label: "Deep Assessment", detail: "Full permitted estate with every agent, full evidence capture and rule evaluation.", duration: "≈ 35 minutes", pages: "up to 120 pages" },
];

const OPTION_LABELS: Record<keyof AssessmentOptions, { label: string; detail: string }> = {
  analyseForms: { label: "Analyse forms", detail: "Locate inputs and classify them by data category" },
  analyseCookies: { label: "Analyse cookies", detail: "Read attributes, lifetimes and storage keys" },
  inspectConsent: { label: "Inspect consent", detail: "Measure structure, symmetry and granularity" },
  locatePrivacyNotices: { label: "Locate privacy notices", detail: "Find and parse published privacy information" },
  observeThirdParties: { label: "Observe third parties", detail: "Record outbound requests and destinations" },
  captureEvidence: { label: "Capture evidence", detail: "Screenshots, snapshots and hashed artefacts" },
  includeSubdomains: { label: "Include permitted subdomains", detail: "Extend scope to verified subdomains only" },
};

export function WebsiteIntelligence() {
  const router = useRouter();
  const { push } = useToast();
  const [url, setUrl] = useState(`https://${organisation.primaryDomain}`);
  const [depth, setDepth] = useState<AssessmentDepth>("deep");
  const [options, setOptions] = useState<AssessmentOptions>({
    ...defaultAssessmentOptions,
    includeSubdomains: true,
  });
  const [error, setError] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);

  const toggle = (key: keyof AssessmentOptions) =>
    setOptions((current) => ({ ...current, [key]: !current[key] }));

  const enabledCount = Object.values(options).filter(Boolean).length;

  const start = async () => {
    const result = normaliseUrl(url);
    if (!result.ok) {
      setError(result.message ?? "Enter a valid website address.");
      return;
    }
    setError(null);
    setBusy(true);
    try {
      await review2Service.run(result.value);
      push({
        tone: "success",
        title: "Live website assessment started",
        detail: "Public pages were crawled and evaluated against the Review 2 DPDP engine.",
      });
      router.push(routes.review2);
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : "The live assessment could not be started.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Assess"
        title="Website Intelligence"
        description="Define the scope of an assessment: what to look at, how deep to go, and what to capture."
        meta={<Badge tone="success" dot>LIVE · LOCAL BACKEND</Badge>}
      />

      <Notice tone="warning" title="Scope and permission">
        Only assess websites you are authorised to assess. The live Review 2 crawler attempts
        publicly reachable same-origin pages and reports blocked or inaccessible pages as
        insufficient evidence rather than treating them as violations.
      </Notice>

      <div className="grid gap-4 lg:grid-cols-[1fr_320px]">
        <div className="space-y-4">
          <Card>
            <CardHeader title="Target" description="The entry point for the assessment." icon={<Globe className="h-4 w-4" />} />
            <CardBody>
              <Input
                label="Website address"
                type="url"
                value={url}
                onChange={(event) => {
                  setUrl(event.target.value);
                  if (error) setError(null);
                }}
                error={error ?? undefined}
                hint="Include the scheme, or Nexus will assume https."
              />
              <div className="mt-4">
                <p className="text-eyebrow mb-2">Monitored domains</p>
                <div className="flex flex-wrap gap-1.5">
                  {organisation.monitoredDomains.map((domain) => (
                    <button
                      key={domain}
                      type="button"
                      onClick={() => setUrl(`https://${domain}`)}
                      className="rounded-full border border-line bg-subtle px-2.5 py-1 font-mono text-2xs text-ink-secondary transition-colors hover:border-line-strong hover:text-ink"
                    >
                      {domain}
                    </button>
                  ))}
                </div>
              </div>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Depth" description="How much of the estate to cover." />
            <CardBody className="grid gap-2 sm:grid-cols-3">
              {DEPTHS.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setDepth(item.value)}
                  aria-pressed={depth === item.value}
                  className={cn(
                    "rounded-lg border p-4 text-left transition-all duration-base",
                    depth === item.value
                      ? "border-burnt bg-burnt/6 shadow-sm"
                      : "border-line bg-surface hover:border-line-strong",
                  )}
                >
                  <span className="block text-sm font-semibold text-ink">{item.label}</span>
                  <span className="mt-1 block text-xs leading-relaxed text-ink-secondary">
                    {item.detail}
                  </span>
                  <span className="mt-2 block font-mono text-2xs text-ink-tertiary">
                    {item.duration} · {item.pages}
                  </span>
                </button>
              ))}
            </CardBody>
          </Card>

          <Card>
            <CardHeader
              title="What to analyse"
              description="Each option maps to one or more agents and their evidence output."
              actions={
                <span className="tabular text-xs text-ink-tertiary">{enabledCount} of 7 enabled</span>
              }
            />
            <CardBody className="grid gap-4 sm:grid-cols-2">
              {(Object.keys(OPTION_LABELS) as (keyof AssessmentOptions)[]).map((key) => (
                <Checkbox
                  key={key}
                  label={OPTION_LABELS[key].label}
                  description={OPTION_LABELS[key].detail}
                  checked={options[key]}
                  onChange={() => toggle(key)}
                />
              ))}
            </CardBody>
          </Card>
        </div>

        <div className="lg:sticky lg:top-24 lg:self-start">
          <Card>
            <CardHeader title="Run summary" icon={<ShieldCheck className="h-4 w-4" />} />
            <CardBody className="space-y-4">
              <dl className="space-y-2.5 text-xs">
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-tertiary">Target</dt>
                  <dd className="truncate font-mono text-ink">{url || "—"}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-tertiary">Depth</dt>
                  <dd className="text-ink">{DEPTHS.find((d) => d.value === depth)?.label}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-tertiary">Estimated duration</dt>
                  <dd className="text-ink">{DEPTHS.find((d) => d.value === depth)?.duration}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-tertiary">Stages</dt>
                  <dd className="tabular text-ink">{getStages().length}</dd>
                </div>
                <div className="flex justify-between gap-3">
                  <dt className="text-ink-tertiary">Subdomains</dt>
                  <dd className="text-ink">{options.includeSubdomains ? "Included" : "Excluded"}</dd>
                </div>
              </dl>
              <Button size="lg" fullWidth loading={busy} onClick={() => void start()} iconLeft={<Play className="h-4 w-4" />}>
                Start Assessment
              </Button>
              <p className="text-xs leading-relaxed text-ink-tertiary">
                Assessment engine crawls public pages to evaluate privacy notices, consent mechanisms, and third-party trackers.
              </p>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
