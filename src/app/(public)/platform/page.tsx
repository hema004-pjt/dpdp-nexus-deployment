import type { Metadata } from "next";
import {
  Blocks,
  BookOpen,
  Boxes,
  Crosshair,
  FileSearch,
  GitBranch,
  Radar,
  ScanSearch,
  Scale,
  Sparkles,
  TriangleAlert,
  UserCheck,
} from "lucide-react";
import { NexusMark } from "@/components/brand/NexusMark";
import { routes } from "@/config/routes";
import { CtaBand, FeatureGrid, MarketingHero, SplitFeature } from "@/features/marketing/Sections";

export const metadata: Metadata = {
  title: "Platform",
  description:
    "How DPDP Nexus assesses a website: crawler, evidence capture, specialist agents, a rule engine and a traceable finding for every observation.",
};

export default function PlatformPage() {
  return (
    <>
      <MarketingHero
        eyebrow="Platform"
        title="One pipeline. Eleven agents. Every conclusion traceable."
        body="Nexus discovers what a website actually does, captures the artefacts that prove it, evaluates them against requirement-linked rules, and produces findings a human can check, challenge and act on."
        primary={{ label: "Run a demo assessment", href: routes.scan }}
        secondary={{ label: "Open the workspace", href: routes.commandCentre }}
        aside={
          <div className="rounded-xl border border-line bg-surface p-8">
            <NexusMark size={72} animated className="text-ink" />
            <p className="mt-6 text-sm leading-relaxed text-ink-secondary">
              The mark holds four nodes — data, consent, governance and trust — around a single
              core. That is also the architecture: separate concerns, one evidence trail.
            </p>
          </div>
        }
      />

      <FeatureGrid
        eyebrow="Capabilities"
        title="Everything that happens between a URL and a finding."
        items={[
          { icon: ScanSearch, title: "Website Intelligence", body: "Quick, standard and deep assessments with explicit scope, subdomain control and per-option evidence capture.", href: routes.websiteIntelligence },
          { icon: Radar, title: "Live Assessment", body: "Watch agents activate in real time with a running activity feed rather than an opaque progress bar.", href: routes.live },
          { icon: Crosshair, title: "Privacy X-Ray", body: "Every discovered data field mapped to where it was found, its declared purpose, and the consent evidence behind it.", href: routes.xray },
          { icon: GitBranch, title: "Data Flow", body: "Principal → data → purpose → system → third party, with evidence and confidence on every edge.", href: routes.dataFlow },
          { icon: UserCheck, title: "Consent Intelligence", body: "Clarity, specificity, symmetry, granularity and withdrawal scored as separate dimensions.", href: routes.consent },
          { icon: Sparkles, title: "Agent Command Centre", body: "Eleven specialist agents, each with a mandate, a confidence level and its own evidence.", href: routes.agents },
          { icon: TriangleAlert, title: "Findings", body: "What, where, why, which requirement, how confident, what evidence, what to do, and whether a human must decide.", href: routes.findings },
          { icon: Scale, title: "Rule Explorer", body: "Framework → requirement → rule → test → evidence → result, including 'insufficient evidence' as a first-class outcome.", href: routes.rules },
          { icon: FileSearch, title: "Evidence Vault", body: "Hashed, timestamped artefacts linked to the findings and rules that depend on them.", href: routes.evidence },
          { icon: Blocks, title: "Remediation", body: "A six-stage workflow with owner, department, due date and verification evidence.", href: routes.remediation },
          { icon: Boxes, title: "Third-Party Intelligence", body: "Every external service observed, what it appears to receive, and whether it was consent-gated.", href: routes.thirdParties },
          { icon: BookOpen, title: "DPDP Explorer", body: "Plain-language orientation on the concepts, roles, rights and obligations the assessment refers to.", href: routes.publicExplorer },
        ]}
      />

      <SplitFeature
        eyebrow="Architecture"
        title="Built so the demo layer can be replaced without redesigning anything."
        body="Components never touch data modules. They call services, and services currently resolve from clearly labelled demo adapters. Stage 2 replaces those adapters with HTTP calls behind the same function signatures."
        points={[
          "A single service abstraction: auth, assessment, finding, evidence, consent, organisation, report, notification, rule and more.",
          "Every adapter documents the endpoint it will call, so the swap is mechanical rather than architectural.",
          "One coherent demo dataset — the same organisation and assessment across every screen.",
          "Nothing is randomised at render time, so the numbers on one screen match the numbers on another.",
        ]}
        visual={
          <div className="rounded-lg border border-line bg-surface p-5 font-mono text-xs leading-relaxed text-ink-secondary">
            <p className="text-ink">{"// src/services/findingService.ts"}</p>
            <p className="mt-2">{"/** STAGE 2 → GET endpoints.finding.list */"}</p>
            <p>{"export async function listFindings(): Promise<Finding[]> {"}</p>
            <p className="pl-4 text-ink-tertiary">{"return demoResolve(demoFindings, 220);"}</p>
            <p>{"}"}</p>
            <p className="mt-4 text-ink">{"// becomes"}</p>
            <p>{"export async function listFindings(): Promise<Finding[]> {"}</p>
            <p className="pl-4 text-ink-tertiary">{"return apiFetch(endpoints.finding.list);"}</p>
            <p>{"}"}</p>
          </div>
        }
      />

      <CtaBand
        title="See the whole pipeline in one run."
        body="The Stage 1 build ships the full experience against a fixed demonstration dataset. Nothing pretends a real website has been scanned."
        primary={{ label: "Run a demo assessment", href: routes.scan }}
        secondary={{ label: "Read the DPDP Explorer", href: routes.publicExplorer }}
      />
    </>
  );
}
