import type { Metadata } from "next";
import { AssessmentList } from "@/features/assessment/AssessmentList";

export const metadata: Metadata = { title: "Assessments" };

export default function AssessmentsPage() {
  return <AssessmentList />;
}
