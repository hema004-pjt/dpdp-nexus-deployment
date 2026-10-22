import type { Metadata } from "next";
import { Building2, ShieldCheck, UserCheck, Users } from "lucide-react";
import { routes } from "@/config/routes";
import { CtaBand, FeatureGrid, MarketingHero } from "@/features/marketing/Sections";

export const metadata: Metadata = {
  title: "Solutions",
  description: "DPDP Nexus for privacy intelligence, consent, organisations and citizens.",
};

export default function SolutionsPage() {
  return (
    <>
      <MarketingHero
        eyebrow="Solutions"
        title="Same evidence. Different questions."
        body="A developer, a compliance officer, an auditor and a citizen all need different things from the same assessment. Nexus presents one evidence trail through four lenses."
        primary={{ label: "Run a demo assessment", href: routes.scan }}
      />

      <FeatureGrid
        items={[
          { icon: ShieldCheck, title: "Privacy Intelligence", body: "Automated assessment, evidence capture, agent analysis and requirement-linked findings.", href: routes.solutionPrivacyIntelligence },
          { icon: UserCheck, title: "Consent", body: "Consent posture, interface fairness, a behaviour simulator and an AI-assisted notice studio.", href: routes.solutionConsent },
          { icon: Building2, title: "For Organisations", body: "Posture tracking, remediation ownership, monitoring and reports for privacy and legal teams.", href: routes.solutionOrganisations },
          { icon: Users, title: "For Citizens", body: "A plain-language view of what a website appears to collect, why, and who receives it.", href: routes.solutionCitizens },
        ]}
        columns={2}
      />

      <CtaBand
        title="Start where you are."
        body="Every lens reads from the same assessment, so nothing has to be reconciled between teams."
        primary={{ label: "Open the workspace", href: routes.commandCentre }}
      />
    </>
  );
}
