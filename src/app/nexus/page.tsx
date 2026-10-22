import type { Metadata } from "next";
import { NexusWorkspace } from "@/features/workspace/NexusWorkspace";
export const metadata: Metadata = { title: "Scan" };
export default function ScanWorkspacePage() {
  return <NexusWorkspace initialView="scan" />;
}
