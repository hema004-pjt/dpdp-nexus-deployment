"use client";

import { useMemo, useState } from "react";
import { CheckCircle2, ShieldQuestion } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { SeverityPill } from "@/components/common/Pills";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Notice, SkeletonBlock } from "@/components/ui/Feedback";
import { Segmented } from "@/components/ui/Segmented";
import { useService } from "@/hooks/useService";
import { getFairnessPatterns } from "@/services/consentService";
import { resolveEvidence } from "@/services/evidenceService";

export function InterfaceFairness() {
  const { data, loading } = useService(() => getFairnessPatterns(), []);
  const [filter, setFilter] = useState<"all" | "detected" | "clear">("all");

  const patterns = useMemo(() => {
    const list = data ?? [];
    if (filter === "detected") return list.filter((pattern) => pattern.detected);
    if (filter === "clear") return list.filter((pattern) => !pattern.detected);
    return list;
  }, [data, filter]);

  if (loading) return <SkeletonBlock rows={8} />;

  const detectedCount = (data ?? []).filter((pattern) => pattern.detected).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Consent"
        title="Interface Fairness Analysis"
        description="Design decisions that steer a privacy choice. Each pattern is measured, evidenced, and paired with a concrete alternative."
        meta={
          <>
            <DemoBadge />
            <Badge tone={detectedCount > 0 ? "high" : "success"}>
              {detectedCount} of {data?.length ?? 0} patterns observed
            </Badge>
          </>
        }
      />

      <Notice tone="warning">
        These are interface observations against a platform-defined reference set, not statutory
        findings. They describe how a choice is presented, not whether it was lawful.
      </Notice>

      <Segmented
        label="Filter patterns"
        value={filter}
        onChange={setFilter}
        options={[
          { value: "all", label: "All patterns" },
          { value: "detected", label: "Observed" },
          { value: "clear", label: "Not observed" },
        ]}
      />

      <div className="space-y-4">
        {patterns.map((pattern) => (
          <Card key={pattern.id}>
            <CardHeader
              title={pattern.name}
              description={pattern.observation}
              icon={
                pattern.detected ? (
                  <ShieldQuestion className="h-4 w-4 text-risk-high" />
                ) : (
                  <CheckCircle2 className="h-4 w-4 text-risk-resolved" />
                )
              }
              actions={
                pattern.detected ? (
                  <SeverityPill severity={pattern.severity} />
                ) : (
                  <Badge tone="success">Not observed</Badge>
                )
              }
            />
            {pattern.detected ? (
              <CardBody className="space-y-4">
                <div className="grid gap-3 md:grid-cols-2">
                  <div className="rounded-md border border-risk-high/30 bg-risk-high/6 p-4">
                    <p className="text-2xs font-bold uppercase tracking-[0.1em] text-risk-high">
                      Observed
                    </p>
                    <p className="mt-2 font-mono text-xs leading-relaxed text-ink">{pattern.before}</p>
                  </div>
                  <div className="rounded-md border border-risk-resolved/30 bg-risk-resolved/6 p-4">
                    <p className="text-2xs font-bold uppercase tracking-[0.1em] text-risk-resolved">
                      Suggested
                    </p>
                    <p className="mt-2 font-mono text-xs leading-relaxed text-ink">{pattern.after}</p>
                  </div>
                </div>

                {pattern.evidenceIds.length > 0 ? (
                  <div>
                    <p className="text-eyebrow mb-2">Evidence</p>
                    <ul className="flex flex-wrap gap-2">
                      {resolveEvidence(pattern.evidenceIds).map((item) => (
                        <li
                          key={item.id}
                          className="rounded-md border border-line bg-subtle px-3 py-1.5"
                        >
                          <span className="font-mono text-2xs text-ink-tertiary">{item.id}</span>
                          <span className="ml-2 text-xs text-ink-secondary">{item.title}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ) : null}
              </CardBody>
            ) : null}
          </Card>
        ))}
      </div>
    </div>
  );
}
