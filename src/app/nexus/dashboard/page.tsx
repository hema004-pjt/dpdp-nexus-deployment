import type { Metadata } from "next";
import { NexusWorkspace } from "@/features/workspace/NexusWorkspace";
export const metadata: Metadata = { title: "Dashboard" };
export default function DashboardPage() {
  return <NexusWorkspace initialView="dashboard" />;
}
