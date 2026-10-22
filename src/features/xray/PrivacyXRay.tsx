"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { Crosshair, Eye, EyeOff } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { KeyValue } from "@/components/common/KeyValue";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfidencePill, SeverityPill } from "@/components/common/Pills";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Notice, SkeletonBlock } from "@/components/ui/Feedback";
import { Segmented } from "@/components/ui/Segmented";
import { routes } from "@/config/routes";
import { useService } from "@/hooks/useService";
import { severityStyles } from "@/lib/risk";
import { getXRayFields } from "@/services/assessmentService";
import { resolveEvidence } from "@/services/evidenceService";
import type { DiscoveredDataField } from "@/types";
import { cn } from "@/lib/cn";
import Link from "next/link";

type Layer = "all" | "identity" | "context";

export function PrivacyXRay() {
  const { data, loading } = useService(() => getXRayFields(), []);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [layer, setLayer] = useState<Layer>("all");
  const [showOverlay, setShowOverlay] = useState(true);

  const fields = useMemo(() => {
    const list = data ?? [];
    if (layer === "identity") {
      return list.filter((field) => ["name", "email", "phone", "dob"].includes(field.kind));
    }
    if (layer === "context") {
      return list.filter((field) => ["location", "device", "ip", "cookie"].includes(field.kind));
    }
    return list;
  }, [data, layer]);

  const selected = fields.find((field) => field.id === selectedId) ?? null;

  if (loading) return <SkeletonBlock rows={10} />;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Assess"
        title="Privacy X-Ray"
        description="Every personal-data category discovered on the estate, mapped to where it was found, what purpose was declared, and what evidence supports it."
        meta={
          <>
            <DemoBadge />
            <Badge tone="neutral">{fields.length} categories in view</Badge>
          </>
        }
        actions={
          <Button
            variant="secondary"
            onClick={() => setShowOverlay((value) => !value)}
            iconLeft={showOverlay ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
          >
            {showOverlay ? "Hide overlay" : "Show overlay"}
          </Button>
        }
      />

      <div className="flex flex-wrap items-center gap-3">
        <Segmented
          label="Data layer"
          value={layer}
          onChange={setLayer}
          options={[
            { value: "all", label: "All data" },
            { value: "identity", label: "Identity" },
            { value: "context", label: "Context & device" },
          ]}
        />
        {selected ? (
          <Button size="sm" variant="ghost" onClick={() => setSelectedId(null)}>
            Clear selection
          </Button>
        ) : null}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1.2fr_1fr]">
        {/* page mock with highlights */}
        <Card>
          <CardHeader
            title="Discovered on the page"
            description="A representation of the assessed surface with detected regions highlighted."
            icon={<Crosshair className="h-4 w-4" />}
          />
          <CardBody>
            <div className="relative aspect-[4/3] w-full overflow-hidden rounded-lg border border-line bg-canvas">
              {/* mock chrome */}
              <div className="flex h-8 items-center gap-1.5 border-b border-line bg-subtle px-3">
                <span className="h-2 w-2 rounded-full bg-line-strong" />
                <span className="h-2 w-2 rounded-full bg-line-strong" />
                <span className="h-2 w-2 rounded-full bg-line-strong" />
                <span className="ml-2 font-mono text-2xs text-ink-tertiary">
                  shop.anvayaretail.in/account/create
                </span>
              </div>

              {/* mock content skeleton */}
              <div className="absolute inset-x-0 bottom-0 top-8 p-4">
                <div className="mb-4 h-6 w-1/3 rounded bg-sunken" />
                <div className="grid grid-cols-2 gap-3">
                  {Array.from({ length: 8 }).map((_, index) => (
                    <div key={index} className="space-y-1.5">
                      <div className="h-2 w-1/3 rounded bg-sunken" />
                      <div className="h-7 rounded border border-line bg-surface" />
                    </div>
                  ))}
                </div>
              </div>

              {/* highlights */}
              {showOverlay
                ? fields.map((field, index) => {
                    const isSelected = selected?.id === field.id;
                    return (
                      <motion.button
                        key={field.id}
                        type="button"
                        onClick={() => setSelectedId(isSelected ? null : field.id)}
                        aria-label={`${field.label} — ${field.severity} risk indicator`}
                        aria-pressed={isSelected}
                        initial={{ opacity: 0, scale: 0.96 }}
                        animate={{ opacity: 1, scale: 1 }}
                        transition={{ duration: 0.3, delay: index * 0.05 }}
                        className={cn(
                          "absolute rounded-sm border-2 text-left transition-all duration-base",
                          severityStyles[field.severity].border.replace("border-", "border-"),
                          isSelected ? "z-10 shadow-md" : "hover:z-10",
                        )}
                        style={{
                          left: `${field.region.x}%`,
                          top: `${field.region.y}%`,
                          width: `${field.region.w}%`,
                          height: `${field.region.h}%`,
                          borderColor: `rgb(var(--risk-${field.severity === "info" ? "none" : field.severity}))`,
                          backgroundColor: isSelected
                            ? `rgb(var(--risk-${field.severity === "info" ? "none" : field.severity}) / 0.18)`
                            : `rgb(var(--risk-${field.severity === "info" ? "none" : field.severity}) / 0.08)`,
                        }}
                      >
                        <span
                          className="absolute -top-5 left-0 whitespace-nowrap rounded px-1.5 py-0.5 text-[9px] font-semibold uppercase tracking-wider text-white"
                          style={{
                            backgroundColor: `rgb(var(--risk-${field.severity === "info" ? "none" : field.severity}))`,
                          }}
                        >
                          {field.label}
                        </span>
                      </motion.button>
                    );
                  })
                : null}
            </div>
            <p className="mt-3 text-xs leading-relaxed text-ink-tertiary">
              This is an illustrative rendering of the assessed page. Region positions come from the
              demonstration dataset; live captures replace them in Stage 2.
            </p>
          </CardBody>
        </Card>

        {/* detail */}
        <div className="space-y-4">
          {selected ? (
            <FieldDetail field={selected} />
          ) : (
            <Card>
              <CardHeader title="Discovered data categories" description="Select one for full detail." />
              <CardBody>
                <ul className="space-y-1.5">
                  {fields.map((field) => (
                    <li key={field.id}>
                      <button
                        type="button"
                        onClick={() => setSelectedId(field.id)}
                        className="flex w-full items-start gap-3 rounded-md border border-line bg-surface px-3 py-2.5 text-left transition-colors hover:border-line-strong hover:bg-subtle"
                      >
                        <span
                          aria-hidden
                          className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", severityStyles[field.severity].dot)}
                        />
                        <span className="min-w-0 flex-1">
                          <span className="block text-sm font-medium text-ink">{field.label}</span>
                          <span className="mt-0.5 block truncate text-xs text-ink-tertiary">
                            {field.discoveredOn}
                          </span>
                        </span>
                        <span className="tabular shrink-0 text-xs text-ink-tertiary">
                          {field.confidence.toFixed(2)}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </CardBody>
            </Card>
          )}

          <Notice tone="info">
            A missing declared purpose is a transparency observation, not a legal conclusion. Items
            marked for review need a human decision.
          </Notice>
        </div>
      </div>
    </div>
  );
}

function FieldDetail({ field }: { field: DiscoveredDataField }) {
  const evidence = resolveEvidence(field.evidenceIds);

  return (
    <Card>
      <CardHeader
        title={field.label}
        description={field.discoveredOn}
        actions={<SeverityPill severity={field.severity} />}
      />
      <CardBody className="space-y-5">
        <div className="flex flex-wrap gap-2">
          <ConfidencePill value={field.confidence} />
          <Badge tone="neutral">{field.selector}</Badge>
        </div>

        <KeyValue
          items={[
            {
              label: "Declared purpose",
              value: field.declaredPurpose ?? (
                <span className="text-risk-critical">No purpose stated in the privacy notice</span>
              ),
            },
            { label: "Observed context", value: field.observedContext },
            {
              label: "Consent evidence",
              value: field.consentEvidence ?? "No consent record located",
            },
            {
              label: "Third-party relationship",
              value: field.thirdPartyRelationship ?? "None observed",
            },
          ]}
        />

        <div>
          <p className="text-eyebrow mb-2">Supporting evidence</p>
          {evidence.length === 0 ? (
            <p className="text-xs text-ink-tertiary">No evidence linked.</p>
          ) : (
            <ul className="space-y-2">
              {evidence.map((item) => (
                <li key={item.id} className="rounded-md border border-line bg-subtle px-3 py-2">
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-mono text-2xs text-ink-tertiary">{item.id}</span>
                    <Badge tone="evidence">{item.type.replace(/_/g, " ")}</Badge>
                  </div>
                  <p className="mt-1 text-xs font-medium text-ink">{item.title}</p>
                  <p className="mt-1 font-mono text-2xs leading-relaxed text-ink-secondary">
                    {item.excerpt}
                  </p>
                </li>
              ))}
            </ul>
          )}
        </div>

        <Link href={routes.evidence}>
          <Button size="sm" variant="secondary" fullWidth>
            Open the Evidence Vault
          </Button>
        </Link>
      </CardBody>
    </Card>
  );
}
