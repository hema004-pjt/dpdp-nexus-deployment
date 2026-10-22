import type { Metadata } from "next";
import Link from "next/link";
import { BookOpen, Code2, FileText, GraduationCap, Layers, ShieldQuestion } from "lucide-react";
import { Reveal } from "@/components/common/Reveal";
import { Notice } from "@/components/ui/Feedback";
import { routes } from "@/config/routes";
import { site } from "@/config/site";
import { FeatureGrid, MarketingHero } from "@/features/marketing/Sections";

export const metadata: Metadata = {
  title: "Resources",
  description: "Reference material, project documentation and orientation for DPDP Nexus.",
};

const FAQ = [
  {
    q: "Does Nexus tell me whether I am compliant?",
    a: "No. Nexus produces automated, evidence-based assessments. Outputs are risk indicators and potential compliance gaps that require human review. Determining compliance is a legal judgement that belongs to your organisation and its advisers.",
  },
  {
    q: "Where does the assessment data in this build come from?",
    a: "Stage 1 ships one fixed demonstration dataset describing a fictional company, Anvaya Retail Private Limited. No website is contacted, and nothing you type into the scanner is transmitted anywhere.",
  },
  {
    q: "Is the DPDP content in the Explorer the text of the Act?",
    a: "No. Explorer entries are plain-language orientation written for this project. They paraphrase themes rather than quote provisions. Read the Act and the official rules for authoritative wording.",
  },
  {
    q: "How are the AI-assisted drafts produced?",
    a: "In Stage 1 the Consent Studio and suggested-fix outputs are composed deterministically from your input and the finding, and are labelled as drafts requiring human review. A model service is introduced in Stage 2.",
  },
  {
    q: "Can the frontend be reused once the backend exists?",
    a: "Yes — that is the design constraint. Components call services; services currently resolve from demo adapters, and each adapter documents the endpoint that will replace it.",
  },
];

export default function ResourcesPage() {
  return (
    <>
      <MarketingHero
        eyebrow="Resources"
        title="Orientation, references and honest limitations."
        body="What this project is, what it deliberately does not claim, and where to read further."
        primary={{ label: "Open the DPDP Explorer", href: routes.publicExplorer }}
      />

      <FeatureGrid
        eyebrow="Start here"
        items={[
          { icon: BookOpen, title: "DPDP Explorer", body: "Concepts, roles, rights, obligations and process — in plain language.", href: routes.publicExplorer },
          { icon: Layers, title: "Platform overview", body: "The pipeline from URL to finding, and the architecture behind it.", href: routes.platform },
          { icon: ShieldQuestion, title: "Interface fairness", body: "The patterns Nexus looks for in consent interfaces and how it measures them.", href: routes.fairness },
          { icon: Code2, title: "Developer tools", body: "DOM privacy scan, form detection, consent controls and third-party request review.", href: routes.developer },
          { icon: FileText, title: "Report definitions", body: "What each report contains, who it is for, and roughly how long it runs.", href: routes.reports },
          { icon: GraduationCap, title: "Research view", body: "A clearly labelled prototype showing privacy-preserving aggregate patterns.", href: routes.regulatory },
        ]}
      />

      <section className="mx-auto max-w-content px-5 pb-24 sm:px-7 lg:px-10">
        <Reveal>
          <h2 className="font-display text-3xl font-semibold tracking-tight text-ink">
            Questions worth answering directly
          </h2>
        </Reveal>
        <dl className="mt-8 space-y-6">
          {FAQ.map((item, index) => (
            <Reveal key={item.q} delay={index * 0.03}>
              <div className="rounded-lg border border-line bg-surface p-6">
                <dt className="text-base font-semibold tracking-tight text-ink">{item.q}</dt>
                <dd className="mt-2 text-sm leading-relaxed text-ink-secondary">{item.a}</dd>
              </div>
            </Reveal>
          ))}
        </dl>

        <Reveal>
          <Notice tone="warning" title="Project status" className="mt-8">
            {site.stage}. {site.legalDisclaimer} All organisation, website, vendor and assessment data
            in this build is fictional. Vendor names ending in &ldquo;demo&rdquo; are invented and do not
            refer to real companies.{" "}
            <Link href={routes.platform} className="underline underline-offset-2">
              Read about the architecture
            </Link>
            .
          </Notice>
        </Reveal>
      </section>
    </>
  );
}
