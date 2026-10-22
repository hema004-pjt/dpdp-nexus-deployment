"use client";

import { useMemo, useState } from "react";
import { Scale } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { KeyValue } from "@/components/common/KeyValue";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Dialog } from "@/components/ui/Dialog";
import { Input, Select, Textarea } from "@/components/ui/Field";
import { EmptyState, Notice, SkeletonBlock, useToast } from "@/components/ui/Feedback";
import { Segmented } from "@/components/ui/Segmented";
import { TimelineTrack } from "@/components/viz/TimelineTrack";
import { useService } from "@/hooks/useService";
import { formatDate, formatDateTime, RIGHTS_KIND_LABEL, titleCase } from "@/lib/format";
import { listRightsRequests } from "@/services/governanceService";
import type { RightsRequest, RightsRequestKind } from "@/types";

const STAGE_TONE: Record<RightsRequest["stage"], "neutral" | "ai" | "medium" | "success"> = {
  received: "medium",
  identity_check: "medium",
  processing: "ai",
  responded: "success",
  closed: "success",
};

export function RightsCentre() {
  const { data, loading } = useService(() => listRightsRequests(), []);
  const { push } = useToast();
  const [kind, setKind] = useState<RightsRequestKind | "all">("all");
  const [selected, setSelected] = useState<RightsRequest | null>(null);
  const [newOpen, setNewOpen] = useState(false);
  const [draft, setDraft] = useState({ kind: "access", reference: "", note: "" });

  const rows = useMemo(
    () => (data ?? []).filter((request) => kind === "all" || request.kind === kind),
    [data, kind],
  );

  if (loading) return <SkeletonBlock rows={8} />;

  const openCount = (data ?? []).filter(
    (request) => request.stage !== "closed" && request.stage !== "responded",
  ).length;

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Govern"
        title="Rights Request Centre"
        description="Access-related information, correction, erasure, grievance and nomination workflows, each with a status timeline and a response window."
        meta={
          <>
            <DemoBadge />
            <Badge tone="medium">{openCount} in progress</Badge>
          </>
        }
        actions={<Button onClick={() => setNewOpen(true)}>Log a request</Button>}
      />

      <Notice tone="info">
        Response windows shown are operational targets configured in this workspace, not statutory
        determinations.
      </Notice>

      <Segmented
        label="Request type"
        value={kind}
        onChange={setKind}
        options={[
          { value: "all", label: "All" },
          ...(Object.keys(RIGHTS_KIND_LABEL) as RightsRequestKind[]).map((value) => ({
            value,
            label: RIGHTS_KIND_LABEL[value],
          })),
        ]}
        className="overflow-x-auto"
      />

      {rows.length === 0 ? (
        <EmptyState icon={<Scale className="h-6 w-6" />} title="No requests of this type" />
      ) : (
        <div className="grid gap-3 md:grid-cols-2">
          {rows.map((request) => (
            <button
              key={request.id}
              type="button"
              onClick={() => setSelected(request)}
              className="rounded-lg border border-line bg-surface p-5 text-left transition-all duration-base hover:-translate-y-0.5 hover:border-line-strong hover:shadow-sm"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <Badge tone="neutral">{RIGHTS_KIND_LABEL[request.kind]}</Badge>
                <Badge tone={STAGE_TONE[request.stage]} dot>
                  {titleCase(request.stage)}
                </Badge>
              </div>
              <p className="mt-3 font-mono text-xs text-ink-tertiary">{request.principalReference}</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink">{request.note}</p>
              <div className="mt-3 flex flex-wrap gap-x-4 gap-y-1 text-2xs text-ink-tertiary">
                <span>Received {formatDate(request.receivedAt)}</span>
                <span>Target response {formatDate(request.dueAt)}</span>
                <span>Owner: {request.owner}</span>
              </div>
            </button>
          ))}
        </div>
      )}

      <Dialog
        open={Boolean(selected)}
        onClose={() => setSelected(null)}
        title={selected ? `${RIGHTS_KIND_LABEL[selected.kind]} — ${selected.principalReference}` : ""}
        description={selected?.note}
        size="lg"
        footer={
          <Button variant="secondary" onClick={() => setSelected(null)}>
            Close
          </Button>
        }
      >
        {selected ? (
          <div className="space-y-5">
            <KeyValue
              columns={2}
              items={[
                { label: "Stage", value: titleCase(selected.stage) },
                { label: "Owner", value: selected.owner },
                { label: "Received", value: formatDateTime(selected.receivedAt) },
                { label: "Target response", value: formatDate(selected.dueAt) },
              ]}
            />
            <div>
              <p className="text-eyebrow mb-3">History</p>
              <TimelineTrack
                items={selected.history.map((entry, index) => ({
                  id: `${selected.id}-${index}`,
                  at: formatDateTime(entry.at),
                  title: entry.label,
                  tone: index === selected.history.length - 1 ? "success" : "neutral",
                }))}
              />
            </div>
          </div>
        ) : null}
      </Dialog>

      <Dialog
        open={newOpen}
        onClose={() => setNewOpen(false)}
        title="Log a rights request"
        description="Recorded in this session only — no request is transmitted."
        footer={
          <>
            <Button variant="secondary" onClick={() => setNewOpen(false)}>
              Cancel
            </Button>
            <Button
              onClick={() => {
                setNewOpen(false);
                push({
                  tone: "success",
                  title: "Request logged",
                  detail: "Stored in this session only.",
                });
                setDraft({ kind: "access", reference: "", note: "" });
              }}
              disabled={!draft.reference.trim()}
            >
              Log request
            </Button>
          </>
        }
      >
        <div className="space-y-4">
          <Select
            label="Request type"
            value={draft.kind}
            onChange={(event) => setDraft({ ...draft, kind: event.target.value })}
            options={(Object.keys(RIGHTS_KIND_LABEL) as RightsRequestKind[]).map((value) => ({
              value,
              label: RIGHTS_KIND_LABEL[value],
            }))}
          />
          <Input
            label="Principal reference"
            required
            placeholder="DP-2026-0000"
            value={draft.reference}
            onChange={(event) => setDraft({ ...draft, reference: event.target.value })}
            hint="Use a pseudonymous reference rather than a name."
          />
          <Textarea
            label="Note"
            rows={3}
            value={draft.note}
            onChange={(event) => setDraft({ ...draft, note: event.target.value })}
          />
        </div>
      </Dialog>
    </div>
  );
}
