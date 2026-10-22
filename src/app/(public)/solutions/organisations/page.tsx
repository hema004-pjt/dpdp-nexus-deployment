import type { Metadata } from "next";
import { Activity, Blocks, Building2, FileText, Gauge, Scale } from "lucide-react";
import { routes } from "@/config/routes";
import { CtaBand, FeatureGrid, MarketingHero, SplitFeature } from "@/features/marketing/Sections";

export const metadata: Metadata = {
  title: "For Organisations",
  description:
    "Posture tracking, remediation ownership, monitoring, rights requests, incidents and reporting for privacy and legal teams.",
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
          { icon: Gauge, title: "Command Centre", body: "Posture orbit, trend, risk distribution, consent maturity, remediation progress and a compliance heatmap.", href: routes.commandCentre },
          { icon: Blocks, title: "Remediation Centre", body: "Detected → assigned → in progress → review → verified → closed, with owner, department and evidence.", href: routes.remediation },
          { icon: Activity, title: "Monitoring", body: "A change timeline: notice edits, new trackers, consent interface changes and resolved issues.", href: routes.monitoring },
          { icon: Scale, title: "Rights Requests", body: "Access, correction, erasure, grievance and nomination workflows with a status timeline.", href: routes.rights },
          { icon: Building2, title: "Auditor View", body: "Evidence-first, minimal decoration, maximum traceability: rule, evidence, decision, reviewer, history.", href: routes.auditor },
          { icon: FileText, title: "Reports", body: "Executive, technical, compliance gap, evidence, remediation and consent report definitions.", href: routes.reports },
        ]}
      />

      <SplitFeature
        eyebrow="Ownership"
        title="Findings that nobody owns do not get fixed."
        body="Every remediation task carries a person, a department, a due date and the evidence that will be re-checked at verification. Progress is visible by stage and by department, so the bottleneck is obvious."
        points={[
          "Six-stage workflow with an explicit verification step before closure.",
          "Department load view so recurring pressure points surface.",
          "Suggested action written for the team that will implement it, not for the report.",
          "Verified items retain their evidence so the fix is auditable later.",
        ]}
        visual={
          <div className="space-y-2.5 rounded-lg border border-line bg-surface p-5">
            {[
              { dept: "Digital Engineering", count: 4 },
              { dept: "Legal & Compliance", count: 4 },
              { dept: "Marketing", count: 3 },
              { dept: "Information Security", count: 2 },
              { dept: "Privacy Office", count: 1 },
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
        title="From a number to a named owner."
        body="Nexus supports privacy operations. It does not replace legal judgement, and it does not certify compliance."
        primary={{ label: "Open Remediation", href: routes.remediation }}
        secondary={{ label: "View reports", href: routes.reports }}
      />
    </>
  );
}
