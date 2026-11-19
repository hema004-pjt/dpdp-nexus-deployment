import type { Metadata } from "next";
import { FileSearch, GitBranch, Radar, Scale, ShieldCheck, Sparkles } from "lucide-react";
import { routes } from "@/config/routes";
import { CtaBand, FeatureGrid, MarketingHero, SplitFeature } from "@/features/marketing/Sections";

export const metadata: Metadata = {
  title: "Privacy Intelligence",
  description:
    "Automated assessment, evidence capture and requirement-linked findings for websites in India's DPDP ecosystem.",
};

export default function PrivacyIntelligencePage() {
  return (
    <>
      <MarketingHero
        eyebrow="Privacy Intelligence"
        title="Observe what a website does. Not what it says it does."
        body="Nexus reads the live surface — forms, cookies, network activity, the published notice — and reconciles the two. Where they disagree, that disagreement becomes an evidenced finding."
        primary={{ label: "Run a demo assessment", href: routes.scan }}
        secondary={{ label: "Browse the Evidence Vault", href: routes.evidence }}
        aside={
          <div className="rounded-xl border border-line bg-surface p-6">
            <p className="text-eyebrow">A finding, in full</p>
            <p className="mt-3 text-sm font-semibold text-ink">
              Purpose for phone number collection not stated in the privacy notice
            </p>
            <dl className="mt-4 space-y-2.5 text-xs">
              {[
                ["Where", "/account/create · /checkout"],
                ["Requirement", "Notice · Purpose limitation"],
                ["Confidence", "0.84 — high"],
                ["Evidence", "evd_005 (form) · evd_006 (policy excerpt)"],
                ["Review", "Human review required"],
              ].map(([label, value]) => (
                <div key={label} className="flex gap-3">
                  <dt className="w-24 shrink-0 uppercase tracking-[0.1em] text-ink-tertiary">
                    {label}
                  </dt>
                  <dd className="text-ink-secondary">{value}</dd>
                </div>
              ))}
            </dl>
          </div>
        }
      />

      <FeatureGrid
        eyebrow="What you get"
        title="Assessment output that survives a second opinion."
        items={[
          { icon: Radar, title: "Live assessment", body: "Agents activate visibly, with an activity feed you can read while it runs.", href: routes.live },
          { icon: ShieldCheck, title: "Evidence vault", body: "Hashed artefacts with timestamps, agent attribution and finding linkage — ready for auditor review.", href: routes.evidence },
          { icon: GitBranch, title: "Data flow", body: "An interactive map from the individual to every third party that appears to receive something.", href: routes.dataFlow },
          { icon: Sparkles, title: "Specialist agents", body: "Eleven mandates rather than one monolithic scan, each reporting its own confidence.", href: routes.agents },
          { icon: Scale, title: "Rule evaluation", body: "Requirement-linked rules with declared tests and honest outcomes, including insufficient evidence.", href: routes.rules },
          { icon: FileSearch, title: "Evidence vault", body: "Hashed artefacts with timestamps, agent attribution and finding linkage.", href: routes.evidence },
        ]}
      />

      <SplitFeature
        eyebrow="Confidence"
        title="A number Nexus is unsure about should look different from one it is sure about."
        body="Confidence is attached to every finding, rule evaluation and agent output, and it is displayed as a value and a level — never colour alone. Low-confidence observations are routed for human review rather than presented as conclusions."
        points={[
          "High (≥0.80), medium (0.55–0.79) and low (<0.55) bands, shown numerically alongside the label.",
          "Findings that require judgement — for example whether a service is directed at children — are explicitly flagged.",
          "'Insufficient evidence' is a distinct rule result from 'potential gap'.",
          "Every agent publishes its own average confidence so weak signals are visible at the fleet level.",
        ]}
        visual={
          <div className="space-y-3 rounded-lg border border-line bg-surface p-6">
            {[
              { label: "Crawler", value: 0.96 },
              { label: "Security", value: 0.88 },
              { label: "Notice", value: 0.78 },
              { label: "Rights", value: 0.69 },
              { label: "Children", value: 0.57 },
            ].map((row) => (
              <div key={row.label}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-ink-secondary">{row.label}</span>
                  <span className="tabular font-medium text-ink">{row.value.toFixed(2)}</span>
                </div>
                <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunken">
                  <div
                    className={
                      row.value >= 0.8 ? "h-full bg-risk-resolved" : row.value >= 0.55 ? "h-full bg-risk-medium" : "h-full bg-risk-high"
                    }
                    style={{ width: `${row.value * 100}%` }}
                  />
                </div>
              </div>
            ))}
          </div>
        }
      />

      <CtaBand
        title="Every claim points at something."
        body="Nexus produces risk indicators and potential compliance gaps that require review. It does not certify compliance."
        primary={{ label: "Open the workspace", href: routes.commandCentre }}
        secondary={{ label: "Browse the evidence model", href: routes.evidence }}
      />
    </>
  );
}
