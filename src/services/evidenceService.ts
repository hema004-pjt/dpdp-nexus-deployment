import { route, isLive } from "@/services/mode";
import { demoEvidence, evidenceById } from "@/data/evidence";
import { demoResolve } from "@/lib/async";
import type { Evidence, EvidenceType, AgentId } from "@/types";
import { review2Service } from "@/services/review2Service";

function fromLiveEvidence(item: import("@/types/liveAssessment").LiveEvidence): Evidence {
  const typeMap: Record<string, EvidenceType> = {
    web_page: "page_snapshot",
    web_notice: "policy_excerpt",
    web_purpose: "policy_excerpt",
    web_minimisation: "policy_excerpt",
    web_consent: "consent_observation",
    web_withdrawal: "consent_observation",
    web_retention: "policy_excerpt",
    web_rights: "policy_excerpt",
    web_children: "policy_excerpt",
    web_grievance: "policy_excerpt",
    web_sharing: "policy_excerpt",
    web_security: "policy_excerpt",
    web_breach: "policy_excerpt",
  };
  let findingIds: string[] = [];
  try {
    const raw = item.finding_ids_json;
    if (raw) findingIds = JSON.parse(raw) as string[];
  } catch {
    findingIds = [];
  }
  return {
    id: item.id,
    type: typeMap[item.type] ?? "agent_output",
    title: item.title,
    url: item.url,
    capturedAt: item.capturedAt ?? item.captured_at ?? "",
    assessmentId: item.assessmentId ?? item.assessment_id ?? "",
    agentId: "crawler" as AgentId,
    findingIds,
    confidence: item.confidence,
    hash: item.hash,
    excerpt: item.excerpt,
  };
}

/** Supported live evidence endpoint returns {items}; demo data is never used as a live fallback. */
export async function listEvidence(): Promise<Evidence[]> {
  return route(
    () => demoResolve(demoEvidence, 220),
    async () => {
      const history = await review2Service.history(100);
      const liveIds = history.items
        .filter((item) => item.source === "live_web_crawl")
        .map((item) => item.assessmentId);
      const batches = await Promise.all(liveIds.map((id) => review2Service.evidence(id)));
      return batches.flatMap((response) => response.items.map(fromLiveEvidence));
    },
    true,
  );
}

/** The backend exposes evidence by assessment, not a separate evidence detail route. */
export async function getEvidence(id: string): Promise<Evidence | undefined> {
  if (!isLive()) return demoResolve(evidenceById.get(id), 140);
  const response = await review2Service.evidence();
  const found = response.items.find((item) => item.id === id);
  return found ? fromLiveEvidence(found) : undefined;
}

export function resolveEvidence(ids: string[]): Evidence[] {
  return ids.map((id) => evidenceById.get(id)).filter((item): item is Evidence => Boolean(item));
}
