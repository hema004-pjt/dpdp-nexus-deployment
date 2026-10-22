import type { Metadata } from "next";
import { ShieldQuestion, SlidersHorizontal, UserCheck, Wand2 } from "lucide-react";
import { routes } from "@/config/routes";
import { CtaBand, FeatureGrid, MarketingHero, SplitFeature } from "@/features/marketing/Sections";

export const metadata: Metadata = {
  title: "Consent",
  description:
    "Consent posture, interface fairness analysis, a behaviour simulator and an AI-assisted notice studio.",
};

export default function ConsentSolutionPage() {
  return (
    <>
      <MarketingHero
        eyebrow="Consent"
        title="A banner is not consent. The choice inside it is."
        body="Nexus scores consent as six separate dimensions — clarity, purpose specificity, choice symmetry, granularity, withdrawal accessibility and record quality — because a product can do one well and all the others badly."
        primary={{ label: "Open Consent Intelligence", href: routes.consent }}
        secondary={{ label: "Try the simulator", href: routes.consentSimulator }}
        aside={
          <div className="rounded-xl border border-line bg-surface p-6">
            <p className="text-eyebrow">Demo consent posture</p>
            <p className="tabular mt-2 font-display text-5xl font-semibold text-ink">61</p>
            <div className="mt-5 space-y-2.5">
              {[
                ["Clarity", 68],
                ["Purpose specificity", 44],
                ["Choice symmetry", 38],
                ["Granularity", 41],
                ["Withdrawal", 29],
                ["Record quality", 72],
              ].map(([label, value]) => (
                <div key={label as string}>
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-ink-secondary">{label}</span>
                    <span className="tabular font-medium text-ink">{value}</span>
                  </div>
                  <div className="h-1.5 w-full overflow-hidden rounded-full bg-sunken">
                    <div
                      className={
                        (value as number) >= 65 ? "h-full bg-risk-low" : (value as number) >= 45 ? "h-full bg-risk-medium" : "h-full bg-risk-high"
                      }
                      style={{ width: `${value}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        }
      />

      <FeatureGrid
        eyebrow="Consent suite"
        title="Four tools that answer four different questions."
        items={[
          { icon: UserCheck, title: "Consent Intelligence", body: "Where the posture is weak, why, and which evidence shows it.", href: routes.consent },
          { icon: SlidersHorizontal, title: "Consent Simulator", body: "See which hosts fire before interaction, after rejection, after selection and after accept-all.", href: routes.consentSimulator },
          { icon: Wand2, title: "Consent Studio", body: "Draft plain-language, short, detailed, mobile and banner variants from one structured input.", href: routes.consentStudio },
          { icon: ShieldQuestion, title: "Interface Fairness", body: "Pre-selection, asymmetry, hidden rejection, repeated prompts, bundling and confusing language.", href: routes.fairness },
        ]}
        columns={2}
      />

      <SplitFeature
        eyebrow="Interface fairness"
        title="Design decisions are compliance decisions."
        body="A reject link at 40% of the accept button's hit area is a measurable fact, not an opinion. Nexus measures it, captures the screenshot, and shows a before/after that a designer can act on directly."
        points={[
          "Hit-area ratio and contrast measured for accept versus reject.",
          "Default checked state inspected on every optional input.",
          "Re-prompt behaviour tested by navigating after a recorded rejection.",
          "Every pattern paired with concrete before/after copy and layout guidance.",
        ]}
        reverse
        visual={
          <div className="space-y-4">
            <div className="rounded-lg border border-risk-high/30 bg-risk-high/6 p-5">
              <p className="text-2xs font-bold uppercase tracking-wider text-risk-high">Before</p>
              <div className="mt-3 flex items-center gap-3">
                <span className="rounded-md bg-surface-inverse px-4 py-2 text-xs font-medium text-ink-inverse">
                  Accept All
                </span>
                <span className="text-2xs text-ink-tertiary underline">reject</span>
              </div>
            </div>
            <div className="rounded-lg border border-risk-resolved/30 bg-risk-resolved/6 p-5">
              <p className="text-2xs font-bold uppercase tracking-wider text-risk-resolved">After</p>
              <div className="mt-3 flex items-center gap-3">
                <span className="rounded-md bg-surface-inverse px-4 py-2 text-xs font-medium text-ink-inverse">
                  Accept All
                </span>
                <span className="rounded-md border border-line-strong px-4 py-2 text-xs font-medium text-ink">
                  Reject All
                </span>
              </div>
            </div>
          </div>
        }
      />

      <CtaBand
        title="Make the choice real."
        body="Consent Studio drafts are AI-assisted. Human and legal review is recommended before anything is published."
        primary={{ label: "Open Consent Studio", href: routes.consentStudio }}
      />
    </>
  );
}
