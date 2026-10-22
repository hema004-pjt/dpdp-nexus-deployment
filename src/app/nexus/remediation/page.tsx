import type { Metadata } from "next";
import { RemediationCentre } from "@/features/governance/RemediationCentre";

export const metadata: Metadata = { title: "Remediation" };

export default function RemediationPage() {
  return <RemediationCentre />;
}
