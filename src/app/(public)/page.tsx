import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Code2,
  FileSearch,
  Gavel,
  Globe,
  Radio,
  Scale,
  ShieldCheck,
  Users,
} from "lucide-react";
import { NexusMark } from "@/components/brand/NexusMark";
import { DemoBadge } from "@/components/common/DemoBadge";
import { Reveal } from "@/components/common/Reveal";
import { Button } from "@/components/ui/Button";
import { routes } from "@/config/routes";
import { site, vocabulary } from "@/config/site";
import { DemoScanner } from "@/features/landing/DemoScanner";
import { NexusCore } from "@/features/landing/NexusCore";
import { OpeningSequence } from "@/features/landing/OpeningSequence";
import { ScrollStory } from "@/features/landing/ScrollStory";
import { ClientGlobeWrapper } from "@/components/viz/ClientGlobeWrapper";

const AUDIENCES = [
  {
    icon: Building2,
    title: "Organisations",
    body: "See where potential compliance gaps sit across your estate, who owns them, and what changed since the last assessment.",
    href: routes.solutionOrganisations,
  },
  {
    icon: Code2,
    title: "Developers",
    body: "Catch privacy problems while you are still building — form fields, consent gating, tag firing order and cookie attributes.",
    href: routes.solutionPrivacyIntelligence,
  },
  {
    icon: Scale,
    title: "Compliance & Legal",
    body: "Inspect the evidence behind every finding, mark what needs human judgement, and produce reports someone can defend.",
    href: routes.solutionOrganisations,
  },
  {
    icon: FileSearch,
    title: "Auditors",
    body: "Trace any conclusion to a hashed, timestamped artefact. Rule, evidence, decision, confidence, reviewer, history.",
    href: routes.solutionOrganisations,
  },
  {
    icon: Users,
    title: "Citizens",
    body: "Understand in plain language what a website appears to collect, why, who receives it, and what you can ask for.",
    href: routes.solutionCitizens,
  },
  {
    icon: Gavel,
    title: "Researchers",
    body: "Explore aggregate, privacy-preserving compliance patterns across sectors and benchmark statutory readiness.",
    href: routes.publicExplorer,
  },
];

const PILLARS = [
  {
    title: "Evidence, not assertion",
    body: "Every finding links to a screenshot, DOM snapshot, policy excerpt or network observation — captured, hashed and timestamped.",
  },
  {
    title: "Confidence is visible",
    body: "Nexus states how sure it is. Low-confidence observations are routed for human review rather than presented as fact.",
  },
  {
    title: "Language stays honest",
    body: `Nexus reports ${vocabulary.gap.toLowerCase()}s and ${vocabulary.indicator.toLowerCase()}s. It never claims certification or legal compliance.`,
  },
];

export default function LandingPage() {
  return (
    <>
      <OpeningSequence />

      {/* ---------------------------------------------------------- HERO */}
      <section className="relative overflow-hidden">
        <div
          aria-hidden
          className="pointer-events-none absolute inset-0"
          style={{
            background:
              "radial-gradient(1100px 520px at 78% -8%, rgb(var(--accent-saffron) / 0.14), transparent 62%), radial-gradient(760px 420px at 8% 8%, rgb(var(--accent-burnt) / 0.07), transparent 60%)",
          }}
        />
        <div className="relative mx-auto grid max-w-shell items-center gap-12 px-5 pb-16 pt-10 sm:px-7 lg:grid-cols-[1.05fr_1fr] lg:gap-16 lg:px-10 lg:pb-24 lg:pt-16">
          <div>
            <Reveal>
              <div className="mb-6 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center gap-2 rounded-full border border-line bg-surface px-3 py-1 text-2xs font-medium uppercase tracking-[0.12em] text-ink-secondary">
                  <ShieldCheck className="h-3.5 w-3.5 text-emerald" aria-hidden />
                  Privacy intelligence for India&apos;s DPDP ecosystem
                </span>
                <DemoBadge label="Compliance Engine Active" compact />
              </div>
            </Reveal>

            <Reveal delay={0.05}>
              <h1 className="font-display text-5xl font-semibold leading-[0.98] tracking-tight text-ink sm:text-6xl lg:text-7xl">
                Intelligence for a
                <br />
                <span className="text-burnt">Privacy-First</span>
                <br />
                Digital India.
              </h1>
            </Reveal>

            <Reveal delay={0.1}>
              <p className="mt-6 max-w-xl text-lg leading-relaxed text-ink-secondary">
                DPDP Nexus performs automated, evidence-grounded website privacy readiness assessments
                against India&apos;s Digital Personal Data Protection Act, 2023. Real-time web crawler,
                multi-agent statutory consent analysis, and actionable remediation engineering.
              </p>
            </Reveal>

            <Reveal delay={0.15}>
              <div className="mt-8 flex flex-wrap items-center gap-3">
                <Link href={routes.scan}>
                  <Button size="lg" iconRight={<ArrowRight className="h-4 w-4" />}>
                    Start Assessment
                  </Button>
                </Link>
                <Link href={routes.commandCentre}>
                  <Button size="lg" variant="outline">
                    Explore Platform
                  </Button>
                </Link>
              </div>
            </Reveal>

            <Reveal delay={0.2}>
              <dl className="mt-12 grid max-w-lg grid-cols-3 gap-6 border-t border-line pt-6">
                {[
                  { label: "AI Agents", value: "10" },
                  { label: "DPDP Rules", value: "21" },
                  { label: "Evidence Types", value: "8" },
                ].map((stat) => (
                  <div key={stat.label}>
                    <dt className="text-2xs uppercase tracking-[0.1em] text-ink-tertiary">
                      {stat.label}
                    </dt>
                    <dd className="tabular mt-1 font-display text-3xl font-semibold text-ink">
                      {stat.value}
                    </dd>
                  </div>
                ))}
              </dl>
            </Reveal>
          </div>

          <Reveal delay={0.12}>
            <div className="flex flex-col items-center">
              <ClientGlobeWrapper />
            </div>
          </Reveal>
        </div>
      </section>

      {/* ------------------------------------------------------- SCANNER */}
      <section
        aria-labelledby="scan-heading"
        className="mx-auto max-w-content px-5 pb-20 sm:px-7 lg:px-10"
      >
        <Reveal>
          <div className="rounded-2xl border border-line bg-subtle p-6 sm:p-8">
            <div className="mb-6 max-w-2xl">
              <h2
                id="scan-heading"
                className="font-display text-2xl font-semibold tracking-tight text-ink sm:text-3xl"
              >
                Start with an address.
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                Enter any public website address to trigger a live DPDP Act compliance audit.
                Our engine crawls same-origin pages, detects tracking cookies, evaluates consent mechanisms, and compiles verifiable statutory evidence.
              </p>
            </div>
            <DemoScanner />
          </div>
        </Reveal>
      </section>

      {/* --------------------------------------------------- PRIVACY DOMAINS ORBIT */}
      <section className="mx-auto max-w-content px-5 py-16 sm:px-7 lg:px-10 border-t border-line">
        <Reveal>
          <div className="text-center max-w-2xl mx-auto mb-10">
            <p className="text-eyebrow">Statutory Evaluation Architecture</p>
            <h2 className="mt-3 font-display text-3xl font-semibold tracking-tight text-ink sm:text-4xl">
              Eight Interconnected DPDP Act Domains
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-ink-secondary">
              Hover over any domain to inspect statutory verification rules, observable evidence links, and multi-agent confidence metrics.
            </p>
          </div>
          <NexusCore />
        </Reveal>
      </section>

      {/* --------------------------------------------------- SCROLL STORY */}
      <div className="border-y border-line bg-surface">
        <ScrollStory />
      </div>

      {/* --------------------------------------------------------- PILLARS */}
      <section
        aria-labelledby="pillars-heading"
        className="mx-auto max-w-content px-5 py-24 sm:px-7 lg:px-10"
      >
        <Reveal>
          <p className="text-eyebrow">What makes it defensible</p>
          <h2
            id="pillars-heading"
            className="mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl"
          >
            An assessment is only useful if someone can check it.
          </h2>
        </Reveal>

        <div className="mt-12 grid gap-6 md:grid-cols-3">
          {PILLARS.map((pillar, index) => (
            <Reveal key={pillar.title} delay={index * 0.06}>
              <article className="h-full rounded-lg border border-line bg-surface p-6">
                <span className="font-mono text-xs font-semibold tracking-[0.2em] text-burnt">
                  0{index + 1}
                </span>
                <h3 className="mt-3 font-display text-xl font-semibold tracking-tight text-ink">
                  {pillar.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{pillar.body}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </section>

      {/* ------------------------------------------------------- AUDIENCES */}
      <section
        aria-labelledby="audience-heading"
        className="border-t border-line bg-subtle"
      >
        <div className="mx-auto max-w-content px-5 py-24 sm:px-7 lg:px-10">
          <Reveal>
            <p className="text-eyebrow">Who it is for</p>
            <h2
              id="audience-heading"
              className="mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl"
            >
              The same evidence, told six different ways.
            </h2>
          </Reveal>

          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {AUDIENCES.map((audience, index) => (
              <Reveal key={audience.title} delay={index * 0.04}>
                <Link
                  href={audience.href}
                  className="group flex h-full flex-col rounded-lg border border-line bg-surface p-6 transition-all duration-base hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md"
                >
                  <audience.icon className="h-5 w-5 text-burnt" aria-hidden />
                  <h3 className="mt-4 text-base font-semibold tracking-tight text-ink">
                    {audience.title}
                  </h3>
                  <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-secondary">
                    {audience.body}
                  </p>
                  <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-ink-secondary transition-colors group-hover:text-burnt">
                    Learn more
                    <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                  </span>
                </Link>
              </Reveal>
            ))}
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------------- CTA */}
      <section className="border-t border-line bg-surface-inverse text-ink-inverse">
        <div className="relative mx-auto max-w-content overflow-hidden px-5 py-24 text-center sm:px-7 lg:px-10">
          <div className="grain absolute inset-0" aria-hidden />
          <Reveal>
            <NexusMark size={64} animated className="mx-auto text-ink-inverse" />
            <h2 className="mx-auto mt-8 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
              Privacy work is easier when you can point at something.
            </h2>
            <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed opacity-70">
              {site.legalDisclaimer}
            </p>
            <div className="mt-8 flex flex-wrap justify-center gap-3">
              <Link href={routes.commandCentre}>
                <Button size="lg" variant="accent" iconRight={<ArrowRight className="h-4 w-4" />}>
                  Open the workspace
                </Button>
              </Link>
              <Link href={routes.citizen}>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/25 text-ink-inverse hover:bg-white/10"
                >
                  I&apos;m a citizen
                </Button>
              </Link>
            </div>
          </Reveal>
        </div>
      </section>
    </>
  );
}
