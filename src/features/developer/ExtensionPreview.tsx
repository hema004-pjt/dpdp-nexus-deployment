"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { Check, Cookie, Eye, Loader2, ScanLine, Scale, ShieldCheck } from "lucide-react";
import { NexusMark } from "@/components/brand/NexusMark";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Button } from "@/components/ui/Button";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Feedback";
import { Progress } from "@/components/ui/Progress";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { cn } from "@/lib/cn";

const SNAPSHOT = [
  { id: "risk", icon: ShieldCheck, label: "Overall", value: "Moderate", detail: "78 / 100", tone: "medium" as const },
  { id: "consent", icon: Check, label: "Consent", value: "Weak", detail: "61 / 100 · bundled purposes", tone: "high" as const },
  { id: "transparency", icon: Eye, label: "Transparency", value: "Fair", detail: "77 / 100 · 2 undeclared purposes", tone: "medium" as const },
  { id: "tracking", icon: Cookie, label: "Tracking", value: "Heavy", detail: "9 external services · 3 pre-consent", tone: "critical" as const },
  { id: "rights", icon: Scale, label: "Rights", value: "Partial", detail: "No self-service correction path", tone: "high" as const },
];

const TONE_CLASS = {
  medium: "text-risk-medium",
  high: "text-risk-high",
  critical: "text-risk-critical",
};

export function ExtensionPreview() {
  const reduced = useReducedMotionSafe();
  const [state, setState] = useState<"idle" | "scanning" | "done">("idle");
  const [progress, setProgress] = useState(0);

  const analyse = () => {
    setState("scanning");
    setProgress(0);
    const step = reduced ? 100 : 8;
    const interval = setInterval(() => {
      setProgress((current) => {
        const next = current + step;
        if (next >= 100) {
          clearInterval(interval);
          setState("done");
          return 100;
        }
        return next;
      });
    }, reduced ? 60 : 90);
  };

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Build"
        title="Browser Extension Preview"
        description="What the Nexus extension will show on any page you visit. This is an interactive preview of the interface — the extension itself is built in Stage 3."
        meta={
          <>
            <DemoBadge label="Preview only" />
            <Badge tone="neutral">Stage 3 deliverable</Badge>
          </>
        }
      />

      <Notice tone="warning">
        No extension is installed or running. This is a faithful preview of the planned popup so the
        interaction model can be reviewed early.
      </Notice>

      <div className="grid gap-6 lg:grid-cols-[380px_1fr]">
        {/* popup mock */}
        <div className="mx-auto w-full max-w-[360px]">
          <div className="rounded-t-lg border border-line bg-subtle px-3 py-2">
            <div className="flex items-center gap-2">
              <span className="h-2 w-2 rounded-full bg-line-strong" />
              <span className="h-2 w-2 rounded-full bg-line-strong" />
              <span className="h-2 w-2 rounded-full bg-line-strong" />
              <span className="ml-2 flex-1 truncate rounded bg-surface px-2 py-0.5 font-mono text-2xs text-ink-tertiary">
                shop.anvayaretail.in/checkout
              </span>
              <span className="grid h-5 w-5 place-items-center rounded bg-surface-inverse text-ink-inverse">
                <NexusMark size={13} />
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-b-lg border-x border-b border-line bg-surface shadow-lg">
            <div className="flex items-center gap-2.5 border-b border-line-subtle px-4 py-3">
              <NexusMark size={22} className="text-ink" />
              <div className="min-w-0">
                <p className="text-xs font-semibold tracking-[0.1em] text-ink">DPDP NEXUS</p>
                <p className="truncate font-mono text-2xs text-ink-tertiary">
                  shop.anvayaretail.in
                </p>
              </div>
            </div>

            <div className="p-4">
              {state === "idle" ? (
                <div className="py-6 text-center">
                  <ScanLine className="mx-auto h-7 w-7 text-ink-tertiary" aria-hidden />
                  <p className="mt-3 text-sm text-ink-secondary">
                    Get a privacy snapshot of the page you are on.
                  </p>
                  <Button className="mt-4" fullWidth onClick={analyse}>
                    Analyse This Page
                  </Button>
                </div>
              ) : state === "scanning" ? (
                <div className="py-6 text-center">
                  <Loader2 className="mx-auto h-7 w-7 animate-spin text-burnt" aria-hidden />
                  <p className="mt-3 text-sm text-ink-secondary">Reading the page…</p>
                  <Progress value={progress} label="Extension scan progress" className="mt-4" />
                </div>
              ) : (
                <div className="space-y-2.5">
                  {SNAPSHOT.map((row, index) => (
                    <motion.div
                      key={row.id}
                      initial={reduced ? false : { opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ duration: 0.28, delay: index * 0.06 }}
                      className="flex items-start gap-3 rounded-md border border-line bg-subtle px-3 py-2.5"
                    >
                      <row.icon
                        className={cn("mt-0.5 h-4 w-4 shrink-0", TONE_CLASS[row.tone])}
                        aria-hidden
                      />
                      <span className="min-w-0 flex-1">
                        <span className="flex items-baseline justify-between gap-2">
                          <span className="text-xs font-medium text-ink">{row.label}</span>
                          <span className={cn("text-xs font-semibold", TONE_CLASS[row.tone])}>
                            {row.value}
                          </span>
                        </span>
                        <span className="mt-0.5 block text-2xs text-ink-tertiary">{row.detail}</span>
                      </span>
                    </motion.div>
                  ))}
                  <Button size="sm" variant="secondary" fullWidth onClick={() => setState("idle")}>
                    Scan again
                  </Button>
                  <p className="pt-1 text-center text-2xs leading-relaxed text-ink-tertiary">
                    Automated indicators only. Not a compliance determination.
                  </p>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* explanation */}
        <div className="space-y-4">
          <Card>
            <CardHeader title="What the popup shows" description="Five signals, in one glance." />
            <CardBody>
              <ul className="space-y-3">
                {[
                  ["Current site", "The origin being assessed, so there is no ambiguity about scope."],
                  ["Privacy snapshot", "A single overall indicator with the score behind it."],
                  ["Consent", "Whether the choice offered is specific, symmetric and reversible."],
                  ["Transparency", "Whether observed collection matches the published notice."],
                  ["Tracking", "How many external services are contacted, and how many before consent."],
                  ["Rights", "Whether access, correction and grievance paths are discoverable."],
                ].map(([title, detail]) => (
                  <li key={title} className="flex gap-3">
                    <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-burnt" />
                    <span>
                      <span className="block text-sm font-medium text-ink">{title}</span>
                      <span className="mt-0.5 block text-xs leading-relaxed text-ink-secondary">
                        {detail}
                      </span>
                    </span>
                  </li>
                ))}
              </ul>
            </CardBody>
          </Card>

          <Card>
            <CardHeader title="Constraints the extension must respect" />
            <CardBody>
              <ul className="space-y-2 text-xs leading-relaxed text-ink-secondary">
                <li>• Read-only. The extension never modifies the page it is inspecting.</li>
                <li>• Local-first. Page content is analysed without being uploaded by default.</li>
                <li>• Explicit action. Nothing runs until the user asks for a snapshot.</li>
                <li>• Same vocabulary. Risk indicators and potential gaps, never a compliance verdict.</li>
              </ul>
            </CardBody>
          </Card>
        </div>
      </div>
    </div>
  );
}
