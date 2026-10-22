import type { Metadata } from "next";
import { ThirdPartyIntelligence } from "@/features/governance/ThirdPartyIntelligence";

export const metadata: Metadata = { title: "Third Parties" };

export default function ThirdPartiesPage() {
  return <ThirdPartyIntelligence />;
}
