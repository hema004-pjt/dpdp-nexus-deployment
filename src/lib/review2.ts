import { demoConsentPosture, demoFairnessPatterns } from "@/data/consent";
import { demoEvidence } from "@/data/evidence";
import { demoFindings } from "@/data/findings";
import { demoRequirements, demoRules } from "@/data/rules";
import type { Requirement, Rule, RuleResult } from "@/types";
import { bandFromScore } from "@/lib/risk";

export interface RuleEvaluationTrace {
  rule: Rule;
  requirement: Requirement;
  result: RuleResult;
  score: number;
  evidenceCount: number;
  method: string;
  rationale: string;
}

export interface RequirementAssessment {
  requirement: Requirement;
  score: number;
  result: RuleResult;
  rules: RuleEvaluationTrace[];
}

export interface Review2Assessment {
  assessmentId?: string;
  source?: string;
  target?: { url: string; pagesScanned: number; mode: string; evidenceIds: string[]; crawlErrors: { url: string; error: string }[] };
  generatedAt?: string;
  score: number;
  band: ReturnType<typeof bandFromScore>;
  confidence: number;
  evidenceCoverage: number;
  evaluatedRules: number;
  requirementsEvaluated: number;
  pass: number;
  review: number;
  fail: number;
  insufficient: number;
  notApplicable: number;
  requirements: RequirementAssessment[];
  findings: typeof demoFindings;
  consent: typeof demoConsentPosture;
  fairness: typeof demoFairnessPatterns;
}

const RESULT_SCORE: Record<RuleResult, number> = {
  pass: 100,
  review: 55,
  fail: 15,
  insufficient_evidence: 35,
  not_applicable: 100,
};

function resultFromScore(score: number): RuleResult {
  if (score >= 90) return "pass";
  if (score >= 70) return "review";
  if (score >= 25) return "insufficient_evidence";
  return "fail";
}

function evaluateRule(rule: Rule): RuleEvaluationTrace {
  const requirement = demoRequirements.find((item) => item.id === rule.requirementId);
  if (!requirement) throw new Error(`Unknown requirement ${rule.requirementId}`);

  const evidence = demoEvidence.filter((item) => rule.evidenceIds.includes(item.id));
  const evidenceText = evidence.map((item) => item.excerpt.toLowerCase()).join(" ");

  // Review 2 deliberately uses deterministic, evidence-bounded evaluation.
  // The existing Stage-1 observations are the captured input; the engine never
  // invents evidence or silently turns missing evidence into a failure.
  let result = rule.result;

  if (evidence.length === 0) result = "insufficient_evidence";
  else if (rule.id === "rule_notice_present") result = evidenceText.includes("privacy") ? "pass" : "fail";
  else if (rule.id === "rule_notice_purposes_match") result = evidenceText.includes("phone number is not referenced") ? "fail" : "review";
  else if (rule.id === "rule_notice_freshness") result = evidenceText.includes("introduced after that date") ? "fail" : "pass";
  else if (rule.id === "rule_consent_before_processing") result = evidenceText.includes("before any consent") || evidenceText.includes("loaded in document head") ? "fail" : "pass";
  else if (rule.id === "rule_consent_granular") result = evidenceText.includes("single toggle") ? "fail" : "pass";
  else if (rule.id === "rule_consent_not_preselected") result = evidenceText.includes("checked=true") ? "fail" : "pass";
  else if (rule.id === "rule_withdraw_parity") result = evidenceText.includes("email") ? "fail" : "pass";
  else if (rule.id === "rule_rights_access_path") result = evidenceText.includes("no correction, access or erasure") ? "review" : "pass";
  else if (rule.id === "rule_rights_correction_path") result = evidenceText.includes("no correction") ? "fail" : "pass";
  else if (rule.id === "rule_retention_alignment") result = evidenceText.includes("24 months") && evidenceText.includes("six months") ? "fail" : "pass";
  else if (rule.id === "rule_retention_documented") result = evidenceText.includes("no retention statement") ? "insufficient_evidence" : "pass";
  else if (rule.id === "rule_cookie_flags") result = evidenceText.includes("secure absent") ? "fail" : "pass";
  else if (rule.id === "rule_replay_masking") result = evidenceText.includes("maskallinputs=false") ? "fail" : "pass";
  else if (rule.id === "rule_children_signal") result = evidenceText.includes("no age declaration") ? "review" : "pass";
  else if (rule.id === "rule_grievance_published") result = evidenceText.includes("grievance@") ? "pass" : "fail";
  else if (rule.id === "rule_grievance_timeframe") result = evidenceText.includes("no acknowledgement") ? "fail" : "pass";
  else if (rule.id === "rule_sharing_disclosed") result = evidenceText.includes("not present in notice") ? "fail" : "pass";
  else if (rule.id === "rule_minimisation_fields") result = evidenceText.includes("dob") && evidenceText.includes("no purpose") ? "fail" : "pass";
  else if (rule.id === "rule_fairness_symmetry") result = evidenceText.includes("ratio=0.40") ? "fail" : "pass";
  else if (rule.id === "rule_fairness_no_repeat") result = evidenceText.includes("4 of 4") ? "fail" : "pass";
  else if (rule.id === "rule_breach_process") result = "not_applicable";

  const score = RESULT_SCORE[result];
  const confidence = evidence.length
    ? Math.min(0.99, evidence.reduce((sum, item) => sum + item.confidence, 0) / evidence.length)
    : 0;

  return {
    rule: { ...rule, result, confidence },
    requirement,
    result,
    score,
    evidenceCount: evidence.length,
    method: rule.tests.map((test) => test.method).join(" + "),
    rationale: rule.rationale,
  };
}

export function runReview2Assessment(): Review2Assessment {
  const traces = demoRules.map(evaluateRule);
  const requirements = demoRequirements.map((requirement) => {
    const rules = traces.filter((trace) => trace.requirement.id === requirement.id);
    const applicable = rules.filter((trace) => trace.result !== "not_applicable");
    const score = applicable.length
      ? Math.round(applicable.reduce((sum, trace) => sum + trace.score, 0) / applicable.length)
      : 100;
    const result = resultFromScore(score);
    return { requirement, score, result, rules };
  });

  const applicable = traces.filter((trace) => trace.result !== "not_applicable");
  const score = Math.round(applicable.reduce((sum, trace) => sum + trace.score, 0) / Math.max(1, applicable.length));
  const evidenceLinked = applicable.filter((trace) => trace.evidenceCount > 0).length;
  const confidence = applicable.length
    ? Number((applicable.reduce((sum, trace) => sum + trace.rule.confidence, 0) / applicable.length).toFixed(2))
    : 0;

  return {
    score,
    band: bandFromScore(score),
    confidence,
    evidenceCoverage: Math.round((evidenceLinked / Math.max(1, applicable.length)) * 100),
    evaluatedRules: traces.length,
    requirementsEvaluated: requirements.filter((item) => item.rules.length > 0).length,
    pass: traces.filter((item) => item.result === "pass").length,
    review: traces.filter((item) => item.result === "review").length,
    fail: traces.filter((item) => item.result === "fail").length,
    insufficient: traces.filter((item) => item.result === "insufficient_evidence").length,
    notApplicable: traces.filter((item) => item.result === "not_applicable").length,
    requirements,
    findings: demoFindings,
    consent: demoConsentPosture,
    fairness: demoFairnessPatterns,
  };
}
