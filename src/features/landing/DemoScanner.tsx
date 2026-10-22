"use client";

import { useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Check, Globe, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/Button";
import { routes } from "@/config/routes";
import { review2Service } from "@/services/review2Service";
import { cn } from "@/lib/cn";
import { useRouter } from "next/navigation";

const stages = [
  { label: "Validating website URL", detail: "Checking public HTTP/HTTPS address" },
  { label: "Running live website crawler", detail: "Discovering publicly reachable pages" },
  { label: "Collecting privacy evidence", detail: "Extracting observable privacy signals" },
  { label: "Evaluating DPDP requirements", detail: "Applying the Review 2 rule engine" },
  { label: "Building assessment", detail: "Preparing evidence-linked results" },
];

export function DemoScanner({
  compact = false,
  className,
}: {
  compact?: boolean;
  className?: string;
}) {
  const router = useRouter();
  const [url, setUrl] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [running, setRunning] = useState(false);
  const [stageIndex, setStageIndex] = useState(-1);
  const [done, setDone] = useState(false);

  const run = async () => {
    if (running) return;
    let target = url.trim();

    if (!target) {
      setError("Enter a website URL.");
      return;
    }

    if (!/^https?:\/\//i.test(target)) {
      target = `https://${target}`;
    }

    try {
      const parsed = new URL(target);
      if (!parsed.hostname || !parsed.hostname.includes(".")) {
        setError("Enter a public website domain, such as example.com.");
        return;
      }
      if (parsed.username || parsed.password) {
        setError("Website URLs must not contain a username or password.");
        return;
      }
      if (parsed.protocol !== "http:" && parsed.protocol !== "https:") {
        setError("Only public HTTP and HTTPS websites can be assessed.");
        return;
      }
      if (parsed.port && parsed.port !== "80" && parsed.port !== "443") {
        setError("Only standard HTTP/HTTPS ports are supported.");
        return;
      }
    } catch {
      setError("Enter a valid website URL.");
      return;
    }

    setError(null);
    setRunning(true);
    setDone(false);
    setStageIndex(0);

    try {
      setStageIndex(1);

      const assessment = await review2Service.runLive(target);

      setStageIndex(2);
      await new Promise((resolve) => setTimeout(resolve, 250));

      setStageIndex(3);
      await new Promise((resolve) => setTimeout(resolve, 250));

      setStageIndex(4);
      await new Promise((resolve) => setTimeout(resolve, 250));

      setDone(true);

      await new Promise((resolve) => setTimeout(resolve, 500));

      if (assessment?.assessmentId) {
        router.push(routes.assessment(assessment.assessmentId));
      } else {
        throw new Error("The backend returned no assessment identifier.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "The live website assessment could not be completed.",
      );
      setStageIndex(-1);
    } finally {
      setRunning(false);
    }
  };

  return (
    <div className={cn("w-full", className)}>
      <div className="rounded-xl border border-line bg-surface p-4 shadow-md sm:p-5">
        <div className="mb-3 flex items-center justify-between gap-3">
          <label
            htmlFor="live-website-url"
            className="text-xs font-medium text-ink-secondary"
          >
            Enter a public website
          </label>

          <span className="rounded-full border border-risk-resolved/30 bg-risk-resolved/5 px-2.5 py-1 text-2xs font-mono uppercase tracking-wider text-risk-resolved">
            Live Review 2
          </span>
        </div>

        <div className="flex flex-col gap-2 sm:flex-row">
          <div className="relative flex-1">
            <Globe
              className="absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-ink-tertiary"
              aria-hidden
            />

            <input
              id="live-website-url"
              value={url}
              onChange={(event) => {
                setUrl(event.target.value);
                setError(null);
              }}
              onKeyDown={(event) => {
                if (event.key === "Enter" && !running) {
                  void run();
                }
              }}
              placeholder="https://example.com"
              disabled={running}
              className={cn(
                "h-12 w-full rounded-md border bg-surface pl-10 pr-3 text-base text-ink placeholder:text-ink-tertiary sm:text-sm",
                error ? "border-risk-critical" : "border-line",
              )}
            />
          </div>

          <Button
            size="lg"
            onClick={() => void run()}
            loading={running}
            iconRight={!running ? <ArrowRight className="h-4 w-4" /> : undefined}
          >
            {running ? "Crawling..." : "Assess Website"}
          </Button>
        </div>

        {error ? (
          <p className="mt-2 text-xs text-risk-critical" role="alert">
            {error}
          </p>
        ) : (
          <p className="mt-2 text-xs leading-relaxed text-ink-tertiary">
            The live crawler attempts publicly reachable pages, collects
            observable privacy evidence, and evaluates it against the DPDP
            Review 2 engine.
          </p>
        )}

        <AnimatePresence>
          {(running || done) && (
            <motion.ol
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: "auto" }}
              className="mt-4 space-y-1.5 border-t border-line-subtle pt-4"
            >
              {stages.map((stage, index) => {
                const state =
                  index < stageIndex
                    ? "done"
                    : index === stageIndex && running
                      ? "active"
                      : "waiting";

                return (
                  <li
                    key={stage.label}
                    className={cn(
                      "flex items-center gap-3 rounded-md px-2 py-1.5 text-sm",
                      state === "active" && "bg-subtle",
                    )}
                  >
                    <span className="grid h-5 w-5 shrink-0 place-items-center">
                      {state === "done" ? (
                        <Check className="h-4 w-4 text-risk-resolved" />
                      ) : state === "active" ? (
                        <Loader2 className="h-4 w-4 animate-spin text-burnt" />
                      ) : (
                        <span className="h-1.5 w-1.5 rounded-full bg-line-strong" />
                      )}
                    </span>

                    <span className="flex-1 text-ink">
                      {stage.label}
                    </span>

                    {!compact && state !== "waiting" && (
                      <span className="hidden text-xs text-ink-tertiary sm:block">
                        {stage.detail}
                      </span>
                    )}
                  </li>
                );
              })}
            </motion.ol>
          )}
        </AnimatePresence>

        {done && (
          <motion.div
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-3 rounded-lg border border-risk-resolved/20 bg-risk-resolved/5 p-3 text-xs text-ink-secondary"
          >
            <strong className="text-ink">Live assessment completed.</strong>{" "}
            Opening the evidence-linked Review 2 results.
          </motion.div>
        )}
      </div>
    </div>
  );
}

