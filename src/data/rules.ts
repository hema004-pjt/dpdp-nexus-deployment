import type { Framework, Requirement, Rule } from "@/types";

/**
 * REFERENCE CONTENT NOTICE
 * -------------------------------------------------------------
 * The entries below are plain-language *summaries of themes* that
 * the Digital Personal Data Protection Act, 2023 addresses. They
 * are written for demonstration of the rule-explorer interface.
 * They are NOT quotations, NOT legal text and NOT legal advice.
 * Always read the Act and official rules for authoritative wording.
 */

export const demoFrameworks: Framework[] = [
  {
    id: "fw_dpdp",
    name: "Digital Personal Data Protection Act, 2023",
    jurisdiction: "India",
    description:
      "India's framework governing the processing of digital personal data, covering notice, consent, the duties of data fiduciaries, the rights of data principals, and grievance redressal.",
    disclaimer:
      "Summaries only — paraphrased themes for demonstration. Not legal text, not legal advice, and not a substitute for reading the Act and the official rules.",
  },
  {
    id: "fw_nexus",
    name: "Nexus Interface Fairness Reference",
    jurisdiction: "Platform reference",
    description:
      "An internal reference set used by Nexus to describe interface-fairness observations. Not derived from any statute.",
    disclaimer: "Platform-defined heuristics. Descriptive, not legally binding.",
  },
];

export const demoRequirements: Requirement[] = [
  { id: "req_notice", frameworkId: "fw_dpdp", reference: "Theme — Notice", title: "Clear notice before or at the time of collection", summary: "The framework addresses giving individuals clear information about what personal data is processed, for what purposes, and how to exercise rights and raise grievances.", category: "transparency" },
  { id: "req_consent", frameworkId: "fw_dpdp", reference: "Theme — Consent", title: "Free, specific, informed and unambiguous consent", summary: "Where processing relies on consent, the framework addresses consent being freely given, specific to stated purposes, informed, unconditional and signalled by clear affirmative action.", category: "consent" },
  { id: "req_consent_withdraw", frameworkId: "fw_dpdp", reference: "Theme — Withdrawal", title: "Withdrawal as easy as giving consent", summary: "The framework addresses the ability to withdraw consent, with the ease of withdrawal comparable to the ease of giving it.", category: "consent" },
  { id: "req_purpose", frameworkId: "fw_dpdp", reference: "Theme — Purpose", title: "Processing limited to the specified purpose", summary: "The framework addresses processing personal data for the purpose for which it was provided, rather than for undisclosed secondary purposes.", category: "transparency" },
  { id: "req_minimisation", frameworkId: "fw_dpdp", reference: "Theme — Minimisation", title: "Collect only what the stated purpose needs", summary: "The framework addresses limiting collection to personal data necessary for the specified purpose.", category: "transparency" },
  { id: "req_rights_access", frameworkId: "fw_dpdp", reference: "Theme — Access", title: "Access to a summary of personal data processed", summary: "The framework addresses an individual's ability to obtain information about the personal data being processed about them and the recipients it has been shared with.", category: "rights" },
  { id: "req_rights_correction", frameworkId: "fw_dpdp", reference: "Theme — Correction & erasure", title: "Correction, completion, updating and erasure", summary: "The framework addresses an individual's ability to request correction of inaccurate data and erasure where continued retention is not required.", category: "rights" },
  { id: "req_retention", frameworkId: "fw_dpdp", reference: "Theme — Retention", title: "Erase when the purpose is no longer served", summary: "The framework addresses ceasing retention once the purpose is served and retention is not required for a legal reason.", category: "retention" },
  { id: "req_security", frameworkId: "fw_dpdp", reference: "Theme — Safeguards", title: "Reasonable security safeguards", summary: "The framework addresses implementing reasonable security safeguards to prevent personal data breaches.", category: "security" },
  { id: "req_children", frameworkId: "fw_dpdp", reference: "Theme — Children", title: "Additional care for children's data", summary: "The framework addresses obligations relating to processing children's data, including restrictions on tracking, behavioural monitoring and targeted advertising directed at children.", category: "children" },
  { id: "req_grievance", frameworkId: "fw_dpdp", reference: "Theme — Grievance redressal", title: "Accessible grievance redressal mechanism", summary: "The framework addresses providing an effective, published mechanism for individuals to raise grievances and receive a response.", category: "grievance" },
  { id: "req_sharing", frameworkId: "fw_dpdp", reference: "Theme — Processors & recipients", title: "Accountability for onward processing", summary: "The framework addresses remaining accountable for personal data handled by processors and being transparent about recipients.", category: "third_parties" },
  { id: "req_breach", frameworkId: "fw_dpdp", reference: "Theme — Breach intimation", title: "Intimation in the event of a personal data breach", summary: "The framework addresses notifying the relevant authority and affected individuals in the event of a personal data breach.", category: "security" },
  { id: "req_fairness", frameworkId: "fw_nexus", reference: "NX-IF-01", title: "Symmetric presentation of privacy choices", summary: "Nexus reference heuristic: equally consequential privacy choices should be presented with comparable prominence, effort and clarity.", category: "interface_fairness" },
];

export const demoRules: Rule[] = [
  {
    id: "rule_notice_present", requirementId: "req_notice", title: "A privacy notice is reachable from the entry page",
    rationale: "If information cannot be found from where collection begins, it cannot inform the decision being made.",
    tests: [
      { id: "t1", description: "Locate a link matching privacy-notice patterns in the footer or header", method: "dom", expectation: "At least one reachable notice URL" },
      { id: "t2", description: "Fetch the notice and confirm substantive content length", method: "text", expectation: "Notice body exceeds minimum content threshold" },
    ],
    result: "pass", confidence: 0.94, evidenceIds: ["evd_006"], evaluatedAt: "2026-07-27T18:26:00+05:30",
  },
  {
    id: "rule_notice_purposes_match", requirementId: "req_notice", title: "Every observed data category has a stated purpose",
    rationale: "Collection without a published purpose leaves the individual unable to understand the processing.",
    tests: [
      { id: "t1", description: "Extract observed field categories from all discovered forms", method: "dom", expectation: "Category set from live DOM" },
      { id: "t2", description: "Match each category against purpose statements in the notice", method: "model", expectation: "Every category maps to at least one stated purpose" },
    ],
    result: "fail", confidence: 0.84, evidenceIds: ["evd_005", "evd_006"], evaluatedAt: "2026-07-27T18:26:20+05:30",
  },
  {
    id: "rule_notice_freshness", requirementId: "req_notice", title: "Notice is current relative to observed processing",
    rationale: "A notice older than the processing it describes is unlikely to be accurate.",
    tests: [{ id: "t1", description: "Parse a last-updated date and compare with first-seen dates of observed vendors", method: "heuristic", expectation: "Notice date is not older than newest observed vendor" }],
    result: "fail", confidence: 0.92, evidenceIds: ["evd_025"], evaluatedAt: "2026-07-27T18:26:40+05:30",
  },
  {
    id: "rule_consent_before_processing", requirementId: "req_consent", title: "Non-essential processing waits for a consent signal",
    rationale: "Activity that begins before a choice is expressed makes the choice ineffective.",
    tests: [
      { id: "t1", description: "Record all outbound hosts during first paint with no interaction", method: "network", expectation: "Only essential hosts contacted" },
      { id: "t2", description: "Classify each host by category", method: "heuristic", expectation: "No analytics/advertising host present" },
    ],
    result: "fail", confidence: 0.93, evidenceIds: ["evd_001", "evd_002", "evd_014"], evaluatedAt: "2026-07-27T18:19:00+05:30",
  },
  {
    id: "rule_consent_granular", requirementId: "req_consent", title: "Purposes can be accepted or declined independently",
    rationale: "Bundled purposes prevent specific consent and weaken the resulting record.",
    tests: [{ id: "t1", description: "Count independently toggleable optional purpose controls", method: "dom", expectation: "More than one independent optional control" }],
    result: "fail", confidence: 0.86, evidenceIds: ["evd_011"], evaluatedAt: "2026-07-27T18:29:00+05:30",
  },
  {
    id: "rule_consent_not_preselected", requirementId: "req_consent", title: "Optional choices are not pre-selected",
    rationale: "A pre-ticked option records agreement the individual never expressed.",
    tests: [{ id: "t1", description: "Inspect the initial checked state of all optional consent inputs", method: "dom", expectation: "All optional inputs unchecked on first render" }],
    result: "fail", confidence: 0.97, evidenceIds: ["evd_013"], evaluatedAt: "2026-07-27T18:22:00+05:30",
  },
  {
    id: "rule_withdraw_parity", requirementId: "req_consent_withdraw", title: "A withdrawal path exists in-product",
    rationale: "If giving consent is one click and withdrawing requires correspondence, the paths are not comparable.",
    tests: [
      { id: "t1", description: "Search for a persistent privacy preferences control", method: "dom", expectation: "Control present on every page" },
      { id: "t2", description: "Check the notice for the described withdrawal method", method: "text", expectation: "Method is self-service" },
    ],
    result: "fail", confidence: 0.79, evidenceIds: ["evd_012"], evaluatedAt: "2026-07-27T18:30:00+05:30",
  },
  {
    id: "rule_rights_access_path", requirementId: "req_rights_access", title: "An access-related request path is discoverable",
    rationale: "Rights that cannot be found cannot be exercised.",
    tests: [{ id: "t1", description: "Search account area and notice for an access request entry point", method: "dom", expectation: "At least one discoverable path" }],
    result: "review", confidence: 0.66, evidenceIds: ["evd_007"], evaluatedAt: "2026-07-27T18:31:00+05:30",
  },
  {
    id: "rule_rights_correction_path", requirementId: "req_rights_correction", title: "A correction request path is discoverable",
    rationale: "Editing one field is not the same as a correction mechanism for all held data.",
    tests: [{ id: "t1", description: "Search for a correction form, route or documented channel", method: "dom", expectation: "Correction path present" }],
    result: "fail", confidence: 0.71, evidenceIds: ["evd_007"], evaluatedAt: "2026-07-27T18:31:20+05:30",
  },
  {
    id: "rule_retention_alignment", requirementId: "req_retention", title: "Observed storage lifetimes match declared retention",
    rationale: "A declared period that observed behaviour contradicts is not a reliable statement.",
    tests: [
      { id: "t1", description: "Read Max-Age / Expires for all persistent cookies", method: "network", expectation: "Lifetimes recorded" },
      { id: "t2", description: "Compare against declared retention periods in the notice", method: "model", expectation: "Observed ≤ declared" },
    ],
    result: "fail", confidence: 0.9, evidenceIds: ["evd_008", "evd_009"], evaluatedAt: "2026-07-27T18:33:00+05:30",
  },
  {
    id: "rule_retention_documented", requirementId: "req_retention", title: "Every data category has a documented retention period",
    rationale: "Undocumented categories accumulate indefinitely by default.",
    tests: [{ id: "t1", description: "Map observed categories to retention statements", method: "model", expectation: "No category without a period" }],
    result: "insufficient_evidence", confidence: 0.61, evidenceIds: ["evd_026"], evaluatedAt: "2026-07-27T18:33:30+05:30",
  },
  {
    id: "rule_cookie_flags", requirementId: "req_security", title: "Session cookies carry protective attributes",
    rationale: "Session identifiers are a route to the account and the data behind it.",
    tests: [{ id: "t1", description: "Verify Secure, HttpOnly and SameSite on all session cookies", method: "network", expectation: "All three present" }],
    result: "fail", confidence: 0.95, evidenceIds: ["evd_010"], evaluatedAt: "2026-07-27T18:35:00+05:30",
  },
  {
    id: "rule_replay_masking", requirementId: "req_security", title: "Session replay masks personal-data inputs",
    rationale: "Unmasked replay transmits typed personal data to a third party.",
    tests: [{ id: "t1", description: "Probe replay tag configuration for masking directives", method: "heuristic", expectation: "Masking enabled or route excluded" }],
    result: "fail", confidence: 0.87, evidenceIds: ["evd_021"], evaluatedAt: "2026-07-27T18:34:00+05:30",
  },
  {
    id: "rule_children_signal", requirementId: "req_children", title: "Signals that the service may reach children are assessed",
    rationale: "Where a service may be reached by children, additional care is expected.",
    tests: [{ id: "t1", description: "Evaluate imagery, copy and category signals for youth orientation", method: "model", expectation: "Signal strength below threshold, or an age mechanism present" }],
    result: "review", confidence: 0.54, evidenceIds: ["evd_020"], evaluatedAt: "2026-07-27T18:36:00+05:30",
  },
  {
    id: "rule_grievance_published", requirementId: "req_grievance", title: "A grievance channel is published and reachable",
    rationale: "An unpublished channel cannot be used.",
    tests: [{ id: "t1", description: "Locate a grievance contact in the notice or footer", method: "text", expectation: "Contact present" }],
    result: "pass", confidence: 0.86, evidenceIds: ["evd_016"], evaluatedAt: "2026-07-27T18:37:00+05:30",
  },
  {
    id: "rule_grievance_timeframe", requirementId: "req_grievance", title: "A response timeframe is stated for grievances",
    rationale: "Without a timeframe an individual cannot tell whether their grievance is progressing.",
    tests: [{ id: "t1", description: "Search for an acknowledgement or resolution window near the contact", method: "text", expectation: "Timeframe stated" }],
    result: "fail", confidence: 0.84, evidenceIds: ["evd_016"], evaluatedAt: "2026-07-27T18:37:20+05:30",
  },
  {
    id: "rule_sharing_disclosed", requirementId: "req_sharing", title: "Observed recipients appear in the published recipients list",
    rationale: "An incomplete recipients list is a transparency gap even when the sharing is necessary.",
    tests: [
      { id: "t1", description: "Collect distinct third-party hosts receiving personal data", method: "network", expectation: "Host list recorded" },
      { id: "t2", description: "Match hosts against recipients named in the notice", method: "model", expectation: "All hosts disclosed" },
    ],
    result: "fail", confidence: 0.81, evidenceIds: ["evd_017", "evd_018", "evd_023"], evaluatedAt: "2026-07-27T18:38:00+05:30",
  },
  {
    id: "rule_minimisation_fields", requirementId: "req_minimisation", title: "No collected field is unnecessary for its stated purpose",
    rationale: "Fields collected without a need increase exposure with no benefit.",
    tests: [{ id: "t1", description: "Compare each required field against the declared purpose of its form", method: "model", expectation: "Every required field is justified" }],
    result: "fail", confidence: 0.8, evidenceIds: ["evd_024"], evaluatedAt: "2026-07-27T18:25:00+05:30",
  },
  {
    id: "rule_fairness_symmetry", requirementId: "req_fairness", title: "Accept and reject controls are presented symmetrically",
    rationale: "Prominence differences steer the decision.",
    tests: [
      { id: "t1", description: "Measure hit area and contrast of accept vs reject", method: "dom", expectation: "Ratio within 0.85–1.15" },
      { id: "t2", description: "Compare reading order position", method: "dom", expectation: "Same hierarchy level" },
    ],
    result: "fail", confidence: 0.88, evidenceIds: ["evd_003", "evd_004"], evaluatedAt: "2026-07-27T18:21:00+05:30",
  },
  {
    id: "rule_fairness_no_repeat", requirementId: "req_fairness", title: "A recorded rejection is not re-prompted within its window",
    rationale: "Repeated prompting after a decision pressures a change of answer.",
    tests: [{ id: "t1", description: "Navigate four routes after rejecting and count re-displays", method: "heuristic", expectation: "Zero re-displays" }],
    result: "fail", confidence: 0.82, evidenceIds: ["evd_022"], evaluatedAt: "2026-07-27T18:23:00+05:30",
  },
  {
    id: "rule_breach_process", requirementId: "req_breach", title: "A breach intimation process is documented",
    rationale: "Process must exist before it is needed.",
    tests: [{ id: "t1", description: "Check for a documented internal breach workflow reference", method: "heuristic", expectation: "Documented process reference found" }],
    result: "not_applicable", confidence: 0.5, evidenceIds: [], evaluatedAt: "2026-07-27T18:39:00+05:30",
  },
];
