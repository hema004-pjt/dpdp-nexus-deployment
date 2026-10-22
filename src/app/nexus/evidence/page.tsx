import type { Metadata } from "next";
import { NexusWorkspace } from "@/features/workspace/NexusWorkspace";
export const metadata: Metadata = { title: "Evidence Explorer" };
export default function EvidencePage() {
  return <NexusWorkspace initialView="evidence" />;
}
