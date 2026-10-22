/**
 * STAGE 2 INTEGRATION SURFACE
 * -------------------------------------------------------------
 * Every demo adapter in `src/services` is paired with the endpoint
 * it will call once the backend exists. Nothing else in the app
 * references URLs, so swapping adapters for HTTP is a local change.
 */
export const API_BASE = (
  process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000/api/v1"
).replace(/\/+$/, "");

export const endpoints = {
  auth: {
    signIn: "/auth/sign-in",
    signUp: "/auth/sign-up",
    session: "/auth/session",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    verify: "/auth/verify",
    oauth: (provider: "google" | "microsoft") => `/auth/oauth/${provider}`,
  },
  organisation: {
    current: "/organisation",
    posture: "/organisation/posture",
    members: "/organisation/members",
    settings: "/organisation/settings",
  },
  assessment: {
    list: "/assessments",
    create: "/assessments",
    detail: (id: string) => `/assessments/${id}`,
    stream: (id: string) => `/assessments/${id}/stream`,
    cancel: (id: string) => `/assessments/${id}/cancel`,
    xray: (id: string) => `/assessments/${id}/x-ray`,
    dataFlow: (id: string) => `/assessments/${id}/data-flow`,
  },
  finding: {
    list: "/findings",
    detail: (id: string) => `/findings/${id}`,
    status: (id: string) => `/findings/${id}/status`,
    suggestFix: (id: string) => `/findings/${id}/suggest-fix`,
  },
  evidence: {
    list: "/evidence",
    detail: (id: string) => `/evidence/${id}`,
    download: (id: string) => `/evidence/${id}/download`,
  },
  rule: {
    frameworks: "/rules/frameworks",
    requirements: "/rules/requirements",
    list: "/rules",
    evaluations: (assessmentId: string) => `/rules/evaluations/${assessmentId}`,
  },
  consent: {
    posture: "/consent/posture",
    simulate: "/consent/simulate",
    fairness: "/consent/fairness",
    drafts: "/consent/drafts",
    generate: "/consent/generate",
  },
  remediation: { list: "/remediation", detail: (id: string) => `/remediation/${id}` },
  inventory: { list: "/inventory" },
  retention: { list: "/retention" },
  thirdParty: { list: "/third-parties" },
  rights: { list: "/rights-requests", detail: (id: string) => `/rights-requests/${id}` },
  incident: { list: "/incidents", detail: (id: string) => `/incidents/${id}` },
  report: { definitions: "/reports/definitions", generate: "/reports/generate" },
  monitoring: { events: "/monitoring/events" },
  notification: { list: "/notifications", read: (id: string) => `/notifications/${id}/read` },
  assistant: { ask: "/assistant/ask" },
  search: { query: "/search" },
  explorer: { topics: "/explorer/topics" },
  developer: { scan: "/developer/dom-scan" },
  regulatory: { aggregate: "/research/aggregate" },
  review2: {
    health: "/health",
    latest: "/review-2/assessments/latest",
    run: "/review-2/assessments/run",
    history: "/assessments/history",
    evidence: "/evidence",
  },
} as const;

/** Flip to `false` in Stage 2 once the adapters call the real API. */
export const USING_DEMO_ADAPTERS = false;
