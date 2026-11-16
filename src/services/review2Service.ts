import { apiGet, apiPost } from "@/services/http";
import type { Review2Assessment } from "@/lib/review2";
import type {
  AssessmentComparison,
  AssessmentHistoryItem,
  DashboardOverview,
  LiveAssessment,
  LiveEvidence,
} from "@/types/liveAssessment";
import { setMode } from "@/services/mode";

export interface Review2Health {
  ok: boolean;
  database: string;
  mode: string;
}

function newAssessmentId(prefix = "assessment") {
  return `${prefix}_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`;
}

export const review2Service = {
  health: () => apiGet<Review2Health>("/health"),

  // Legacy Review 2 adapter kept for existing Stage-1/2 screens.
  latest: () => apiGet<Review2Assessment>("/review-2/assessments/latest"),
  run: async (url: string) => {
    const result = await apiPost<Review2Assessment>("/review-2/assessments/run", {
      assessment_id: newAssessmentId(),
      url: url.trim(),
    });
    setMode("live");
    return result;
  },

  // Phase 3 contract.
  latestLive: () => apiGet<LiveAssessment>("/review-2/assessments/latest"),
  runLive: async (url: string) => {
    const result = await apiPost<LiveAssessment>("/review-2/assessments/run", {
      assessment_id: newAssessmentId(),
      url: url.trim(),
    });
    setMode("live");
    return result;
  },
  history: (limit = 20) =>
    apiGet<{ items: AssessmentHistoryItem[] }>(`/assessments/history?limit=${limit}`),
  detail: (id: string) => apiGet<LiveAssessment>(`/assessments/${encodeURIComponent(id)}`),
  evidence: (assessmentId?: string) =>
    apiGet<{ items: LiveEvidence[] }>(
      assessmentId ? `/evidence?assessment_id=${encodeURIComponent(assessmentId)}` : "/evidence",
    ),
  overview: () => apiGet<DashboardOverview>("/dashboard/overview"),
  compare: (a: string, b: string) =>
    apiGet<AssessmentComparison>(
      `/assessments/compare?a=${encodeURIComponent(a)}&b=${encodeURIComponent(b)}`,
    ),
};
