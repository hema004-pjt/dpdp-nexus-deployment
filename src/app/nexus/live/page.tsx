import type { Metadata } from "next";
import { LiveAssessment } from "@/features/assessment/LiveAssessment";

export const metadata: Metadata = { title: "Live Assessment" };

export default function LiveAssessmentPage() {
  return <LiveAssessment />;
}
