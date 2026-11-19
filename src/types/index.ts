/**
 * DPDP NEXUS — domain types
 * -------------------------------------------------------------
 * These types are the contract between the UI and the service
 * layer. Stage 2 replaces the demo adapters in `src/services`
 * with real HTTP calls; as long as the responses satisfy these
 * shapes, no UI component needs to change.
 */

/* ------------------------------------------------------------------ */
/* Shared primitives                                                   */
/* ------------------------------------------------------------------ */

export type Severity = "critical" | "high" | "medium" | "low" | "info";

export type RiskBand = "critical" | "high" | "moderate" | "low" | "minimal";

export type FindingStatus =
  | "open"
  | "review"
  | "assigned"
  | "in_progress"
  | "verified"
  | "closed"
  | "accepted_risk";

export type RuleResult =
  | "pass"
  | "review"
  | "fail"
  | "not_applicable"
  | "insufficient_evidence";

export type ConfidenceLevel = "high" | "medium" | "low";

export type DataSource = "demo" | "live";

export interface Trace {
  /** Every object surfaced in the UI declares where it came from. */
  source: DataSource;
  generatedAt: string;
}

export interface Paged<T> {
  items: T[];
  total: number;
  page: number;
  pageSize: number;
}

/* ------------------------------------------------------------------ */
/* Identity, organisation, onboarding                                  */
/* ------------------------------------------------------------------ */

export type UserRole =
  | "privacy_professional"
  | "compliance_officer"
  | "developer"
  | "legal_professional"
  | "security_professional"
  | "auditor"
  | "researcher"
  | "citizen"
  | "regulatory_demo";

export type PrimaryObjective =
  | "audit_organisation"
  | "analyse_website"
  | "manage_consent"
  | "understand_dpdp"
  | "developer_testing"
  | "citizen_understanding";

export type OrganisationSize = "1-20" | "21-100" | "101-500" | "501-2000" | "2000+";

export interface User {
  id: string;
  name: string;
  email: string;
  role: UserRole;
  organisationId: string;
  avatarInitials: string;
  createdAt: string;
  photoURL?: string;
}

export interface Organisation {
  id: string;
  name: string;
  legalName: string;
  sector: string;
  size: OrganisationSize;
  primaryDomain: string;
  headquarters: string;
  dataProtectionContact: string;
  grievanceContact: string;
  postureScore: number;
  postureBand: RiskBand;
  postureConfidence: number;
  lastAssessmentAt: string;
  monitoredDomains: string[];
}

export interface OnboardingProfile {
  name: string;
  organisation: string;
  role: UserRole;
  size: OrganisationSize;
  objective: PrimaryObjective;
}

export interface Session {
  user: User;
  organisation: Organisation;
  issuedAt: string;
  demo: true;
}

/* ------------------------------------------------------------------ */
/* Assessments                                                         */
/* ------------------------------------------------------------------ */

export type AssessmentDepth = "quick" | "standard" | "deep";

export type AssessmentState =
  | "queued"
  | "running"
  | "completed"
  | "failed"
  | "cancelled";

export interface AssessmentOptions {
  analyseForms: boolean;
  analyseCookies: boolean;
  inspectConsent: boolean;
  locatePrivacyNotices: boolean;
  observeThirdParties: boolean;
  captureEvidence: boolean;
  includeSubdomains: boolean;
}

export interface Assessment {
  id: string;
  label: string;
  targetUrl: string;
  depth: AssessmentDepth;
  state: AssessmentState;
  startedAt: string;
  completedAt?: string;
  pagesDiscovered: number;
  formsFound: number;
  dataFieldsFound: number;
  thirdPartiesObserved: number;
  findingsCount: number;
  evidenceCount: number;
  score: number;
  band: RiskBand;
  confidence: number;
  options: AssessmentOptions;
  requestedBy: string;
  source: DataSource;
}

export interface AssessmentStage {
  id: string;
  label: string;
  detail: string;
  weight: number;
}

export interface ActivityEvent {
  id: string;
  at: number;
  agentId: AgentId;
  message: string;
  tone: "neutral" | "positive" | "warning" | "critical";
}

/* ------------------------------------------------------------------ */
/* Agents                                                              */
/* ------------------------------------------------------------------ */

export type AgentId =
  | "crawler"
  | "evidence"
  | "notice"
  | "consent"
  | "rights"
  | "retention"
  | "security"
  | "children"
  | "grievance"
  | "third_party"
  | "ux";

export type AgentStatus = "idle" | "queued" | "running" | "complete" | "attention";

export interface Agent {
  id: AgentId;
  name: string;
  mandate: string;
  status: AgentStatus;
  findings: number;
  confidence: number;
  evidenceCount: number;
  lastRunAt: string;
  averageRuntimeSeconds: number;
}

/* ------------------------------------------------------------------ */
/* Findings                                                            */
/* ------------------------------------------------------------------ */

export type FindingCategory =
  | "consent"
  | "transparency"
  | "rights"
  | "retention"
  | "security"
  | "children"
  | "grievance"
  | "third_parties"
  | "interface_fairness";

export interface Finding {
  id: string;
  title: string;
  category: FindingCategory;
  severity: Severity;
  status: FindingStatus;
  agentId: AgentId;
  confidence: number;
  requiresHumanReview: boolean;
  whatWasFound: string;
  whereFound: string[];
  whyItMatters: string;
  relatedRequirementIds: string[];
  evidenceIds: string[];
  suggestedRemediation: string;
  detectedAt: string;
  assessmentId: string;
  owner?: string;
}

/* ------------------------------------------------------------------ */
/* Rules & requirements                                                */
/* ------------------------------------------------------------------ */

export interface Framework {
  id: string;
  name: string;
  jurisdiction: string;
  description: string;
  disclaimer: string;
}

export interface Requirement {
  id: string;
  frameworkId: string;
  reference: string;
  title: string;
  summary: string;
  category: FindingCategory;
}

export interface RuleTest {
  id: string;
  description: string;
  method: "dom" | "text" | "network" | "heuristic" | "model";
  expectation: string;
}

export interface Rule {
  id: string;
  requirementId: string;
  title: string;
  rationale: string;
  tests: RuleTest[];
  result: RuleResult;
  confidence: number;
  evidenceIds: string[];
  evaluatedAt: string;
}

/* ------------------------------------------------------------------ */
/* Evidence                                                            */
/* ------------------------------------------------------------------ */

export type EvidenceType =
  | "screenshot"
  | "page_snapshot"
  | "policy_excerpt"
  | "form"
  | "consent_observation"
  | "network_observation"
  | "agent_output"
  | "rule_evaluation";

export interface Evidence {
  id: string;
  type: EvidenceType;
  title: string;
  url: string;
  capturedAt: string;
  assessmentId: string;
  agentId: AgentId;
  findingIds: string[];
  confidence: number;
  hash: string;
  excerpt: string;
  reviewedBy?: string;
}

/* ------------------------------------------------------------------ */
/* Privacy X-Ray                                                       */
/* ------------------------------------------------------------------ */

export type DataFieldKind =
  | "name"
  | "email"
  | "phone"
  | "location"
  | "dob"
  | "device"
  | "ip"
  | "cookie";

export interface DiscoveredDataField {
  id: string;
  kind: DataFieldKind;
  label: string;
  discoveredOn: string;
  selector: string;
  declaredPurpose: string | null;
  observedContext: string;
  consentEvidence: string | null;
  thirdPartyRelationship: string | null;
  severity: Severity;
  confidence: number;
  evidenceIds: string[];
  region: { x: number; y: number; w: number; h: number };
}

/* ------------------------------------------------------------------ */
/* Data flow                                                           */
/* ------------------------------------------------------------------ */

export type FlowNodeKind =
  | "principal"
  | "data"
  | "purpose"
  | "internal_system"
  | "third_party";

export interface FlowNode {
  id: string;
  kind: FlowNodeKind;
  label: string;
  detail: string;
  x: number;
  y: number;
  severity: Severity;
}

export interface FlowEdge {
  id: string;
  from: string;
  to: string;
  dataCategory: string;
  purpose: string;
  evidenceIds: string[];
  severity: Severity;
  confidence: number;
}

/* ------------------------------------------------------------------ */
/* Consent                                                             */
/* ------------------------------------------------------------------ */

export interface ConsentDimension {
  id: string;
  label: string;
  score: number;
  observation: string;
  evidenceIds: string[];
}

export interface ConsentPosture {
  overall: number;
  band: RiskBand;
  dimensions: ConsentDimension[];
  bannerObserved: boolean;
  withdrawalPathObserved: boolean;
  granularityLevels: number;
}

export type ConsentMode =
  | "before_interaction"
  | "reject_optional"
  | "accept_selected"
  | "accept_all";

export type CookieCategory = "essential" | "analytics" | "marketing" | "unknown";

export interface SimulatedRequest {
  id: string;
  host: string;
  category: CookieCategory;
  purpose: string;
  firedIn: ConsentMode[];
}

export interface ConsentNoticeDraft {
  plainLanguage: string;
  shortNotice: string;
  detailedNotice: string;
  mobileNotice: string;
  bannerCopy: string;
}

export interface ConsentStudioInput {
  dataCollected: string;
  purpose: string;
  processingContext: string;
  userCategory: string;
  retention: string;
  withdrawal: string;
  contact: string;
}

export interface NoticeVersion {
  id: string;
  label: string;
  createdAt: string;
  status: "draft" | "in_review" | "approved";
  draft: ConsentNoticeDraft;
}

/* ------------------------------------------------------------------ */
/* Interface fairness (dark patterns)                                  */
/* ------------------------------------------------------------------ */

export interface FairnessPattern {
  id: string;
  name: string;
  detected: boolean;
  severity: Severity;
  observation: string;
  evidenceIds: string[];
  before: string;
  after: string;
}

/* ------------------------------------------------------------------ */
/* Remediation                                                         */
/* ------------------------------------------------------------------ */

export type RemediationStage =
  | "detected"
  | "assigned"
  | "in_progress"
  | "review"
  | "verified"
  | "closed";

export interface RemediationTask {
  id: string;
  findingId: string;
  issue: string;
  severity: Severity;
  stage: RemediationStage;
  owner: string;
  department: string;
  dueDate: string;
  evidenceIds: string[];
  suggestedAction: string;
  progress: number;
}

/* ------------------------------------------------------------------ */
/* Inventory, retention, third parties                                 */
/* ------------------------------------------------------------------ */

export interface InventoryRecord {
  id: string;
  category: string;
  source: string;
  purpose: string;
  system: string;
  retention: string;
  owner: string;
  thirdParty: string | null;
  severity: Severity;
  status: "documented" | "requires_review" | "undocumented";
}

export type LifecycleStage = "collect" | "use" | "store" | "archive" | "delete";

export interface RetentionRecord {
  id: string;
  dataCategory: string;
  declaredPolicy: string;
  observedPractice: string;
  stageDurations: Record<LifecycleStage, string>;
  gap: string | null;
  severity: Severity;
}

export type ThirdPartyCategory =
  | "analytics"
  | "advertising"
  | "payment"
  | "authentication"
  | "support"
  | "cdn"
  | "social"
  | "cloud";

export interface ThirdParty {
  id: string;
  name: string;
  host: string;
  category: ThirdPartyCategory;
  dataObserved: string[];
  pagesSeenOn: number;
  consentGated: boolean;
  severity: Severity;
  confidence: number;
  evidenceIds: string[];
}

/* ------------------------------------------------------------------ */
/* Rights & incidents                                                  */
/* ------------------------------------------------------------------ */

export type RightsRequestKind =
  | "access"
  | "correction"
  | "erasure"
  | "grievance"
  | "nomination";

export type RightsRequestStage =
  | "received"
  | "identity_check"
  | "processing"
  | "responded"
  | "closed";

export interface RightsRequest {
  id: string;
  kind: RightsRequestKind;
  principalReference: string;
  receivedAt: string;
  dueAt: string;
  stage: RightsRequestStage;
  owner: string;
  note: string;
  history: { at: string; label: string }[];
}

export interface Incident {
  id: string;
  title: string;
  detectedAt: string;
  systems: string[];
  dataCategories: string[];
  potentiallyAffected: number;
  severity: Severity;
  status: "triage" | "contained" | "under_review" | "closed";
  actions: { at: string; label: string; owner: string }[];
  evidenceIds: string[];
  notifications: { audience: string; state: "pending" | "sent" | "not_required" }[];
}

/* ------------------------------------------------------------------ */
/* Reports, monitoring, notifications                                  */
/* ------------------------------------------------------------------ */

export type ReportKind =
  | "executive"
  | "technical"
  | "compliance_gap"
  | "evidence"
  | "remediation"
  | "consent"
  | "regulatory";

export interface ReportDefinition {
  id: ReportKind;
  name: string;
  audience: string;
  description: string;
  sections: string[];
  estimatedPages: number;
}

export type MonitoringEventKind =
  | "notice_changed"
  | "tracker_observed"
  | "consent_changed"
  | "assessment_changed"
  | "issue_resolved";

export interface MonitoringEvent {
  id: string;
  kind: MonitoringEventKind;
  at: string;
  title: string;
  detail: string;
  severity: Severity;
  evidenceIds: string[];
}

export type NotificationKind =
  | "assessment_complete"
  | "finding_detected"
  | "policy_changed"
  | "task_overdue"
  | "issue_resolved"
  | "new_evidence";

export interface AppNotification {
  id: string;
  kind: NotificationKind;
  title: string;
  detail: string;
  at: string;
  read: boolean;
  href: string;
}

/* ------------------------------------------------------------------ */
/* Explorer & assistant                                                */
/* ------------------------------------------------------------------ */

export interface ExplorerTopic {
  id: string;
  term: string;
  shortDefinition: string;
  explanation: string;
  relatedTermIds: string[];
  category: "concept" | "role" | "right" | "obligation" | "process";
}

export interface AssistantMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  citations?: { label: string; href: string }[];
  at: string;
}

export interface SearchResult {
  id: string;
  label: string;
  detail: string;
  href: string;
  group: string;
}

/* ------------------------------------------------------------------ */
/* Charts                                                              */
/* ------------------------------------------------------------------ */

export interface SeriesPoint {
  label: string;
  value: number;
}

export interface MultiSeries {
  name: string;
  colorToken: string;
  points: SeriesPoint[];
}

export interface HeatCell {
  row: string;
  column: string;
  value: number;
}
