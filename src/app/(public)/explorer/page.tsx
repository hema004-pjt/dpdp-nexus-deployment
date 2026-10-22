import type { Metadata } from "next";
import { ExplorerBrowser } from "@/features/explorer/ExplorerBrowser";
import { MarketingHero } from "@/features/marketing/Sections";
import { routes } from "@/config/routes";

export const metadata: Metadata = {
  title: "DPDP Explorer",
  description:
    "Plain-language orientation on the concepts, roles, rights and obligations that DPDP Nexus refers to.",
};

export default function PublicExplorerPage() {
  return (
    <>
      <MarketingHero
        eyebrow="DPDP Explorer"
        title="The vocabulary, without the legalese."
        body="Data Principal, Data Fiduciary, consent, notice, retention, grievance, nomination. Short definitions first, then a longer explanation of what each one means in practice for a product team."
        primary={{ label: "Run a demo assessment", href: routes.scan }}
      />
      <section className="mx-auto max-w-content px-5 py-16 sm:px-7 lg:px-10">
        <ExplorerBrowser />
      </section>
    </>
  );
}
