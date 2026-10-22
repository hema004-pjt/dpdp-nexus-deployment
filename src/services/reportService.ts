import { endpoints } from "@/config/api";
import { demoReportDefinitions } from "@/data/platform";
import { demoResolve } from "@/lib/async";
import { apiGet, apiPost } from "@/services/http";
import type { ReportDefinition, ReportKind } from "@/types";

export interface ReportJob {
  id: string;
  kind: ReportKind;
  state: "queued" | "building" | "ready";
  requestedAt: string;
  downloadUrl?: string;
  title?: string;
  demo: boolean;
}

/** STAGE 2 → GET endpoints.report.definitions */
export async function listReportDefinitions(): Promise<ReportDefinition[]> {
  try {
    const list = await apiGet<ReportDefinition[]>(endpoints.report.definitions);
    if (list && list.length) return list;
  } catch {}
  return demoResolve(demoReportDefinitions, 160);
}

/**
 * STAGE 2 → POST endpoints.report.generate
 */
export async function requestReport(kind: ReportKind): Promise<ReportJob> {
  try {
    const res = await apiPost<{
      id: string;
      kind: ReportKind;
      title: string;
      status: string;
      downloadUrl: string;
    }>(endpoints.report.generate, { kind });
    if (res?.id) {
      return {
        id: res.id,
        kind,
        title: res.title,
        state: "ready",
        requestedAt: new Date().toISOString(),
        downloadUrl: res.downloadUrl,
        demo: false,
      };
    }
  } catch {}
  return demoResolve(
    {
      id: `job_${kind}_${Date.now()}`,
      kind,
      state: "ready" as const,
      requestedAt: new Date().toISOString(),
      demo: true as const,
    },
    500,
  );
}
