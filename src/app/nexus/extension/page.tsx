import type { Metadata } from "next";
import { NexusWorkspace } from "@/features/workspace/NexusWorkspace";
export const metadata: Metadata = { title: "Browser Extension" };
export default function ExtensionPage() {
  return <NexusWorkspace initialView="extension" />;
}
