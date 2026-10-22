import type { Metadata } from "next";
import { RegulatoryResearchView } from "@/features/views/RegulatoryResearchView";

export const metadata: Metadata = { title: "Regulatory Research" };

export default function RegulatoryPage() {
  return <RegulatoryResearchView />;
}
