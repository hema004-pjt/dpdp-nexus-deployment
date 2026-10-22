"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { Lock, MonitorSmartphone, Radio } from "lucide-react";
import { DemoBadge } from "@/components/common/DemoBadge";
import { PageHeader } from "@/components/common/PageHeader";
import { Badge } from "@/components/ui/Badge";
import { Card, CardBody, CardHeader } from "@/components/ui/Card";
import { Notice } from "@/components/ui/Feedback";
import { Segmented } from "@/components/ui/Segmented";
import { allSimulatedRequests } from "@/services/consentService";
import { CONSENT_MODE_LABEL } from "@/lib/format";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import type { ConsentMode, CookieCategory } from "@/types";
import { cn } from "@/lib/cn";

const MODES: { value: ConsentMode; label: string }[] = [
  { value: "before_interaction", label: "Before Interaction" },
  { value: "reject_optional", label: "Reject Optional" },
  { value: "accept_selected", label: "Accept Selected" },
  { value: "accept_all", label: "Accept All" },
];

const CATEGORY_STYLE: Record<CookieCategory, { label: string; dot: string; badge: "success" | "medium" | "high" | "neutral" }> = {
  essential: { label: "Essential", dot: "bg-risk-resolved", badge: "success" },
  analytics: { label: "Analytics", dot: "bg-risk-medium", badge: "medium" },
  marketing: { label: "Marketing", dot: "bg-risk-high", badge: "high" },
  unknown: { label: "Unknown", dot: "bg-risk-none", badge: "neutral" },
};

export function ConsentSimulator() {
  const reduced = useReducedMotionSafe();
  const [mode, setMode] = useState<ConsentMode>("before_interaction");
  const all = allSimulatedRequests();

  const fired = useMemo(() => all.filter((request) => request.firedIn.includes(mode)), [all, mode]);
  const blocked = useMemo(() => all.filter((request) => !request.firedIn.includes(mode)), [all, mode]);

  const counts = useMemo(() => {
    const base: Record<CookieCategory, number> = { essential: 0, analytics: 0, marketing: 0, unknown: 0 };
    fired.forEach((request) => {
      base[request.category] += 1;
    });
    return base;
  }, [fired]);

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Consent"
        title="Consent Simulator"
        description="What actually fires under each consent state. Educational simulation based on the demonstration assessment — the browser here is a representation, not a live page."
        meta={
          <>
            <DemoBadge label="Educational simulation" />
            <Badge tone="neutral">{all.length} observed hosts</Badge>
          </>
        }
      />

      <Notice tone="warning" title="This is a simulation">
        Requests shown are drawn from the demonstration assessment&apos;s recorded network
        observations. Nothing is executed and no host is contacted.
      </Notice>

      <Segmented
        label="Consent state"
        value={mode}
        onChange={setMode}
        options={MODES}
        className="w-full overflow-x-auto sm:w-auto"
      />

      <div className="grid gap-4 lg:grid-cols-[1.1fr_1fr]">
        {/* virtual browser */}
        <Card>
          <CardHeader
            title="Virtual browser"
            description={CONSENT_MODE_LABEL[mode]}
            icon={<MonitorSmartphone className="h-4 w-4" />}
          />
          <CardBody>
            <div className="overflow-hidden rounded-lg border border-line">
              <div className="flex h-9 items-center gap-1.5 border-b border-line bg-subtle px-3">
                <span className="h-2 w-2 rounded-full bg-line-strong" />
                <span className="h-2 w-2 rounded-full bg-line-strong" />
                <span className="h-2 w-2 rounded-full bg-line-strong" />
                <span className="ml-2 flex items-center gap-1 font-mono text-2xs text-ink-tertiary">
                  <Lock className="h-2.5 w-2.5" aria-hidden />
                  www.anvayaretail.in
                </span>
              </div>

              <div className="relative h-[300px] bg-canvas p-5">
                <div className="mb-4 h-5 w-2/5 rounded bg-sunken" />
                <div className="space-y-2">
                  <div className="h-2.5 w-full rounded bg-sunken" />
                  <div className="h-2.5 w-5/6 rounded bg-sunken" />
                  <div className="h-2.5 w-4/6 rounded bg-sunken" />
                </div>
                <div className="mt-5 grid grid-cols-3 gap-3">
                  {Array.from({ length: 3 }).map((_, index) => (
                    <div key={index} className="h-20 rounded border border-line bg-surface" />
                  ))}
                </div>

                <AnimatePresence>
                  {mode === "before_interaction" ? (
                    <motion.div
                      initial={reduced ? false : { y: 40, opacity: 0 }}
                      animate={{ y: 0, opacity: 1 }}
                      exit={reduced ? undefined : { y: 40, opacity: 0 }}
                      transition={{ type: "spring", stiffness: 320, damping: 32 }}
                      className="absolute inset-x-3 bottom-3 rounded-lg border border-line bg-surface p-3 shadow-lg"
                    >
                      <p className="text-xs leading-relaxed text-ink-secondary">
                        We use cookies to improve your experience.
                      </p>
                      <div className="mt-2.5 flex items-center gap-3">
                        <span className="rounded-md bg-surface-inverse px-3 py-1.5 text-2xs font-medium text-ink-inverse">
                          Accept All
                        </span>
                        <span className="text-2xs text-ink-tertiary underline">manage</span>
                      </div>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            </div>

            <div className="mt-4 grid grid-cols-4 gap-2">
              {(Object.keys(counts) as CookieCategory[]).map((category) => (
                <div key={category} className="rounded-md border border-line bg-subtle px-3 py-2 text-center">
                  <span
                    aria-hidden
                    className={cn("mx-auto block h-1.5 w-6 rounded-full", CATEGORY_STYLE[category].dot)}
                  />
                  <p className="tabular mt-2 text-lg font-semibold text-ink">{counts[category]}</p>
                  <p className="text-2xs uppercase tracking-[0.08em] text-ink-tertiary">
                    {CATEGORY_STYLE[category].label}
                  </p>
                </div>
              ))}
            </div>
          </CardBody>
        </Card>

        {/* network behaviour */}
        <Card>
          <CardHeader
            title="Network behaviour"
            description={`${fired.length} requests fire · ${blocked.length} suppressed`}
            icon={<Radio className="h-4 w-4" />}
          />
          <CardBody className="space-y-4">
            <div>
              <p className="text-eyebrow mb-2">Fires in this state</p>
              <ul className="space-y-1.5">
                <AnimatePresence initial={false}>
                  {fired.map((request) => (
                    <motion.li
                      key={request.id}
                      layout
                      initial={reduced ? false : { opacity: 0, x: -8 }}
                      animate={{ opacity: 1, x: 0 }}
                      exit={reduced ? undefined : { opacity: 0, x: 8 }}
                      transition={{ duration: 0.22 }}
                      className="flex items-start gap-3 rounded-md border border-line bg-surface px-3 py-2"
                    >
                      <span
                        aria-hidden
                        className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", CATEGORY_STYLE[request.category].dot)}
                      />
                      <span className="min-w-0 flex-1">
                        <span className="block truncate font-mono text-xs text-ink">{request.host}</span>
                        <span className="mt-0.5 block text-2xs text-ink-tertiary">{request.purpose}</span>
                      </span>
                      <Badge tone={CATEGORY_STYLE[request.category].badge}>
                        {CATEGORY_STYLE[request.category].label}
                      </Badge>
                    </motion.li>
                  ))}
                </AnimatePresence>
              </ul>
            </div>

            {blocked.length > 0 ? (
              <div>
                <p className="text-eyebrow mb-2">Suppressed in this state</p>
                <ul className="space-y-1">
                  {blocked.map((request) => (
                    <li
                      key={request.id}
                      className="flex items-center gap-3 rounded-md border border-dashed border-line px-3 py-1.5 opacity-60"
                    >
                      <span className="truncate font-mono text-2xs text-ink-tertiary">{request.host}</span>
                      <span className="ml-auto text-2xs text-ink-tertiary">
                        {CATEGORY_STYLE[request.category].label}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            ) : null}

            {mode === "before_interaction" ? (
              <Notice tone="critical" title="Six requests before any choice">
                Analytics, session replay, advertising and an unattributed tag all fire before the
                banner receives any interaction. This is the observation behind finding fnd_001.
              </Notice>
            ) : null}
          </CardBody>
        </Card>
      </div>
    </div>
  );
}
