import type { Finding } from "@/types";
import { PRIMARY_ASSESSMENT_ID } from "@/data/assessments";

const A = PRIMARY_ASSESSMENT_ID;

export const demoFindings: Finding[] = [
  {
    id: "fnd_001",
    title: "Non-essential services load before any consent interaction",
    category: "consent",
    severity: "critical",
    status: "in_progress",
    agentId: "third_party",
    confidence: 0.93,
    requiresHumanReview: false,
    whatWasFound:
      "Three external services — an analytics collector, an advertising pixel and a session-replay script — issued network requests on first page load, before the consent interface received any interaction.",
    whereFound: ["https://www.anvayaretail.in/", "https://shop.anvayaretail.in/", "https://shop.anvayaretail.in/checkout"],
    whyItMatters:
      "Where processing is presented to the user as consent-based, activity that begins before a choice is expressed undermines the meaning of that choice and is a common source of complaints.",
    relatedRequirementIds: ["req_consent", "req_notice"],
    evidenceIds: ["evd_001", "evd_002", "evd_014"],
    suggestedRemediation:
      "Gate non-essential tags behind the consent state. Load only strictly necessary scripts until a choice is recorded, and re-evaluate tag firing on every route change.",
    detectedAt: "2026-07-27T18:19:00+05:30",
    assessmentId: A,
    owner: "Rohit Bansal",
  },
  {
    id: "fnd_002",
    title: "Reject option is visually subordinate to accept",
    category: "interface_fairness",
    severity: "high",
    status: "assigned",
    agentId: "ux",
    confidence: 0.88,
    requiresHumanReview: true,
    whatWasFound:
      "In the consent banner, 'Accept All' is a filled high-contrast button while 'Manage' and 'Reject' are low-contrast text links at roughly 62% of the accept control's tap area.",
    whereFound: ["https://www.anvayaretail.in/"],
    whyItMatters:
      "Asymmetric presentation of equally consequential choices is a recognised interface-fairness concern and weakens the evidential value of a recorded consent.",
    relatedRequirementIds: ["req_consent", "req_fairness"],
    evidenceIds: ["evd_003", "evd_004"],
    suggestedRemediation:
      "Present accept and reject as visually equivalent controls: same size, same contrast tier, same position in the reading order.",
    detectedAt: "2026-07-27T18:21:00+05:30",
    assessmentId: A,
    owner: "Sneha Kulkarni",
  },
  {
    id: "fnd_003",
    title: "Purpose for phone number collection not stated in the privacy notice",
    category: "transparency",
    severity: "high",
    status: "open",
    agentId: "notice",
    confidence: 0.84,
    requiresHumanReview: true,
    whatWasFound:
      "A phone number field is collected in the account creation and checkout forms. The published privacy notice describes email and address purposes but does not describe a purpose for phone numbers.",
    whereFound: ["https://shop.anvayaretail.in/account/create", "https://shop.anvayaretail.in/checkout"],
    whyItMatters:
      "Where collection is observed but no purpose is published, an individual cannot understand why the data is being requested. This is a frequent transparency gap.",
    relatedRequirementIds: ["req_notice", "req_purpose"],
    evidenceIds: ["evd_005", "evd_006"],
    suggestedRemediation:
      "Add an explicit, specific purpose statement for phone numbers to the notice, or stop collecting the field where it is not needed.",
    detectedAt: "2026-07-27T18:26:00+05:30",
    assessmentId: A,
  },
  {
    id: "fnd_004",
    title: "No self-service path to request correction of personal data",
    category: "rights",
    severity: "high",
    status: "review",
    agentId: "rights",
    confidence: 0.71,
    requiresHumanReview: true,
    whatWasFound:
      "The account area allows editing of delivery address only. No page, form or documented channel was found for requesting correction of other data categories held by the organisation.",
    whereFound: ["https://shop.anvayaretail.in/account", "https://www.anvayaretail.in/privacy-policy"],
    whyItMatters:
      "If a correction mechanism is not discoverable, individuals cannot exercise a right that the organisation states it honours.",
    relatedRequirementIds: ["req_rights_correction"],
    evidenceIds: ["evd_007"],
    suggestedRemediation:
      "Publish a correction request route from the account area and the privacy notice, with an acknowledgement and a stated response window.",
    detectedAt: "2026-07-27T18:31:00+05:30",
    assessmentId: A,
    owner: "Ajay Menon",
  },
  {
    id: "fnd_005",
    title: "Analytics cookie lifetime exceeds the declared retention statement",
    category: "retention",
    severity: "high",
    status: "assigned",
    agentId: "retention",
    confidence: 0.9,
    requiresHumanReview: false,
    whatWasFound:
      "The privacy notice states analytics data is retained for 6 months. An observed analytics cookie carries a 24-month expiry.",
    whereFound: ["https://www.anvayaretail.in/", "https://www.anvayaretail.in/privacy-policy"],
    whyItMatters:
      "A gap between declared and observed retention undermines the accuracy of published information and expands exposure without a stated basis.",
    relatedRequirementIds: ["req_retention", "req_notice"],
    evidenceIds: ["evd_008", "evd_009"],
    suggestedRemediation:
      "Align the cookie expiry with the published 6-month statement, or update the statement to reflect the actual period and its justification.",
    detectedAt: "2026-07-27T18:33:00+05:30",
    assessmentId: A,
    owner: "Rohit Bansal",
  },
  {
    id: "fnd_006",
    title: "Session cookie missing Secure attribute on care subdomain",
    category: "security",
    severity: "critical",
    status: "in_progress",
    agentId: "security",
    confidence: 0.95,
    requiresHumanReview: false,
    whatWasFound:
      "The session cookie issued by care.anvayaretail.in is set without the Secure attribute, permitting transmission over a non-TLS channel if one is reached.",
    whereFound: ["https://care.anvayaretail.in/"],
    whyItMatters:
      "Session identifiers are a route to the personal data behind an account. Weak cookie attributes are a well-understood interception risk.",
    relatedRequirementIds: ["req_security"],
    evidenceIds: ["evd_010"],
    suggestedRemediation:
      "Set Secure, HttpOnly and SameSite on all session cookies, and enable HSTS across the estate.",
    detectedAt: "2026-07-27T18:35:00+05:30",
    assessmentId: A,
    owner: "Faraz Qureshi",
  },
  {
    id: "fnd_007",
    title: "Consent choices are bundled into a single control",
    category: "consent",
    severity: "high",
    status: "open",
    agentId: "consent",
    confidence: 0.86,
    requiresHumanReview: false,
    whatWasFound:
      "Analytics, marketing and personalisation are grouped behind one toggle. The interface offers no way to accept one purpose and decline another.",
    whereFound: ["https://www.anvayaretail.in/"],
    whyItMatters:
      "Bundling unrelated purposes prevents a specific choice and reduces the usefulness of the consent record as evidence.",
    relatedRequirementIds: ["req_consent", "req_purpose"],
    evidenceIds: ["evd_011"],
    suggestedRemediation:
      "Split consent into purpose-level controls with independent state, and record each purpose decision separately.",
    detectedAt: "2026-07-27T18:29:00+05:30",
    assessmentId: A,
  },
  {
    id: "fnd_008",
    title: "Withdrawal of consent requires contacting support by email",
    category: "consent",
    severity: "medium",
    status: "assigned",
    agentId: "consent",
    confidence: 0.79,
    requiresHumanReview: true,
    whatWasFound:
      "No in-product control to withdraw consent was found. The privacy notice directs users to email the support desk.",
    whereFound: ["https://www.anvayaretail.in/privacy-policy"],
    whyItMatters:
      "Where giving consent takes one click and withdrawing takes an email exchange, the two paths are not comparable in effort.",
    relatedRequirementIds: ["req_consent_withdraw"],
    evidenceIds: ["evd_012"],
    suggestedRemediation:
      "Expose a persistent privacy preferences control that mirrors the original consent interface, reachable from the footer on every page.",
    detectedAt: "2026-07-27T18:30:00+05:30",
    assessmentId: A,
    owner: "Sneha Kulkarni",
  },
  {
    id: "fnd_009",
    title: "Marketing opt-in checkbox is pre-selected at checkout",
    category: "interface_fairness",
    severity: "high",
    status: "verified",
    agentId: "ux",
    confidence: 0.97,
    requiresHumanReview: false,
    whatWasFound:
      "The 'Send me offers and updates' checkbox on the checkout form is checked by default.",
    whereFound: ["https://shop.anvayaretail.in/checkout"],
    whyItMatters:
      "A pre-selected optional choice records agreement that the individual never actively expressed.",
    relatedRequirementIds: ["req_consent", "req_fairness"],
    evidenceIds: ["evd_013"],
    suggestedRemediation:
      "Ship the checkbox unchecked and store the interaction timestamp alongside the recorded preference.",
    detectedAt: "2026-07-27T18:22:00+05:30",
    assessmentId: A,
    owner: "Sneha Kulkarni",
  },
  {
    id: "fnd_010",
    title: "Precise location requested without a stated purpose",
    category: "transparency",
    severity: "medium",
    status: "open",
    agentId: "notice",
    confidence: 0.73,
    requiresHumanReview: true,
    whatWasFound:
      "The store locator requests precise geolocation on page load rather than on user action, and no corresponding purpose appears in the notice.",
    whereFound: ["https://www.anvayaretail.in/stores"],
    whyItMatters:
      "Requesting a sensitive signal before the user has expressed intent, with no published purpose, is difficult to justify to a reviewer.",
    relatedRequirementIds: ["req_notice", "req_purpose"],
    evidenceIds: ["evd_015"],
    suggestedRemediation:
      "Trigger the location prompt only from an explicit 'Find stores near me' action, with inline context, and document the purpose.",
    detectedAt: "2026-07-27T18:27:00+05:30",
    assessmentId: A,
  },
  {
    id: "fnd_011",
    title: "Grievance channel published without a stated response window",
    category: "grievance",
    severity: "medium",
    status: "assigned",
    agentId: "grievance",
    confidence: 0.84,
    requiresHumanReview: false,
    whatWasFound:
      "A grievance email address is published in the notice footer. No acknowledgement commitment or response timeframe is stated.",
    whereFound: ["https://www.anvayaretail.in/privacy-policy"],
    whyItMatters:
      "Without a stated timeframe an individual cannot tell whether their grievance is progressing or stalled.",
    relatedRequirementIds: ["req_grievance"],
    evidenceIds: ["evd_016"],
    suggestedRemediation:
      "State an acknowledgement and resolution window next to the grievance contact and track it operationally.",
    detectedAt: "2026-07-27T18:37:00+05:30",
    assessmentId: A,
    owner: "Ajay Menon",
  },
  {
    id: "fnd_012",
    title: "Advertising pixel receives an identifier alongside cart contents",
    category: "third_parties",
    severity: "high",
    status: "review",
    agentId: "third_party",
    confidence: 0.81,
    requiresHumanReview: true,
    whatWasFound:
      "An outbound request to an advertising host carries a hashed email parameter together with product identifiers from the cart.",
    whereFound: ["https://shop.anvayaretail.in/checkout"],
    whyItMatters:
      "Sharing an identifier with purchase context creates a linkable profile at a third party that the individual may not anticipate.",
    relatedRequirementIds: ["req_sharing", "req_notice"],
    evidenceIds: ["evd_017", "evd_018"],
    suggestedRemediation:
      "Remove the identifier from the payload, or make the sharing purpose explicit, consent-gated and documented in the notice.",
    detectedAt: "2026-07-27T18:38:00+05:30",
    assessmentId: A,
  },
  {
    id: "fnd_013",
    title: "Privacy notice reading level is high for a consumer audience",
    category: "transparency",
    severity: "medium",
    status: "open",
    agentId: "notice",
    confidence: 0.66,
    requiresHumanReview: true,
    whatWasFound:
      "The notice averages 31 words per sentence with heavy use of nested clauses. Estimated reading level is well above a general consumer baseline.",
    whereFound: ["https://www.anvayaretail.in/privacy-policy"],
    whyItMatters:
      "Information that cannot be understood does not inform. Clarity is part of transparency, not a presentation detail.",
    relatedRequirementIds: ["req_notice"],
    evidenceIds: ["evd_019"],
    suggestedRemediation:
      "Publish a plain-language summary at the top of the notice with links into the detailed sections.",
    detectedAt: "2026-07-27T18:28:00+05:30",
    assessmentId: A,
  },
  {
    id: "fnd_014",
    title: "Age-gate absent on a product category with youth appeal",
    category: "children",
    severity: "medium",
    status: "review",
    agentId: "children",
    confidence: 0.54,
    requiresHumanReview: true,
    whatWasFound:
      "A gaming-accessory category uses youth-oriented imagery and copy. No age signal is requested anywhere in the journey.",
    whereFound: ["https://shop.anvayaretail.in/c/gaming"],
    whyItMatters:
      "Where a service may be reached by children, additional care around profiling and advertising is expected.",
    relatedRequirementIds: ["req_children"],
    evidenceIds: ["evd_020"],
    suggestedRemediation:
      "Human review required. Determine whether the category is directed at children; if so, restrict behavioural advertising and profiling for that audience.",
    detectedAt: "2026-07-27T18:36:00+05:30",
    assessmentId: A,
  },
  {
    id: "fnd_015",
    title: "Session-replay script captures form fields without masking",
    category: "security",
    severity: "critical",
    status: "assigned",
    agentId: "security",
    confidence: 0.87,
    requiresHumanReview: true,
    whatWasFound:
      "A session-replay tag is active on the checkout page with no field-masking configuration observed for the phone and address inputs.",
    whereFound: ["https://shop.anvayaretail.in/checkout"],
    whyItMatters:
      "Unmasked replay can transmit typed personal data to a third party in a form that is difficult to audit or delete.",
    relatedRequirementIds: ["req_security", "req_sharing"],
    evidenceIds: ["evd_021"],
    suggestedRemediation:
      "Enable strict input masking, exclude the checkout route from replay, and confirm the vendor's retention and deletion behaviour.",
    detectedAt: "2026-07-27T18:34:00+05:30",
    assessmentId: A,
    owner: "Faraz Qureshi",
  },
  {
    id: "fnd_016",
    title: "Cookie banner reappears on every page view after rejection",
    category: "interface_fairness",
    severity: "medium",
    status: "open",
    agentId: "ux",
    confidence: 0.82,
    requiresHumanReview: false,
    whatWasFound:
      "After declining optional cookies, the banner re-displays on each subsequent navigation within the same session.",
    whereFound: ["https://www.anvayaretail.in/"],
    whyItMatters:
      "Repeated prompting after a decision is recorded pressures the user toward a different answer.",
    relatedRequirementIds: ["req_fairness", "req_consent"],
    evidenceIds: ["evd_022"],
    suggestedRemediation:
      "Persist the negative decision for the same duration as a positive one and stop re-prompting within that window.",
    detectedAt: "2026-07-27T18:23:00+05:30",
    assessmentId: A,
  },
  {
    id: "fnd_017",
    title: "Data sharing with logistics partner not described in the notice",
    category: "third_parties",
    severity: "medium",
    status: "closed",
    agentId: "third_party",
    confidence: 0.76,
    requiresHumanReview: false,
    whatWasFound:
      "Delivery address and phone number are posted to a logistics partner's endpoint at order confirmation. The notice lists payment and analytics recipients but not logistics.",
    whereFound: ["https://shop.anvayaretail.in/order/confirm"],
    whyItMatters:
      "An incomplete list of recipients is a transparency gap even where the sharing itself is operationally necessary.",
    relatedRequirementIds: ["req_sharing", "req_notice"],
    evidenceIds: ["evd_023"],
    suggestedRemediation:
      "Add logistics partners to the recipients section of the notice with the categories shared and the purpose.",
    detectedAt: "2026-07-27T18:39:00+05:30",
    assessmentId: A,
    owner: "Divya Prasad",
  },
  {
    id: "fnd_018",
    title: "Newsletter form collects date of birth with no stated need",
    category: "transparency",
    severity: "low",
    status: "verified",
    agentId: "notice",
    confidence: 0.8,
    requiresHumanReview: false,
    whatWasFound:
      "The newsletter sign-up form includes a required date-of-birth field. No purpose for it appears on the form or in the notice.",
    whereFound: ["https://www.anvayaretail.in/newsletter"],
    whyItMatters:
      "Collecting more than is needed for the stated purpose increases exposure with no corresponding benefit.",
    relatedRequirementIds: ["req_minimisation", "req_notice"],
    evidenceIds: ["evd_024"],
    suggestedRemediation:
      "Remove the field, or make it optional with an inline explanation of what it is used for.",
    detectedAt: "2026-07-27T18:25:00+05:30",
    assessmentId: A,
    owner: "Rohit Bansal",
  },
  {
    id: "fnd_019",
    title: "Privacy notice last-updated date is more than 14 months old",
    category: "transparency",
    severity: "low",
    status: "open",
    agentId: "notice",
    confidence: 0.92,
    requiresHumanReview: false,
    whatWasFound:
      "The notice footer shows a last-updated date of 12 May 2025, while several observed processing activities began after that date.",
    whereFound: ["https://www.anvayaretail.in/privacy-policy"],
    whyItMatters:
      "A stale notice is unlikely to describe current processing accurately, which weakens every claim that depends on it.",
    relatedRequirementIds: ["req_notice"],
    evidenceIds: ["evd_025"],
    suggestedRemediation:
      "Review and republish the notice, and add notice review to the change-management checklist for new tags and vendors.",
    detectedAt: "2026-07-27T18:26:30+05:30",
    assessmentId: A,
  },
  {
    id: "fnd_020",
    title: "No documented erasure workflow for support-desk records",
    category: "retention",
    severity: "medium",
    status: "open",
    agentId: "retention",
    confidence: 0.61,
    requiresHumanReview: true,
    whatWasFound:
      "Support conversations are retained in the helpdesk product. No published statement or observed control describes when these records are deleted.",
    whereFound: ["https://care.anvayaretail.in/", "https://www.anvayaretail.in/privacy-policy"],
    whyItMatters:
      "Records that are never scheduled for deletion accumulate indefinitely and are the hardest category to defend in an audit.",
    relatedRequirementIds: ["req_retention"],
    evidenceIds: ["evd_026"],
    suggestedRemediation:
      "Define and publish a retention period for support records and implement a scheduled deletion job with an audit trail.",
    detectedAt: "2026-07-27T18:33:30+05:30",
    assessmentId: A,
  },
];
