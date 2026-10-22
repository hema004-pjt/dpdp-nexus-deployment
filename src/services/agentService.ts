import { demoAgents } from "@/data/agents";
import { demoResolve } from "@/lib/async";
import type { Agent } from "@/types";

/** STAGE 2 → GET /agents (added to the endpoint map alongside assessments) */
export async function listAgents(): Promise<Agent[]> {
  return demoResolve(demoAgents, 180);
}

export function agentById(id: string): Agent | undefined {
  return demoAgents.find((agent) => agent.id === id);
}

/** Synchronous accessor used by the live-assessment visualisation. */
export function getAgentsSync(): Agent[] {
  return demoAgents;
}
