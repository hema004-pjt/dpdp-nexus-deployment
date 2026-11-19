import type { Metadata } from "next";
import { Activity, AlertCircle, Building2, FileText, Gauge, Landmark } from "lucide-react";
import { routes } from "@/config/routes";
import { CtaBand, FeatureGrid, MarketingHero, SplitFeature } from "@/features/marketing/Sections";

export const metadata: Metadata = {
  title: "For Organisations",
  description:
    "Posture tracking, statutory findings, monitoring, regulatory oversight and reporting for privacy and legal teams.",
};

export default function OrganisationsPage() {
  return (
    <>
      <MarketingHero
        eyebrow="For Organisations"
        title="Know where you stand. Show how you got there."
        body="A posture score is only useful if you can open it. Nexus lets a privacy team move from a single number to a specific evidence item in three clicks, and hand the result to engineering with an owner and a due date attached."
        primary={{ label: "Open the Command Centre", href: routes.commandCentre }}
        secondary={{ label: "See the Executive View", href: routes.executive }}
      />

      <FeatureGrid
        eyebrow="Governance"
        title="The operational half of privacy work."
        items={[
          { icon: Gauge, title: "Command Centre", body: "Posture orbit, trend, risk distribution, consent maturity, findings progress and a compliance heatmap.", href: routes.commandCentre },
          { icon: AlertCircle, title: "Findings", body: "Prioritised statutory gaps with owner, department, suggested action and evidence linkage.", href: routes.findings },
          { icon: Activity, title: "Monitoring", body: "A change timeline: notice edits, new trackers, consent interface changes and resolved issues.", href: routes.monitoring },
          { icon: Landmark, title: "Regulatory Oversight", body: "Statutory oversight and compliance audit views structured around India's DPDP Act 2023.", href: routes.regulatory },
          { icon: Building2, title: "Auditor View", body: "Evidence-first, minimal decoration, maximum traceability: rule, evidence, decision, reviewer, history.", href: routes.auditor },
          { icon: FileText, title: "Reports", body: "Executive, technical, compliance gap, evidence and consent report definitions.", href: routes.reports },
        ]}
      />

      <SplitFeature
        eyebrow="Auditability"
        title="Every finding is evidence-linked and traceable."
        body="Nexus connects every compliance gap to the statutory rule it violates, the evidence that supports it, and a suggested action written for the team that will implement it."
        points={[
          "Findings are linked to DPDP Act 2023 sections by requirement ID.",
          "Evidence is hashed and timestamped so the finding is independently verifiable.",
          "Suggested actions are written for engineering teams, not for audit reports.",
          "The full audit trail is downloadable in multiple formats.",
        ]}
        visual={
          <div className="space-y-2.5 rounded-lg border border-line bg-surface p-5">
            {[
              { dept: "Consent Notice", count: 4 },
              { dept: "Cookie Security", count: 4 },
              { dept: "Data Sharing", count: 3 },
              { dept: "Third Parties", count: 2 },
              { dept: "Privacy Notice", count: 1 },
            ].map((row) => (
              <div key={row.dept}>
                <div className="mb-1 flex justify-between text-xs">
                  <span className="text-ink-secondary">{row.dept}</span>
                  <span className="tabular font-medium text-ink">{row.count}</span>
                </div>
                <div className="h-2 w-full overflow-hidden rounded-full bg-sunken">
                  <div className="h-full rounded-full bg-chart-1" style={{ width: `${row.count * 25}%` }} />
                </div>
              </div>
            ))}
          </div>
        }
      />

      <CtaBand
        title="From a number to a named statutory gap."
        body="Nexus supports privacy operations. It does not replace legal judgement, and it does not certify compliance."
        primary={{ label: "Open the Scan", href: routes.commandCentre }}
        secondary={{ label: "View reports", href: routes.reports }}
      />
    </>
  );
}
