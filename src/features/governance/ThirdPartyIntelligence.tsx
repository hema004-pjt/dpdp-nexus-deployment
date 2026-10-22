"use client";

import { useMemo, useState } from "react";
import { Boxes } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { KeyValue } from "@/components/common/KeyValue";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfidencePill, SeverityPill } from "@/components/common/Pills";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { EmptyState, Notice, SkeletonBlock } from "@/components/ui/Feedback";
import { NetworkGraph } from "@/components/viz/NetworkGraph";
import { useService } from "@/hooks/useService";
import { THIRD_PARTY_LABEL } from "@/lib/format";
import { resolveEvidence } from "@/services/evidenceService";
import { listThirdParties } from "@/services/governanceService";
import type { ThirdPartyCategory } from "@/types";
import { cn } from "@/lib/cn";

export function ThirdPartyIntelligence() {
  const { data, loading } = useService(() => listThirdParties(), []);
  const [category, setCategory] = useState<ThirdPartyCategory | "all">("all");
  const [selectedId, setSelectedId] = useState<string | null>(null);

  const filtered = useMemo(
    () => (data ?? []).filter((party) => category === "all" || party.category === category),
    [data, category],
  );

  const nodes = useMemo(
    () =>
      filtered.map((party) => ({
        id: party.id,
        label: party.name.replace(" (demo)", ""),
        detail: `${party.host} — receives ${party.dataObserved.join(", ").toLowerCase()}. Seen on ${party.pagesSeenOn} page${party.pagesSeenOn === 1 ? "" : "s"}. ${party.consentGated ? "Consent-gated." : "Not consent-gated."}`,
        group: THIRD_PARTY_LABEL[party.category],
        severity: party.severity,
        weight: Math.min(10, party.pagesSeenOn),
      })),
    [filtered],
  );

  const selected = (data ?? []).find((party) => party.id === selectedId) ?? null;

  if (loading) return <SkeletonBlock rows={8} />;

  const ungated = (data ?? []).filter((party) => !party.consentGated).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Govern"
        title="Third-Party Intelligence"
        description="Every external service observed in the estate's own network activity, what it appears to receive, and whether it waits for a consent signal."
        meta={
          <>
            <DemoBadge />
            <Badge tone="high">{ungated} not consent-gated</Badge>
          </>
        }
      />

      <Notice tone="warning">
        Vendor names ending in &ldquo;demo&rdquo; are fictional and do not refer to real companies.
        Data columns describe what was observed in the demonstration dataset.
      </Notice>

      <div className="flex flex-wrap gap-1.5">
        <button
          type="button"
          onClick={() => setCategory("all")}
          aria-pressed={category === "all"}
          className={cn(
            "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
            category === "all"
              ? "border-surface-inverse bg-surface-inverse text-ink-inverse"
              : "border-line bg-surface text-ink-tertiary hover:border-line-strong",
          )}
        >
          All ({data?.length ?? 0})
        </button>
        {(Object.keys(THIRD_PARTY_LABEL) as ThirdPartyCategory[]).map((key) => {
          const count = (data ?? []).filter((party) => party.category === key).length;
          if (count === 0) return null;
          return (
            <button
              key={key}
              type="button"
              onClick={() => setCategory(category === key ? "all" : key)}
              aria-pressed={category === key}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                category === key
                  ? "border-surface-inverse bg-surface-inverse text-ink-inverse"
                  : "border-line bg-surface text-ink-tertiary hover:border-line-strong",
              )}
            >
              {THIRD_PARTY_LABEL[key]} ({count})
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_360px]">
        <Card>
          <CardHeader
            title="Observed network"
            description="Node size reflects how many pages the service was seen on."
            icon={<Boxes className="h-4 w-4" />}
          />
          <CardBody>
            {nodes.length === 0 ? (
              <EmptyState title="No services in this category" />
            ) : (
              <NetworkGraph
                nodes={nodes}
                centreLabel="anvayaretail.in"
                selectedId={selectedId}
                onSelect={setSelectedId}
              />
            )}
          </CardBody>
        </Card>

        <div className="space-y-4">
          {selected ? (
            <Card>
              <CardHeader
                title={selected.name}
                description={selected.host}
                actions={<SeverityPill severity={selected.severity} />}
              />
              <CardBody className="space-y-4">
                <div className="flex flex-wrap gap-2">
                  <Badge tone="neutral">{THIRD_PARTY_LABEL[selected.category]}</Badge>
                  <Badge tone={selected.consentGated ? "success" : "critical"} dot>
                    {selected.consentGated ? "Consent-gated" : "Fires without consent"}
                  </Badge>
                  <ConfidencePill value={selected.confidence} />
                </div>
                <KeyValue
                  items={[
                    { label: "Data observed", value: selected.dataObserved.join(", ") },
                    { label: "Pages seen on", value: selected.pagesSeenOn },
                  ]}
                />
                {selected.evidenceIds.length > 0 ? (
                  <div>
                    <p className="text-eyebrow mb-2">Evidence</p>
                    <ul className="space-y-2">
                      {resolveEvidence(selected.evidenceIds).map((item) => (
                        <li key={item.id} className="rounded-md border border-line bg-subtle px-3 py-2">
                          <span className="font-mono text-2xs text-ink-tertiary">{item.id}</span>
                          <p className="mt-0.5 text-xs font-medium text-ink">{item.title}</p>
                          <p className="mt-1 font-mono text-2xs leading-relaxed text-ink-secondary">
                            {item.excerpt}
                          </p>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
                <Button size="sm" variant="ghost" fullWidth onClick={() => setSelectedId(null)}>
                  Clear selection
                </Button>
              </CardBody>
            </Card>
          ) : (
            <Card>
              <CardHeader title="Services" description="Select one for detail." />
              <CardBody>
                <ul className="space-y-1.5">
                  {filtered.map((party) => (
                    <li key={party.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(party.id)}
                        className="flex w-full items-start gap-3 rounded-md border border-line bg-surface px-3 py-2.5 text-left transition-colors hover:border-line-strong"
                      >
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-ink">{party.name}</span>
                          <span className="mt-0.5 block truncate font-mono text-2xs text-ink-tertiary">
                            {party.host}
                          </span>
                        </span>
                        <SeverityPill severity={party.severity} />
                      </button>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
