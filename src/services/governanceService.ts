import { endpoints } from "@/config/api";
import {
  demoInventory,
  demoRetention,
  demoThirdParties,
} from "@/data/governance";
import { demoResolve } from "@/lib/async";
import { apiGet } from "@/services/http";
import { route } from "@/services/mode";
import type {
  InventoryRecord,
  RetentionRecord,
  ThirdParty,
} from "@/types";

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
