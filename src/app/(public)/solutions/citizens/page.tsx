import type { Metadata } from "next";
import { Eye, HeartHandshake, MessageSquare, Users } from "lucide-react";
import { routes } from "@/config/routes";
import { CtaBand, FeatureGrid, MarketingHero } from "@/features/marketing/Sections";

export const metadata: Metadata = {
  title: "For Citizens",
  description:
    "A plain-language view of what a website appears to collect, why, who receives it, and what you can ask for.",
};

export default function CitizensPage() {
  return (
    <>
      <MarketingHero
        eyebrow="For Citizens"
        title="What is this website actually doing with my information?"
        body="Citizen Mode answers that in ordinary words. No scores to interpret, no legal vocabulary to decode — just what appears to be collected, why, who else seems to receive it, and what you are able to ask for."
        primary={{ label: "Open Citizen Mode", href: routes.citizen }}
        secondary={{ label: "Learn the basics", href: routes.publicExplorer }}
        aside={
          <div className="rounded-xl border border-line bg-surface p-6">
            <p className="text-eyebrow">In plain language</p>
            <ul className="mt-4 space-y-3 text-sm leading-relaxed text-ink-secondary">
              <li>
                <span className="font-medium text-ink">Your phone number is collected</span> when you
                create an account and at checkout — but the privacy notice never says why.
              </li>
              <li>
                <span className="font-medium text-ink">Three outside companies</span> appear to receive
                something before you have made any choice about cookies.
              </li>
              <li>
                <span className="font-medium text-ink">To withdraw permission</span> you have to send an
                email. Giving it took one click.
              </li>
            </ul>
          </div>
        }
      />

      <FeatureGrid
        eyebrow="What you can see"
        title="The same evidence, without the jargon."
        items={[
          { icon: Eye, title: "What appears to be collected", body: "The information a website asks for, and the information it takes automatically." },
          { icon: Users, title: "Who else seems to receive it", body: "External services observed in the page's own network activity." },
          { icon: HeartHandshake, title: "What you can ask for", body: "Access, correction, erasure, grievance and nomination — and where to send the request." },
          { icon: MessageSquare, title: "What looks concerning", body: "Points worth knowing about, written without alarm and without legal conclusions." },
        ]}
        columns={2}
      />

      <CtaBand
        title="Understanding is the first right."
        body="Citizen Mode describes what an automated assessment observed. It is not legal advice and it does not determine whether any organisation has complied with the law."
        primary={{ label: "Open Citizen Mode", href: routes.citizen }}
      />
    </>
  );
}
