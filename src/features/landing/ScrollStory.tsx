"use client";

import { useEffect, useRef, useState } from "react";
import { motion, useScroll, useTransform } from "framer-motion";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { cn } from "@/lib/cn";

interface Chapter {
  id: string;
  step: string;
  title: string;
  body: string;
}

const CHAPTERS: Chapter[] = [
  { id: "website", step: "01", title: "It starts with a website", body: "Nexus enumerates the pages a person can actually reach — not a sitemap someone maintained two years ago." },
  { id: "forms", step: "02", title: "Then the forms", body: "Every input is located and classified. A form is where an organisation asks for something, so it is where the assessment begins." },
  { id: "fields", step: "03", title: "And the data fields inside them", body: "Name, email, phone, date of birth, location. Each one is a claim about what the organisation needs." },
  { id: "consent", step: "04", title: "The consent interface is inspected", body: "Not just whether a banner exists — whether the choice inside it is specific, symmetric and reversible." },
  { id: "policies", step: "05", title: "The published notice is read", body: "Every observed data category is matched against the purposes the notice actually states. Gaps surface immediately." },
  { id: "trackers", step: "06", title: "Network activity is observed", body: "What loads before a choice is made, what fires afterwards, and which hosts receive an identifier." },
  { id: "map", step: "07", title: "A data map is assembled", body: "Principal → data → purpose → system → third party. Every edge carries evidence, not assumption." },
  { id: "agents", step: "08", title: "Specialist agents evaluate it", body: "Consent, notice, rights, retention, security, children, grievance, sharing and interface fairness — each with its own mandate and confidence." },
  { id: "findings", step: "09", title: "Findings are produced", body: "What was found, where, why it matters, which requirement it relates to, how confident the system is, and what would fix it." },
  { id: "reports", step: "10", title: "Audit reports are generated", body: "Executive summary, technical findings, and DPDP Act statutory mapping in PDF, CSV, and HTML formats." },
  { id: "trust", step: "11", title: "Trust becomes measurable", body: "Not a certificate. A traceable, re-runnable picture of what a website appears to do with personal information." },
];

export function ScrollStory() {
  const reduced = useReducedMotionSafe();
  const containerRef = useRef<HTMLDivElement>(null);
  const [activeIndex, setActiveIndex] = useState(0);
  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });
  const lineHeight = useTransform(scrollYProgress, [0.1, 0.85], ["0%", "100%"]);

  useEffect(() => {
    const nodes = containerRef.current?.querySelectorAll("[data-chapter-index]");
    if (!nodes) return;
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            const index = Number((entry.target as HTMLElement).dataset.chapterIndex);
            setActiveIndex(index);
          }
        });
      },
      { rootMargin: "-45% 0px -45% 0px", threshold: 0 },
    );
    nodes.forEach((node) => observer.observe(node));
    return () => observer.disconnect();
  }, []);

  return (
    <section
      ref={containerRef}
      aria-labelledby="story-heading"
      className="relative mx-auto max-w-content px-5 py-24 sm:px-7 lg:px-10 lg:py-30"
    >
      <div className="mb-16 max-w-2xl">
        <p className="text-eyebrow">How an assessment works</p>
        <h2
          id="story-heading"
          className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl"
        >
          From a URL to a defensible picture of how personal data is handled.
        </h2>
      </div>

      <div className="relative grid gap-x-12 lg:grid-cols-[220px_1fr]">
        {/* progress rail */}
        <div className="sticky top-28 hidden h-[420px] lg:block">
          <div className="relative h-full">
            <span aria-hidden className="absolute left-[7px] top-0 h-full w-px bg-line" />
            {!reduced ? (
              <motion.span
                aria-hidden
                className="absolute left-[7px] top-0 w-px bg-burnt"
                style={{ height: lineHeight }}
              />
            ) : null}
            <ol className="relative space-y-3">
              {CHAPTERS.map((chapter, index) => (
                <li key={chapter.id} className="flex items-center gap-3">
                  <span
                    aria-hidden
                    className={cn(
                      "h-3.5 w-3.5 shrink-0 rounded-full border-2 border-canvas transition-colors duration-base",
                      index <= activeIndex ? "bg-burnt" : "bg-line-strong",
                    )}
                  />
                  <span
                    className={cn(
                      "font-mono text-xs transition-colors duration-base",
                      index === activeIndex ? "font-semibold text-ink" : "text-ink-tertiary",
                    )}
                  >
                    {chapter.step} · {chapter.title.split(" ").slice(0, 3).join(" ")}
                  </span>
                </li>
              ))}
            </ol>
          </div>
        </div>

        {/* chapters */}
        <ol className="space-y-16 lg:space-y-24">
          {CHAPTERS.map((chapter, index) => (
            <li key={chapter.id} data-chapter-index={index}>
              <motion.div
                initial={reduced ? undefined : { opacity: 0, y: 20 }}
                whileInView={reduced ? undefined : { opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-100px" }}
                transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
                className="max-w-xl"
              >
                <span className="font-mono text-xs font-semibold tracking-[0.2em] text-burnt">
                  {chapter.step}
                </span>
                <h3 className="mt-2 font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl">
                  {chapter.title}
                </h3>
                <p className="mt-3 text-base leading-relaxed text-ink-secondary">{chapter.body}</p>
                <StoryVisual id={chapter.id} active={index === activeIndex} reduced={reduced} />
              </motion.div>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}

/** Small, purposeful diagram per chapter — the motion explains the step. */
function StoryVisual({
  id,
  active,
  reduced,
}: {
  id: string;
  active: boolean;
  reduced: boolean;
}) {
  const common = "mt-6 rounded-lg border border-line bg-surface p-4";

  if (id === "website" || id === "forms" || id === "fields") {
    const highlight = id === "fields";
    return (
      <div className={common}>
        <div className="mb-3 flex items-center gap-1.5">
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="h-2 w-2 rounded-full bg-line-strong" />
          <span className="ml-2 font-mono text-2xs text-ink-tertiary">
            anvayaretail.in/account/create
          </span>
        </div>
        <div className="space-y-2">
          {["Full name", "Email address", "Mobile number", "Date of birth"].map((field, index) => (
            <motion.div
              key={field}
              className={cn(
                "flex items-center justify-between rounded-sm border px-3 py-2 text-xs",
                highlight && index === 2
                  ? "border-risk-critical bg-risk-critical/8 text-ink"
                  : "border-line bg-subtle text-ink-secondary",
              )}
              animate={
                reduced || !active
                  ? {}
                  : { opacity: [0.6, 1], x: [-4, 0] }
              }
              transition={{ duration: 0.4, delay: index * 0.08 }}
            >
              <span>{field}</span>
              {highlight && index === 2 ? (
                <span className="text-2xs font-semibold uppercase tracking-wider text-risk-critical">
                  No stated purpose
                </span>
              ) : (
                <span className="font-mono text-2xs text-ink-tertiary">input</span>
              )}
            </motion.div>
          ))}
        </div>
      </div>
    );
  }

  if (id === "consent") {
    return (
      <div className={common}>
        <p className="mb-3 text-xs text-ink-secondary">
          We use cookies to improve your experience.
        </p>
        <div className="flex items-center gap-3">
          <span className="rounded-md bg-surface-inverse px-4 py-2 text-xs font-medium text-ink-inverse">
            Accept All
          </span>
          <span className="text-2xs text-ink-tertiary underline underline-offset-2">manage</span>
          <span className="ml-auto rounded-full border border-risk-high/30 bg-risk-high/10 px-2 py-0.5 text-2xs font-semibold text-risk-high">
            Asymmetry 0.40
          </span>
        </div>
      </div>
    );
  }

  if (id === "policies") {
    return (
      <div className={cn(common, "space-y-2 font-mono text-2xs")}>
        {[
          { label: "name", ok: true },
          { label: "email", ok: true },
          { label: "phone", ok: false },
          { label: "location", ok: false },
        ].map((row) => (
          <div key={row.label} className="flex items-center justify-between">
            <span className="text-ink-secondary">observed: {row.label}</span>
            <span className={row.ok ? "text-risk-resolved" : "text-risk-critical"}>
              {row.ok ? "purpose stated ✓" : "no purpose in notice ✕"}
            </span>
          </div>
        ))}
      </div>
    );
  }

  if (id === "trackers" || id === "map" || id === "agents") {
    return (
      <div className={common}>
        <div className="flex flex-wrap gap-2">
          {(id === "agents"
            ? ["Consent", "Notice", "Rights", "Retention", "Security", "Children", "Grievance", "Sharing", "Interface"]
            : ["metrikstack.io", "adloomnetwork.com", "replaykit.co", "paynimbus-demo.in", "unlabelled-cdn.net"]
          ).map((label, index) => (
            <motion.span
              key={label}
              className="rounded-full border border-line bg-subtle px-2.5 py-1 font-mono text-2xs text-ink-secondary"
              animate={reduced || !active ? {} : { opacity: [0.5, 1], y: [4, 0] }}
              transition={{ duration: 0.35, delay: index * 0.05 }}
            >
              {label}
            </motion.span>
          ))}
        </div>
      </div>
    );
  }

  if (id === "findings") {
    return (
      <div className={cn(common, "space-y-2")}>
        {[
          { severity: "Critical", text: "Non-essential services load before consent", tone: "text-risk-critical border-risk-critical/30 bg-risk-critical/8" },
          { severity: "High", text: "Reject option visually subordinate to accept", tone: "text-risk-high border-risk-high/30 bg-risk-high/8" },
          { severity: "Medium", text: "Grievance channel has no response window", tone: "text-risk-medium border-risk-medium/30 bg-risk-medium/8" },
        ].map((row) => (
          <div key={row.severity} className={cn("rounded-sm border px-3 py-2", row.tone)}>
            <span className="text-2xs font-bold uppercase tracking-wider">{row.severity}</span>
            <p className="mt-0.5 text-xs text-ink">{row.text}</p>
          </div>
        ))}
      </div>
    );
  }

  if (id === "reports") {
    const reportFormats = ["PDF Executive Brief", "Technical Findings CSV", "Statutory HTML Digest", "Evidence Archive"];
    return (
      <div className={common}>
        <div className="flex flex-wrap items-center gap-1.5">
          {reportFormats.map((format, index) => (
            <span key={format} className="flex items-center gap-1.5">
              <span
                className={cn(
                  "rounded-full px-2.5 py-1 text-2xs font-medium",
                  index === 0 ? "bg-surface-inverse text-ink-inverse" : "bg-subtle text-ink-tertiary",
                )}
              >
                {format}
              </span>
              {index < reportFormats.length - 1 ? (
                <span aria-hidden className="text-ink-tertiary">
                  ·
                </span>
              ) : null}
            </span>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className={cn(common, "flex items-center justify-between")}>
      <div>
        <p className="tabular font-display text-4xl font-semibold text-ink">78</p>
        <p className="mt-1 text-xs text-ink-tertiary">
          Posture score · confidence 0.82 · 83 evidence items
        </p>
      </div>
      <span className="rounded-full border border-risk-medium/30 bg-risk-medium/10 px-3 py-1 text-2xs font-semibold uppercase tracking-wider text-risk-medium">
        Moderate Risk
      </span>
    </div>
  );
}
