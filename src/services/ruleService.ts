import { endpoints } from "@/config/api";
import { apiGet } from "@/services/http";
import { demoFrameworks, demoRequirements, demoRules } from "@/data/rules";
import type { Framework, Requirement, Rule } from "@/types";

/** GET endpoints.rule.frameworks - always live, demo as fallback */
export async function listFrameworks(): Promise<Framework[]> {
  try {
    const data = await apiGet<{ items: Framework[] }>(endpoints.rule.frameworks);
    if (data?.items?.length) return data.items;
  } catch {}
  return demoFrameworks;
}

/** GET endpoints.rule.requirements - always live, demo as fallback */
export async function listRequirements(): Promise<Requirement[]> {
  try {
    const data = await apiGet<{ items: Requirement[] }>(endpoints.rule.requirements);
    if (data?.items?.length) return data.items;
  } catch {}
  return demoRequirements;
}

/** GET endpoints.rule.list - always live, demo as fallback */
export async function listRules(): Promise<Rule[]> {
  try {
    const data = await apiGet<{ items: Rule[] }>(endpoints.rule.list);
    if (data?.items?.length) return data.items;
  } catch {}
  return demoRules;
}

export function rulesForRequirement(requirementId: string): Rule[] {
  return demoRules.filter((rule) => rule.requirementId === requirementId);
}

/** Synchronous accessors for views that render requirements inline. */
export function getRequirementsSync(): Requirement[] {
  return demoRequirements;
}

export function getFrameworksSync(): Framework[] {
  return demoFrameworks;
}
