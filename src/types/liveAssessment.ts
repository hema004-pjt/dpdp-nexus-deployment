export type LiveRuleResult =
  | "pass"
  | "review"
  | "fail"
  | "insufficient_evidence"
  | "not_applicable";

export interface LiveRule {
  id: string;
  requirementId: string;
  title: string;
  rationale: string;
  tests: { id: string; description: string; method: string; expectation: string }[];
  result: LiveRuleResult;
  confidence: number;
  evidenceIds: string[];
  evaluatedAt: string;
}

export interface LiveRequirement {
  id: string;
  frameworkId?: string;
  reference: string;
  title: string;
  summary: string;
  category: string;
  effectiveStatus?: string;
  score: number;
  result: LiveRuleResult;
  rules: {
    rule: LiveRule;
    requirement: Record<string, unknown>;
    result: LiveRuleResult;
    score: number;
    evidenceCount: number;
    method: string;
    rationale: string;
  }[];
}

export interface LiveFinding {
  id: string;
  title: string;
  severity: "critical" | "high" | "medium" | "low" | "info";
  confidence: number;
  suggestedRemediation: string;
  evidenceIds: string[];
}

export interface LiveEvidence {
  id: string;
  type: string;
  title: string;
  url: string;
  captured_at?: string;
  capturedAt?: string;
  assessment_id?: string;
  assessmentId?: string;
  agent_id?: string;
  agentId?: string;
  finding_ids_json?: string;
  confidence: number;
  hash: string;
  excerpt: string;
}

export interface LiveAssessment {
  assessmentId: string;
  score: number;
  band: "critical" | "high" | "moderate" | "low";
  confidence: number;
  evidenceCoverage: number;
  evaluatedRules: number;
  requirementsEvaluated: number;
  pass: number;
  review: number;
  fail: number;
  insufficient: number;
  notApplicable: number;
  requirements: LiveRequirement[];
  findings: LiveFinding[];
  consent: {
    overall: number;
    dimensions: { id: string; label: string; score: number; observation: string }[];
  };
  fairness: { id: string; name: string; severity: string; detected: boolean; observation: string }[];
  source: string;
  target?: {
    url: string;
    pagesScanned: number;
    crawlErrors: { url: string; error: string }[];
    evidenceIds: string[];
    mode: string;
  } | null;
  generatedAt: string;
}

export interface AssessmentHistoryItem {
  assessmentId: string;
  url: string;
  score: number;
  band: LiveAssessment["band"];
  confidence: number;
  evidenceCoverage: number;
  createdAt: string;
  pagesScanned: number;
  findingsCount?: number;
  evidenceCount?: number;
  source: string;
}

export interface DashboardOverview {
  totalWebsitesAssessed: number;
  totalAssessments: number;
  averageComplianceScore: number;
  criticalFindings: number;
  totalFindings: number;
  openFindings: number;
  activeRemediationTasks: number;
  riskDistribution: {
    low: number;
    moderate: number;
    high: number;
    critical: number;
  };
  recentScans: {
    assessmentId: string;
    url: string;
    score: number;
    band: LiveAssessment["band"];
    createdAt: string;
    pagesScanned: number;
    findingsCount: number;
    evidenceCount: number;
    confidence: number;
  }[];
  complianceTrends: {
    assessmentId: string;
    url: string;
    score: number;
    band: LiveAssessment["band"];
    createdAt: string;
  }[];
  latestAssessment: LiveAssessment | null;
  timestamp: string;
}

export interface AssessmentComparison {
  assessmentA: {
    id: string;
    url: string;
    score: number;
    band: LiveAssessment["band"];
    createdAt: string;
    findingsCount: number;
    evidenceCoverage: number;
  };
  assessmentB: {
    id: string;
    url: string;
    score: number;
    band: LiveAssessment["band"];
    createdAt: string;
    findingsCount: number;
    evidenceCoverage: number;
  };
  scoreDelta: number;
  findingsDelta: number;
  newFindings: LiveFinding[];
  resolvedFindings: LiveFinding[];
  categoryComparison: {
    category: string;
    label: string;
    scoreA: number;
    scoreB: number;
    delta: number;
  }[];
}
