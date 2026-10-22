import { endpoints } from "@/config/api";
import { route } from "@/services/mode";
import { apiGet } from "@/services/http";
import {
  assessmentStages,
  demoActivityScript,
  demoAssessments,
  PRIMARY_ASSESSMENT_ID,
  primaryAssessment,
} from "@/data/assessments";
import { demoFlowEdges, demoFlowNodes } from "@/data/dataflow";
import { demoDataFields } from "@/data/xray";
import { demoResolve } from "@/lib/async";
import { review2Service } from "@/services/review2Service";
import type { AssessmentHistoryItem, LiveAssessment } from "@/types/liveAssessment";
import type {
  ActivityEvent,
  Assessment,
  AssessmentDepth,
  AssessmentOptions,
  AssessmentStage,
  DiscoveredDataField,
  FlowEdge,
  FlowNode,
} from "@/types";


let cachedAssessmentId = PRIMARY_ASSESSMENT_ID;

export function setActiveAssessmentId(id: string) {
  cachedAssessmentId = id;
  if (typeof window !== "undefined") {
    try {
      window.sessionStorage.setItem("dpdp-nexus-active-id", id);
    } catch {}
  }
}

function currentAssessmentId(): string {
  if (typeof window !== "undefined") {
    try {
      const stored = window.sessionStorage.getItem("dpdp-nexus-active-id");
      if (stored) return stored;
    } catch {}
  }
  return cachedAssessmentId;
}

export const defaultAssessmentOptions: AssessmentOptions = {
  analyseForms: true,
  analyseCookies: true,
  inspectConsent: true,
  locatePrivacyNotices: true,
  observeThirdParties: true,
  captureEvidence: true,
  includeSubdomains: false,
};

/** STAGE 2 → GET endpoints.assessment.list */
function liveHistoryToAssessment(item: AssessmentHistoryItem): Assessment {
  return {
    id: item.assessmentId,
    label: item.url,
    targetUrl: item.url,
    depth: "standard",
    state: "completed",
    startedAt: item.createdAt,
    completedAt: item.createdAt,
    pagesDiscovered: item.pagesScanned,
    formsFound: 0,
    dataFieldsFound: 0,
    thirdPartiesObserved: 0,
    findingsCount: item.findingsCount ?? 0,
    evidenceCount: item.evidenceCount ?? 0,
    score: item.score,
    band: item.band,
    confidence: item.confidence,
    options: defaultAssessmentOptions,
    requestedBy: "Live website crawler",
    source: item.source === "live_web_crawl" ? "live" : "demo",
  };
}

/** Live history is backed by SQLite; the UI's non-supported workspace endpoints remain demo-only. */
export async function listAssessments(): Promise<Assessment[]> {
  return route(
    () => demoResolve(demoAssessments, 200),
    async () => {
      const history = await review2Service.history(100);
      return history.items.map(liveHistoryToAssessment);
    },
    true,
  );
}

/** STAGE 2 → GET endpoints.assessment.detail(id) */
export async function getAssessment(id: string): Promise<Assessment | undefined> {
  return route(
    () => demoResolve(demoAssessments.find((item) => item.id === id), 180),
    async () => {
      const live: LiveAssessment = await review2Service.detail(id);
      const target = live.target;
      return {
        id: live.assessmentId,
        label: target?.url ?? "Live website assessment",
        targetUrl: target?.url ?? "",
        depth: "standard",
        state: "completed",
        startedAt: live.generatedAt,
        completedAt: live.generatedAt,
        pagesDiscovered: target?.pagesScanned ?? 0,
        formsFound: 0,
        dataFieldsFound: 0,
        thirdPartiesObserved: 0,
        findingsCount: live.findings.length,
        evidenceCount: target?.evidenceIds.length ?? 0,
        score: live.score,
        band: live.band,
        confidence: live.confidence,
        options: defaultAssessmentOptions,
        requestedBy: "Live website crawler",
        source: live.source === "live_web_crawl" ? "live" : "demo",
      };
    },
    true,
  );
}

export async function getPrimaryAssessment(): Promise<Assessment> {
  return demoResolve(primaryAssessment, 140);
}

export function getStages(): AssessmentStage[] {
  return assessmentStages;
}

/**
 * Legacy assessment entry point. Live Review 2 assessments are executed by
 * review2Service.run so the submitted URL reaches the real local crawler.
 */
export async function startAssessment(input: {
  url: string;
  depth: AssessmentDepth;
  options: AssessmentOptions;
}): Promise<{ assessmentId: string; script: ActivityEvent[]; demo: boolean }> {
  return route<{ assessmentId: string; script: ActivityEvent[]; demo: boolean }>(
    () =>
      demoResolve(
        { assessmentId: PRIMARY_ASSESSMENT_ID, script: demoActivityScript, demo: true as const },
        320,
      ),
    async () => {
      const created = await review2Service.runLive(input.url);
      if (created?.assessmentId) {
        setActiveAssessmentId(created.assessmentId);
      }
      return { assessmentId: created.assessmentId, script: [], demo: false as const };
    },
    true,
  );
}

export function getActivityScript(): ActivityEvent[] {
  return demoActivityScript;
}

/** STAGE 2 → GET endpoints.assessment.xray(id) */
export async function getXRayFields(): Promise<DiscoveredDataField[]> {
  return route(
    () => demoResolve(demoDataFields, 200),
    async () => {
      try {
        return await apiGet<DiscoveredDataField[]>(endpoints.assessment.xray(currentAssessmentId()));
      } catch {
        return demoDataFields;
      }
    },
    true,
  );
}

/** STAGE 2 → GET endpoints.assessment.dataFlow(id) */
export async function getDataFlow(): Promise<{ nodes: FlowNode[]; edges: FlowEdge[] }> {
  return route(
    () => demoResolve({ nodes: demoFlowNodes, edges: demoFlowEdges }, 220),
    async () => {
      try {
        return await apiGet<{ nodes: FlowNode[]; edges: FlowEdge[] }>(
          endpoints.assessment.dataFlow(currentAssessmentId()),
        );
      } catch {
        return { nodes: demoFlowNodes, edges: demoFlowEdges };
      }
    },
    true,
  );
}

/** Validate a URL for the scan form without pretending to fetch it. */
export function normaliseUrl(input: string): { ok: boolean; value: string; message?: string } {
  const trimmed = input.trim();
  if (!trimmed) return { ok: false, value: "", message: "Enter a website address to continue." };
  const withScheme = /^https?:\/\//i.test(trimmed) ? trimmed : `https://${trimmed}`;
  try {
    const url = new URL(withScheme);
    if (!url.hostname.includes(".")) {
      return { ok: false, value: withScheme, message: "That does not look like a valid domain." };
    }
    return { ok: true, value: url.toString().replace(/\/$/, "") };
  } catch {
    return { ok: false, value: withScheme, message: "That does not look like a valid website address." };
  }
}

/** Synchronous accessor for the assessment every Stage 1 screen describes. */
export function getPrimaryAssessmentSync(): Assessment {
  return primaryAssessment;
}
