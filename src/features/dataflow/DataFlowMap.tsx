"use client";

import { useMemo, useState } from "react";
import { GitBranch } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { KeyValue } from "@/components/common/KeyValue";
import { PageHeader } from "@/components/common/PageHeader";
import { ConfidencePill, SeverityPill } from "@/components/common/Pills";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Notice, SkeletonBlock } from "@/components/ui/Feedback";
import { FLOW_KIND_OPTIONS, FlowCanvas } from "@/components/viz/FlowCanvas";
import { useService } from "@/hooks/useService";
import { getDataFlow } from "@/services/assessmentService";
import { resolveEvidence } from "@/services/evidenceService";
import type { FlowNodeKind } from "@/types";
import { cn } from "@/lib/cn";

export function DataFlowMap() {
  const { data, loading } = useService(() => getDataFlow(), []);
  const [activeKinds, setActiveKinds] = useState<FlowNodeKind[]>(
    FLOW_KIND_OPTIONS.map((option) => option.value),
  );
  const [selectedEdgeId, setSelectedEdgeId] = useState<string | null>(null);
  const [selectedNodeId, setSelectedNodeId] = useState<string | null>(null);

  const selectedEdge = useMemo(
    () => data?.edges.find((edge) => edge.id === selectedEdgeId) ?? null,
    [data, selectedEdgeId],
  );
  const selectedNode = useMemo(
    () => data?.nodes.find((node) => node.id === selectedNodeId) ?? null,
    [data, selectedNodeId],
  );

  const toggleKind = (kind: FlowNodeKind) =>
    setActiveKinds((current) =>
      current.includes(kind) ? current.filter((item) => item !== kind) : [...current, kind],
    );

  if (loading || !data) return <SkeletonBlock rows={10} />;

  const fromNode = selectedEdge ? data.nodes.find((n) => n.id === selectedEdge.from) : null;
  const toNode = selectedEdge ? data.nodes.find((n) => n.id === selectedEdge.to) : null;
  const evidence = selectedEdge ? resolveEvidence(selectedEdge.evidenceIds) : [];

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Assess"
        title="Data Flow Map"
        description="From the individual to every destination: what data, for what purpose, into which system, out to which third party."
        meta={
          <>
            <DemoBadge />
            <Badge tone="neutral">{data.nodes.length} nodes · {data.edges.length} relationships</Badge>
          </>
        }
        actions={
          selectedEdgeId || selectedNodeId ? (
            <Button
              variant="secondary"
              onClick={() => {
                setSelectedEdgeId(null);
                setSelectedNodeId(null);
              }}
            >
              Clear selection
            </Button>
          ) : null
        }
      />

      <div className="flex flex-wrap items-center gap-2">
        <span className="text-xs text-ink-tertiary">Show:</span>
        {FLOW_KIND_OPTIONS.map((option) => {
          const active = activeKinds.includes(option.value);
          return (
            <button
              key={option.value}
              type="button"
              onClick={() => toggleKind(option.value)}
              aria-pressed={active}
              className={cn(
                "rounded-full border px-3 py-1.5 text-xs font-medium transition-colors",
                active
                  ? "border-surface-inverse bg-surface-inverse text-ink-inverse"
                  : "border-line bg-surface text-ink-tertiary hover:border-line-strong",
              )}
            >
              {option.label}
            </button>
          );
        })}
      </div>

      <div className="grid gap-4 lg:grid-cols-[1fr_380px]">
        <FlowCanvas
          nodes={data.nodes}
          edges={data.edges}
          activeKinds={activeKinds}
          selectedEdgeId={selectedEdgeId}
          onSelectEdge={(id) => {
            setSelectedEdgeId(id);
            if (id) setSelectedNodeId(null);
          }}
          selectedNodeId={selectedNodeId}
          onSelectNode={(id) => {
            setSelectedNodeId(id);
            if (id) setSelectedEdgeId(null);
          }}
        />

        <div className="space-y-4">
          {selectedEdge && fromNode && toNode ? (
            <Card>
              <CardHeader
                title="Relationship"
                description={`${fromNode.label} → ${toNode.label}`}
                icon={<GitBranch className="h-4 w-4" />}
                actions={<SeverityPill severity={selectedEdge.severity} />}
              />
              <CardBody className="space-y-4">
                <ConfidencePill value={selectedEdge.confidence} />
                <KeyValue
                  items={[
                    { label: "Data", value: selectedEdge.dataCategory },
                    { label: "Purpose", value: selectedEdge.purpose },
                    { label: "Source", value: `${fromNode.label} — ${fromNode.detail}` },
                    { label: "Destination", value: `${toNode.label} — ${toNode.detail}` },
                  ]}
                />
                <div>
                  <p className="text-eyebrow mb-2">Evidence</p>
                  {evidence.length === 0 ? (
                    <p className="text-xs text-ink-tertiary">
                      No direct artefact linked — this edge is inferred from system documentation
                      rather than observed traffic.
                    </p>
                  ) : (
                    <ul className="space-y-2">
                      {evidence.map((item) => (
                        <li key={item.id} className="rounded-md border border-line bg-subtle px-3 py-2">
                          <span className="font-mono text-2xs text-ink-tertiary">{item.id}</span>
                          <p className="mt-0.5 text-xs font-medium text-ink">{item.title}</p>
                        </li>
                      ))}
                    </ul>
                  )}
                </div>
              </CardBody>
            </Card>
          ) : selectedNode ? (
            <Card>
              <CardHeader
                title={selectedNode.label}
                description={selectedNode.detail}
                actions={<SeverityPill severity={selectedNode.severity} />}
              />
              <CardBody>
                <p className="text-xs leading-relaxed text-ink-secondary">
                  Connected relationships are highlighted on the canvas. Select any connection to see
                  the data, purpose and evidence behind it.
                </p>
              </CardBody>
            </Card>
          ) : (
            <Card>
              <CardHeader title="How to read this map" />
              <CardBody className="space-y-3 text-xs leading-relaxed text-ink-secondary">
                <p>
                  Nodes move left to right: the individual, the data they provide or generate, the
                  purpose it serves, the internal system that holds it, and any external recipient.
                </p>
                <p>
                  Connection colour encodes the risk indicator on that relationship. Select a node to
                  isolate its connections, or a connection for its evidence.
                </p>
                <p>Drag to pan. Use the controls to zoom, reset or fit the view.</p>
              </CardBody>
            </Card>
          )}

          <Notice tone="warning">
            Edges describe observed or documented movement of data. They do not assert that any
            transfer is unlawful.
          </Notice>
        </div>
      </div>
    </div>
  );
}
