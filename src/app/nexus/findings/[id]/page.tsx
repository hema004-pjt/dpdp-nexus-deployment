import type { Metadata } from "next";
import { FindingDetail } from "@/features/findings/FindingDetail";

export const metadata: Metadata = { title: "Finding detail" };

export default async function FindingDetailPage({
  params,
}: {
  params: Promise<{ id: string }>;
}) {
  const { id } = await params;
  return <FindingDetail findingId={id} />;
}
