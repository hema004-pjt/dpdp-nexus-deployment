import { endpoints } from "@/config/api";
import { demoOrganisation, demoTeam, demoUser, departments } from "@/data/organisation";
import {
  agentConfidence,
  commonGaps,
  complianceHeatmap,
  consentMaturity,
  departmentLoad,
  evidenceTimeline,
  findingsByCategory,
  heatmapColumns,
  heatmapRows,
  postureSegments,
  postureTrend,
  remediationProgress,
  riskDistribution,
  sectorTrends,
} from "@/data/series";
import { apiGet } from "@/services/http";
import type { Organisation } from "@/types";

/** GET endpoints.organisation.current - live backend, demo fallback */
export async function getOrganisation(): Promise<Organisation> {
  try {
    const data = await apiGet<Organisation>(endpoints.organisation.current);
    if (data?.id) return data;
  } catch {}
  return demoOrganisation;
}

export async function getTeam() {
  try {
    const data = await apiGet<{ items: typeof demoTeam }>(endpoints.organisation.members);
    if (data?.items?.length) return data.items;
  } catch {}
  return demoTeam;
}

export function getDepartments() {
  return departments;
}

/** GET endpoints.organisation.posture - live backend for org, demo for chart series */
export async function getPostureDashboard() {
  let organisation = demoOrganisation;
  try {
    const data = await apiGet<Organisation>(endpoints.organisation.current);
    if (data?.id) organisation = data;
  } catch {}

  return {
    organisation,
    segments: postureSegments,
    trend: postureTrend,
    riskDistribution,
    findingsByCategory,
    consentMaturity,
    remediationProgress,
    agentConfidence,
    heatmap: { cells: complianceHeatmap, rows: heatmapRows, columns: heatmapColumns },
    evidenceTimeline,
    departmentLoad,
  };
}

export type PostureDashboard = Awaited<ReturnType<typeof getPostureDashboard>>;

/* ------------------------------------------------------------------ */
/* Synchronous accessors                                               */
/* Components that need immediate render values use these.             */
/* ------------------------------------------------------------------ */

export function getOrganisationSync(): Organisation {
  return demoOrganisation;
}

export function getTeamSync() {
  return demoTeam;
}

export function getCurrentUserSync() {
  return demoUser;
}

export function getFindingsByCategorySeries() {
  return findingsByCategory;
}

export function getResearchSeries() {
  return { sectorTrends, commonGaps };
}
