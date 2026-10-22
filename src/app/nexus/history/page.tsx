import type { Metadata } from "next";
import { NexusWorkspace } from "@/features/workspace/NexusWorkspace";
export const metadata: Metadata = { title: "Assessment History" };
export default function HistoryPage() {
  return <NexusWorkspace initialView="history" />;
}
