import type { Metadata } from "next";
import { AssessmentDetail } from "@/features/assessment/AssessmentDetail";

export const metadata: Metadata = { title: "Assessment detail" };

export default async function AssessmentDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <AssessmentDetail assessmentId={id} />;
}
