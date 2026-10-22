"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import { ArrowRight, UserCheck } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { Reveal } from "@/components/common/Reveal";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Notice, SkeletonBlock } from "@/components/ui/Feedback";
import { ScoreDial } from "@/components/viz/ScoreDial";
import { routes } from "@/config/routes";
import { useCountUp } from "@/hooks/useCountUp";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { useService } from "@/hooks/useService";
import { getConsentPosture } from "@/services/consentService";
import { resolveEvidence } from "@/services/evidenceService";
import type { ConsentDimension } from "@/types";
import { cn } from "@/lib/cn";

export function ConsentIntelligence() {
  const { data, loading } = useService(() => getConsentPosture(), []);
  const [selected, setSelected] = useState<string | null>(null);

  if (loading || !data) return <SkeletonBlock rows={10} />;

  const active = data.dimensions.find((dimension) => dimension.id === selected) ?? null;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Consent"
        title="Consent Intelligence"
        description="Consent is scored as six independent dimensions, because a product can do one of them well and the rest badly."
        meta={
          <>
            <DemoBadge />
            <Badge tone={data.bannerObserved ? "success" : "critical"} dot>
              {data.bannerObserved ? "Consent interface observed" : "No consent interface"}
            </Badge>
            <Badge tone={data.withdrawalPathObserved ? "success" : "critical"} dot>
              {data.withdrawalPathObserved ? "Withdrawal path found" : "No in-product withdrawal"}
            </Badge>
            <Badge tone="medium">{data.granularityLevels} optional control</Badge>
          </>
        }
        actions={
          <>
            <Link href={routes.consentSimulator}>
              <Button variant="secondary">Open simulator</Button>
            </Link>
            <Link href={routes.consentStudio}>
              <Button iconRight={<ArrowRight className="h-4 w-4" />}>Draft a notice</Button>
            </Link>
          </>
        }
      />

      <div className="grid gap-4 lg:grid-cols-[300px_1fr]">
        <Card>
          <CardBody className="flex flex-col items-center gap-4">
            <ScoreDial score={data.overall} label="Consent posture" size={180} />
            <p className="text-center text-xs leading-relaxed text-ink-tertiary">
              The weighted result of the six dimensions on the right. Withdrawal accessibility is the
              largest single drag on this score.
            </p>
            <Link href={routes.fairness} className="w-full">
              <Button size="sm" variant="secondary" fullWidth>
                Interface fairness analysis
              </Button>
            </Link>
          </CardBody>
        </Card>

        <Card>
          <CardHeader
            title="Dimension breakdown"
            description="Select a dimension for the observation and its evidence."
            icon={<UserCheck className="h-4 w-4" />}
          />
          <CardBody className="space-y-3">
            {data.dimensions.map((dimension, index) => (
              <DimensionRow
                key={dimension.id}
                dimension={dimension}
                index={index}
                selected={selected === dimension.id}
                onSelect={() => setSelected(selected === dimension.id ? null : dimension.id)}
              />
            ))}
          </CardBody>
        </Card>
      </div>

      {active ? (
        <Reveal>
          <Card>
            <CardHeader title={active.label} description={`Score ${active.score}/100`} />
            <CardBody className="space-y-4">
              <p className="text-sm leading-relaxed text-ink">{active.observation}</p>
              <div>
                <p className="text-eyebrow mb-2">Evidence</p>
                <ul className="space-y-2">
                  {resolveEvidence(active.evidenceIds).map((item) => (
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
              </div>
            </CardBody>
          </Card>
        </Reveal>
      ) : null}

      <Notice tone="warning">
        A low consent score is a risk indicator, not a determination that consent was invalid. Legal
        assessment of consent validity requires human review.
      </Notice>
    </div>
  );
}

function DimensionRow({
  dimension,
  index,
  selected,
  onSelect,
}: {
  dimension: ConsentDimension;
  index: number;
  selected: boolean;
  onSelect: () => void;
}) {
  const reduced = useReducedMotionSafe();
  const value = useCountUp(dimension.score, 900);
  const tone =
    dimension.score >= 65 ? "bg-risk-low" : dimension.score >= 45 ? "bg-risk-medium" : "bg-risk-high";

  return (
    <button
      type="button"
      onClick={onSelect}
      aria-pressed={selected}
      className={cn(
        "w-full rounded-md border px-3 py-2.5 text-left transition-colors",
        selected ? "border-line-strong bg-subtle" : "border-transparent hover:bg-subtle",
      )}
    >
      <div className="mb-1.5 flex items-baseline justify-between gap-3">
        <span className="text-sm font-medium text-ink">{dimension.label}</span>
        <span className="tabular text-sm font-semibold text-ink">{value}</span>
      </div>
      <div className="h-2 w-full overflow-hidden rounded-full bg-sunken">
        <motion.div
          className={cn("h-full rounded-full", tone)}
          initial={reduced ? false : { width: 0 }}
          animate={{ width: `${dimension.score}%` }}
          transition={{ duration: reduced ? 0 : 0.8, ease: [0.16, 1, 0.3, 1], delay: index * 0.05 }}
        />
      </div>
      <p className="mt-1.5 line-clamp-2 text-xs leading-relaxed text-ink-tertiary">
        {dimension.observation}
      </p>
    </button>
  );
}
