import type { Metadata } from "next";
import { AgentCommandCentre } from "@/features/agents/AgentCommandCentre";

export const metadata: Metadata = { title: "AI Agents" };

export default function AgentsPage() {
  return <AgentCommandCentre />;
}
