import type { Metadata } from "next";
import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/common/Reveal";
import { Notice } from "@/components/ui/Feedback";
import { routes } from "@/config/routes";
import { DemoScanner } from "@/features/landing/DemoScanner";
import { getStages } from "@/services/assessmentService";

export const metadata: Metadata = {
  title: "Run a Privacy Scan",
  description: "Run a live public-website assessment and inspect its evidence-linked results.",
};

export default function ScanPage() {
  const stages = getStages();

  return (
    <section className="mx-auto max-w-content px-5 py-16 sm:px-7 lg:px-10 lg:py-24">
      <Reveal>
        <p className="text-eyebrow">Run a privacy scan</p>
        <h1 className="mt-3 max-w-3xl font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
          Run a live privacy assessment, start to finish.
        </h1>
        <p className="mt-5 max-w-2xl text-lg leading-relaxed text-ink-secondary">
          Submit a public website to the local crawler, inspect the privacy signals it can actually
          observe, and review the evidence-linked rule outcomes. Results are limited by crawl access.
        </p>
      </Reveal>

      <Reveal delay={0.06} className="mt-10">
        <DemoScanner />
      </Reveal>

      <Reveal delay={0.1} className="mt-10">
        <Notice tone="warning" title="Live scan scope">
          The backend fetches publicly reachable HTTP/HTTPS pages on the target website and extracts
          visible text and links. This is a heuristic research assessment, not a legal certification.
          Browser-only interactions, JavaScript-rendered content, cookie attributes, and network
          requests are not fully observed by this crawler; unsupported workspace modules remain demo data.
        </Notice>
      </Reveal>

      <div className="mt-14">
        <h2 className="font-display text-2xl font-semibold tracking-tight text-ink">
          What happens in each stage
        </h2>
        <ol className="mt-6 grid gap-4 sm:grid-cols-2">
          {stages.map((stage, index) => (
            <Reveal key={stage.id} delay={index * 0.03}>
              <li className="rounded-lg border border-line bg-surface p-5">
                <span className="font-mono text-xs font-semibold tracking-[0.2em] text-burnt">
                  {String(index + 1).padStart(2, "0")}
                </span>
                <h3 className="mt-2 text-base font-semibold tracking-tight text-ink">
                  {stage.label}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">{stage.detail}</p>
              </li>
            </Reveal>
          ))}
        </ol>
      </div>

      <Reveal delay={0.05} className="mt-12">
        <Link
          href={routes.commandCentre}
          className="inline-flex items-center gap-2 text-sm font-medium text-burnt hover:underline"
        >
          Skip ahead to the workspace
          <ArrowRight className="h-4 w-4" aria-hidden />
        </Link>
      </Reveal>
    </section>
  );
}
