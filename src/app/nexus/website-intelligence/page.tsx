import type { Metadata } from "next";
import { WebsiteIntelligence } from "@/features/assessment/WebsiteIntelligence";

export const metadata: Metadata = { title: "Website Intelligence" };

export default function WebsiteIntelligencePage() {
  return <WebsiteIntelligence />;
}
