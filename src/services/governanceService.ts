import { endpoints } from "@/config/api";
import {
  demoIncidents,
  demoInventory,
  demoRemediation,
  demoRetention,
  demoRightsRequests,
  demoThirdParties,
} from "@/data/governance";
import { demoResolve } from "@/lib/async";
import { apiGet, apiPatch } from "@/services/http";
import { route } from "@/services/mode";
import type {
  Incident,
  InventoryRecord,
  RemediationStage,
  RemediationTask,
  RetentionRecord,
  RightsRequest,
  ThirdParty,
} from "@/types";

/** STAGE 2 → GET endpoints.remediation.list */
export async function listRemediation(): Promise<RemediationTask[]> {
  return route(
    () => demoResolve(demoRemediation, 220),
    () => apiGet<RemediationTask[]>(endpoints.remediation.list),
    true,
  );
}

/** STAGE 2 → PATCH endpoints.remediation.detail(id) */
export async function moveRemediation(id: string, stage: RemediationStage): Promise<RemediationTask> {
  return route(
    () => {
      const task = demoRemediation.find((item) => item.id === id);
      if (!task) throw new Error(`Unknown remediation task ${id}`);
      return demoResolve({ ...task, stage }, 240);
    },
    () => apiPatch<RemediationTask>(endpoints.remediation.detail(id), { stage }),
    true,
  );
}

/** STAGE 2 → GET endpoints.inventory.list */
export async function listInventory(): Promise<InventoryRecord[]> {
  return route(
    () => demoResolve(demoInventory, 220),
    () => apiGet<InventoryRecord[]>(endpoints.inventory.list),
    true,
  );
}

/** STAGE 2 → GET endpoints.retention.list */
export async function listRetention(): Promise<RetentionRecord[]> {
  return route(
    () => demoResolve(demoRetention, 200),
    () => apiGet<RetentionRecord[]>(endpoints.retention.list),
    true,
  );
}

/** STAGE 2 → GET endpoints.thirdParty.list */
export async function listThirdParties(): Promise<ThirdParty[]> {
  return route(
    () => demoResolve(demoThirdParties, 200),
    () => apiGet<ThirdParty[]>(endpoints.thirdParty.list),
    true,
  );
}

/** STAGE 2 → GET endpoints.rights.list */
export async function listRightsRequests(): Promise<RightsRequest[]> {
  return route(
    () => demoResolve(demoRightsRequests, 200),
    () => apiGet<RightsRequest[]>(endpoints.rights.list),
    true,
  );
}

/** STAGE 2 → GET endpoints.incident.list */
export async function listIncidents(): Promise<Incident[]> {
  return route(
    () => demoResolve(demoIncidents, 200),
    () => apiGet<Incident[]>(endpoints.incident.list),
    true,
  );
}
