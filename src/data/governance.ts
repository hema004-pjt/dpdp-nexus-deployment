import type {
  Incident,
  InventoryRecord,
  RemediationTask,
  RetentionRecord,
  RightsRequest,
  ThirdParty,
} from "@/types";

export const demoRemediation: RemediationTask[] = [
  { id: "rem_01", findingId: "fnd_001", issue: "Gate non-essential tags behind consent state", severity: "critical", stage: "in_progress", owner: "Rohit Bansal", department: "Marketing", dueDate: "2026-08-08", evidenceIds: ["evd_001", "evd_002"], suggestedAction: "Move all analytics and advertising tags into a consent-gated container and re-test on every route change.", progress: 55 },
  { id: "rem_02", findingId: "fnd_006", issue: "Add Secure and SameSite to care subdomain session cookie", severity: "critical", stage: "in_progress", owner: "Faraz Qureshi", department: "Information Security", dueDate: "2026-08-04", evidenceIds: ["evd_010"], suggestedAction: "Set Secure, HttpOnly and SameSite=Lax on care_sid; enable HSTS estate-wide.", progress: 78 },
  { id: "rem_03", findingId: "fnd_015", issue: "Enable input masking on session replay", severity: "critical", stage: "assigned", owner: "Faraz Qureshi", department: "Information Security", dueDate: "2026-08-11", evidenceIds: ["evd_021"], suggestedAction: "Set maskAllInputs, add /checkout to the replay blocklist and confirm vendor deletion behaviour.", progress: 15 },
  { id: "rem_04", findingId: "fnd_002", issue: "Make reject visually equivalent to accept", severity: "high", stage: "assigned", owner: "Sneha Kulkarni", department: "Digital Engineering", dueDate: "2026-08-14", evidenceIds: ["evd_003", "evd_004"], suggestedAction: "Render Accept All and Reject All as the same component with the same size and contrast tier.", progress: 25 },
  { id: "rem_05", findingId: "fnd_005", issue: "Align analytics cookie lifetime with declared retention", severity: "high", stage: "review", owner: "Rohit Bansal", department: "Marketing", dueDate: "2026-08-06", evidenceIds: ["evd_008", "evd_009"], suggestedAction: "Reduce Max-Age to 6 months or update and justify the published statement.", progress: 85 },
  { id: "rem_06", findingId: "fnd_003", issue: "Publish a purpose for phone number collection", severity: "high", stage: "detected", owner: "Divya Prasad", department: "Legal & Compliance", dueDate: "2026-08-18", evidenceIds: ["evd_005", "evd_006"], suggestedAction: "Add a specific purpose statement, or remove the field where delivery does not require it.", progress: 0 },
  { id: "rem_07", findingId: "fnd_004", issue: "Build a correction request route", severity: "high", stage: "assigned", owner: "Ajay Menon", department: "Legal & Compliance", dueDate: "2026-08-22", evidenceIds: ["evd_007"], suggestedAction: "Add a correction form to the account area with acknowledgement and a stated response window.", progress: 20 },
  { id: "rem_08", findingId: "fnd_008", issue: "Add a persistent privacy preferences control", severity: "medium", stage: "in_progress", owner: "Sneha Kulkarni", department: "Digital Engineering", dueDate: "2026-08-15", evidenceIds: ["evd_012"], suggestedAction: "Place a footer control on every page that reopens the consent interface.", progress: 40 },
  { id: "rem_09", findingId: "fnd_009", issue: "Ship marketing checkbox unchecked", severity: "high", stage: "verified", owner: "Sneha Kulkarni", department: "Digital Engineering", dueDate: "2026-07-30", evidenceIds: ["evd_013"], suggestedAction: "Remove the default checked attribute and record the interaction timestamp.", progress: 100 },
  { id: "rem_10", findingId: "fnd_011", issue: "State a grievance response window", severity: "medium", stage: "assigned", owner: "Ajay Menon", department: "Legal & Compliance", dueDate: "2026-08-20", evidenceIds: ["evd_016"], suggestedAction: "Publish acknowledgement and resolution timeframes and track them in the helpdesk.", progress: 10 },
  { id: "rem_11", findingId: "fnd_017", issue: "Add logistics partner to the recipients list", severity: "medium", stage: "closed", owner: "Divya Prasad", department: "Legal & Compliance", dueDate: "2026-07-25", evidenceIds: ["evd_023"], suggestedAction: "List logistics partners with the categories shared and the purpose.", progress: 100 },
  { id: "rem_12", findingId: "fnd_018", issue: "Remove date of birth from the newsletter form", severity: "low", stage: "verified", owner: "Rohit Bansal", department: "Marketing", dueDate: "2026-07-29", evidenceIds: ["evd_024"], suggestedAction: "Delete the field, or make it optional with an inline explanation.", progress: 100 },
  { id: "rem_13", findingId: "fnd_016", issue: "Persist rejection and stop re-prompting", severity: "medium", stage: "detected", owner: "Sneha Kulkarni", department: "Digital Engineering", dueDate: "2026-08-25", evidenceIds: ["evd_022"], suggestedAction: "Store the negative decision with the same lifetime as a positive one.", progress: 0 },
  { id: "rem_14", findingId: "fnd_020", issue: "Define retention for support transcripts", severity: "medium", stage: "detected", owner: "Meera Raghavan", department: "Privacy Office", dueDate: "2026-09-01", evidenceIds: ["evd_026"], suggestedAction: "Set a period, publish it and implement a scheduled deletion job with an audit trail.", progress: 0 },
];

export const demoInventory: InventoryRecord[] = [
  { id: "inv_01", category: "Name", source: "Account & checkout forms", purpose: "Order fulfilment, account identity", system: "Order platform, CRM", retention: "7 years (tax)", owner: "Digital Engineering", thirdParty: "Gati Express (demo)", severity: "low", status: "documented" },
  { id: "inv_02", category: "Email address", source: "Account, checkout, newsletter", purpose: "Transactional email, marketing where opted in", system: "CRM, ESP", retention: "Until withdrawal", owner: "Marketing", thirdParty: "AdLoom (demo)", severity: "high", status: "requires_review" },
  { id: "inv_03", category: "Mobile number", source: "Account & checkout forms", purpose: "Not documented", system: "Order platform", retention: "Not documented", owner: "Digital Engineering", thirdParty: "Gati Express (demo)", severity: "critical", status: "undocumented" },
  { id: "inv_04", category: "Delivery address", source: "Checkout form", purpose: "Delivery", system: "Order platform", retention: "7 years (tax)", owner: "Digital Engineering", thirdParty: "Gati Express (demo)", severity: "low", status: "documented" },
  { id: "inv_05", category: "Date of birth", source: "Newsletter form", purpose: "Not documented", system: "ESP", retention: "Not documented", owner: "Marketing", thirdParty: null, severity: "low", status: "undocumented" },
  { id: "inv_06", category: "Precise location", source: "Store locator", purpose: "Not documented", system: "Web front end", retention: "Session", owner: "Digital Engineering", thirdParty: null, severity: "medium", status: "undocumented" },
  { id: "inv_07", category: "Device & browser", source: "Automatic collection", purpose: "Performance, analytics", system: "Analytics warehouse", retention: "24 months (observed)", owner: "Marketing", thirdParty: "MetrikStack (demo)", severity: "high", status: "requires_review" },
  { id: "inv_08", category: "IP address", source: "Network layer", purpose: "Security, fraud prevention", system: "Edge logs", retention: "90 days", owner: "Information Security", thirdParty: "All observed hosts", severity: "medium", status: "documented" },
  { id: "inv_09", category: "Cookie identifiers", source: "Automatic collection", purpose: "Essential, analytics, advertising", system: "Web front end", retention: "24 months (observed) vs 6 months (declared)", owner: "Marketing", thirdParty: "MetrikStack, AdLoom (demo)", severity: "high", status: "requires_review" },
  { id: "inv_10", category: "Order history", source: "Transactions", purpose: "Fulfilment, returns, analytics", system: "Order platform, warehouse", retention: "7 years (tax)", owner: "Digital Engineering", thirdParty: null, severity: "low", status: "documented" },
  { id: "inv_11", category: "Support transcripts", source: "Helpdesk conversations", purpose: "Issue resolution, quality review", system: "Support helpdesk", retention: "Not documented", owner: "Customer Care", thirdParty: "ReplayKit (demo)", severity: "medium", status: "undocumented" },
  { id: "inv_12", category: "Payment reference", source: "Checkout", purpose: "Payment capture and reconciliation", system: "Payment provider", retention: "As per provider", owner: "Finance", thirdParty: "PayNimbus (demo)", severity: "low", status: "documented" },
  { id: "inv_13", category: "Marketing preferences", source: "Checkout checkbox, preference centre", purpose: "Segmentation and campaign targeting", system: "CRM", retention: "Until withdrawal", owner: "Marketing", thirdParty: null, severity: "high", status: "requires_review" },
  { id: "inv_14", category: "CV & applicant data", source: "Careers portal", purpose: "Recruitment", system: "ATS", retention: "12 months post-decision", owner: "People", thirdParty: null, severity: "low", status: "documented" },
];

export const demoRetention: RetentionRecord[] = [
  { id: "ret_01", dataCategory: "Order records", declaredPolicy: "7 years", observedPractice: "Retained in order platform; no deletion job observed after 7 years", stageDurations: { collect: "At checkout", use: "0–90 days", store: "7 years", archive: "Year 2 onward", delete: "Not observed" }, gap: "No evidence of a deletion step after the archive period", severity: "medium" },
  { id: "ret_02", dataCategory: "Analytics identifiers", declaredPolicy: "6 months", observedPractice: "Cookie Max-Age set to 24 months", stageDurations: { collect: "First page load", use: "Continuous", store: "24 months", archive: "—", delete: "On expiry" }, gap: "Observed lifetime is 4× the declared period", severity: "high" },
  { id: "ret_03", dataCategory: "Support transcripts", declaredPolicy: "Not stated", observedPractice: "Retained indefinitely in helpdesk", stageDurations: { collect: "On ticket creation", use: "Until resolution", store: "Indefinite", archive: "—", delete: "Not observed" }, gap: "No declared period and no deletion mechanism", severity: "medium" },
  { id: "ret_04", dataCategory: "Marketing preferences", declaredPolicy: "Until withdrawal", observedPractice: "Consistent with declaration", stageDurations: { collect: "At opt-in", use: "Per campaign", store: "Until withdrawal", archive: "—", delete: "On withdrawal" }, gap: null, severity: "low" },
  { id: "ret_05", dataCategory: "Edge access logs", declaredPolicy: "90 days", observedPractice: "Rotation observed at 90 days", stageDurations: { collect: "Every request", use: "Security review", store: "90 days", archive: "—", delete: "Automatic rotation" }, gap: null, severity: "low" },
  { id: "ret_06", dataCategory: "Session replay recordings", declaredPolicy: "Not stated", observedPractice: "Vendor default assumed; not confirmed", stageDurations: { collect: "Per session", use: "UX review", store: "Vendor-controlled", archive: "—", delete: "Vendor-controlled" }, gap: "Retention is controlled by a third party and is not documented internally", severity: "high" },
  { id: "ret_07", dataCategory: "Applicant data", declaredPolicy: "12 months post-decision", observedPractice: "Purge job present in ATS", stageDurations: { collect: "On application", use: "Hiring cycle", store: "12 months", archive: "—", delete: "Scheduled purge" }, gap: null, severity: "low" },
  { id: "ret_08", dataCategory: "Newsletter date of birth", declaredPolicy: "Not stated", observedPractice: "Stored in ESP with the subscriber record", stageDurations: { collect: "At sign-up", use: "None observed", store: "Until withdrawal", archive: "—", delete: "On unsubscribe" }, gap: "Collected with no purpose and no stated period", severity: "low" },
];

export const demoThirdParties: ThirdParty[] = [
  { id: "tp_metrik", name: "MetrikStack (demo)", host: "collect.metrikstack.io", category: "analytics", dataObserved: ["Device", "IP address", "Cookie ID", "Page events"], pagesSeenOn: 14, consentGated: false, severity: "high", confidence: 0.93, evidenceIds: ["evd_001", "evd_008"] },
  { id: "tp_adloom", name: "AdLoom (demo)", host: "px.adloomnetwork.com", category: "advertising", dataObserved: ["Hashed email", "Cart contents", "Cookie ID", "IP address"], pagesSeenOn: 9, consentGated: false, severity: "critical", confidence: 0.86, evidenceIds: ["evd_002", "evd_017"] },
  { id: "tp_replay", name: "ReplayKit (demo)", host: "cdn.replaykit.co", category: "analytics", dataObserved: ["Typed input", "Device", "Page interactions"], pagesSeenOn: 6, consentGated: false, severity: "critical", confidence: 0.85, evidenceIds: ["evd_014", "evd_021"] },
  { id: "tp_paynimbus", name: "PayNimbus (demo)", host: "checkout.paynimbus-demo.in", category: "payment", dataObserved: ["Order reference", "Amount"], pagesSeenOn: 2, consentGated: true, severity: "low", confidence: 0.9, evidenceIds: [] },
  { id: "tp_gati", name: "Gati Express (demo)", host: "api.gatiexpress-demo.in", category: "cloud", dataObserved: ["Delivery address", "Phone number", "Name"], pagesSeenOn: 1, consentGated: true, severity: "medium", confidence: 0.78, evidenceIds: ["evd_023"] },
  { id: "tp_authid", name: "AuthID (demo)", host: "id.authid-demo.net", category: "authentication", dataObserved: ["Email address", "Device"], pagesSeenOn: 3, consentGated: true, severity: "low", confidence: 0.82, evidenceIds: [] },
  { id: "tp_support", name: "CareDesk (demo)", host: "widget.caredesk-demo.io", category: "support", dataObserved: ["Name", "Email address", "Transcript"], pagesSeenOn: 5, consentGated: true, severity: "medium", confidence: 0.8, evidenceIds: ["evd_026"] },
  { id: "tp_social", name: "SocialPulse (demo)", host: "widget.socialpulse-demo.net", category: "social", dataObserved: ["Cookie ID", "Referrer"], pagesSeenOn: 4, consentGated: false, severity: "medium", confidence: 0.76, evidenceIds: [] },
  { id: "tp_unknown", name: "Unattributed tag", host: "tag.unlabelled-cdn.net", category: "cdn", dataObserved: ["Cookie ID", "IP address"], pagesSeenOn: 11, consentGated: false, severity: "high", confidence: 0.58, evidenceIds: [] },
];

export const demoRightsRequests: RightsRequest[] = [
  { id: "rr_101", kind: "access", principalReference: "DP-2026-0417", receivedAt: "2026-07-24T10:12:00+05:30", dueAt: "2026-08-23", stage: "processing", owner: "Ajay Menon", note: "Requesting a summary of data held and recipients it has been shared with.", history: [ { at: "2026-07-24T10:12:00+05:30", label: "Request received via grievance mailbox" }, { at: "2026-07-24T15:40:00+05:30", label: "Identity verification completed" }, { at: "2026-07-26T09:05:00+05:30", label: "Data collation started across CRM and order platform" } ] },
  { id: "rr_102", kind: "correction", principalReference: "DP-2026-0421", receivedAt: "2026-07-25T14:30:00+05:30", dueAt: "2026-08-24", stage: "identity_check", owner: "Ajay Menon", note: "Name spelling incorrect on invoices.", history: [ { at: "2026-07-25T14:30:00+05:30", label: "Request received" }, { at: "2026-07-26T11:00:00+05:30", label: "Verification email sent" } ] },
  { id: "rr_103", kind: "erasure", principalReference: "DP-2026-0398", receivedAt: "2026-07-18T08:45:00+05:30", dueAt: "2026-08-17", stage: "responded", owner: "Meera Raghavan", note: "Account closure and deletion of marketing profile.", history: [ { at: "2026-07-18T08:45:00+05:30", label: "Request received" }, { at: "2026-07-18T16:20:00+05:30", label: "Identity verified" }, { at: "2026-07-22T12:00:00+05:30", label: "Marketing profile deleted; order records retained for tax purposes" }, { at: "2026-07-23T10:30:00+05:30", label: "Response sent with explanation of retained categories" } ] },
  { id: "rr_104", kind: "grievance", principalReference: "DP-2026-0426", receivedAt: "2026-07-27T19:02:00+05:30", dueAt: "2026-08-26", stage: "received", owner: "Unassigned", note: "Complaint that marketing email continued after unsubscribing.", history: [ { at: "2026-07-27T19:02:00+05:30", label: "Grievance received" } ] },
  { id: "rr_105", kind: "nomination", principalReference: "DP-2026-0388", receivedAt: "2026-07-15T11:10:00+05:30", dueAt: "2026-08-14", stage: "closed", owner: "Divya Prasad", note: "Nomination of a representative recorded against the account.", history: [ { at: "2026-07-15T11:10:00+05:30", label: "Request received" }, { at: "2026-07-16T09:30:00+05:30", label: "Nominee details verified" }, { at: "2026-07-17T14:00:00+05:30", label: "Nomination recorded and confirmed to the principal" } ] },
  { id: "rr_106", kind: "access", principalReference: "DP-2026-0430", receivedAt: "2026-07-28T07:40:00+05:30", dueAt: "2026-08-27", stage: "received", owner: "Unassigned", note: "Request for a copy of support conversation history.", history: [ { at: "2026-07-28T07:40:00+05:30", label: "Request received via web form" } ] },
  { id: "rr_107", kind: "correction", principalReference: "DP-2026-0409", receivedAt: "2026-07-21T16:55:00+05:30", dueAt: "2026-08-20", stage: "processing", owner: "Meera Raghavan", note: "Outdated mobile number to be replaced across systems.", history: [ { at: "2026-07-21T16:55:00+05:30", label: "Request received" }, { at: "2026-07-22T10:15:00+05:30", label: "Identity verified" }, { at: "2026-07-24T13:20:00+05:30", label: "CRM updated; propagation to helpdesk pending" } ] },
];

export const demoIncidents: Incident[] = [
  {
    id: "inc_07", title: "Misconfigured storage bucket exposed order export files", detectedAt: "2026-07-19T02:14:00+05:30",
    systems: ["Order platform", "Reporting exports"], dataCategories: ["Name", "Delivery address", "Mobile number", "Order lines"],
    potentiallyAffected: 4180, severity: "high", status: "under_review",
    actions: [
      { at: "2026-07-19T02:14:00+05:30", label: "Automated alert raised by storage policy monitor", owner: "Information Security" },
      { at: "2026-07-19T02:41:00+05:30", label: "Public access revoked on the bucket", owner: "Faraz Qureshi" },
      { at: "2026-07-19T09:00:00+05:30", label: "Access log review started to establish whether files were retrieved", owner: "Information Security" },
      { at: "2026-07-21T15:30:00+05:30", label: "Scope assessment shared with the privacy office", owner: "Meera Raghavan" },
    ],
    evidenceIds: [], notifications: [ { audience: "Internal leadership", state: "sent" }, { audience: "Affected individuals", state: "pending" }, { audience: "Regulatory authority", state: "pending" } ],
  },
  {
    id: "inc_06", title: "Support agent account credential reuse detected", detectedAt: "2026-06-28T11:05:00+05:30",
    systems: ["Support helpdesk"], dataCategories: ["Name", "Email address", "Support transcripts"],
    potentiallyAffected: 62, severity: "medium", status: "closed",
    actions: [
      { at: "2026-06-28T11:05:00+05:30", label: "Anomalous login pattern flagged", owner: "Information Security" },
      { at: "2026-06-28T11:20:00+05:30", label: "Account suspended and sessions revoked", owner: "Faraz Qureshi" },
      { at: "2026-06-29T10:00:00+05:30", label: "MFA enforced for all helpdesk accounts", owner: "Information Security" },
      { at: "2026-07-03T16:00:00+05:30", label: "Review closed — no evidence of bulk export", owner: "Kavya Iyer" },
    ],
    evidenceIds: [], notifications: [ { audience: "Internal leadership", state: "sent" }, { audience: "Affected individuals", state: "not_required" }, { audience: "Regulatory authority", state: "not_required" } ],
  },
];
