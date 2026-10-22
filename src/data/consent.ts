import type {
  ConsentPosture,
  FairnessPattern,
  NoticeVersion,
  SimulatedRequest,
} from "@/types";

export const demoConsentPosture: ConsentPosture = {
  overall: 61,
  band: "high",
  bannerObserved: true,
  withdrawalPathObserved: false,
  granularityLevels: 1,
  dimensions: [
    {
      id: "clarity",
      label: "Consent clarity",
      score: 68,
      observation:
        "The banner explains that cookies are used but does not name the purposes in plain terms. Two sentences exceed 30 words.",
      evidenceIds: ["evd_003", "evd_011"],
    },
    {
      id: "specificity",
      label: "Purpose specificity",
      score: 44,
      observation:
        "Analytics, marketing and personalisation are described collectively as 'to improve your experience'.",
      evidenceIds: ["evd_011"],
    },
    {
      id: "symmetry",
      label: "Choice symmetry",
      score: 38,
      observation:
        "Accept is a filled 148×44px control; reject is a 92×28px text link at 3.2:1 contrast.",
      evidenceIds: ["evd_003", "evd_004"],
    },
    {
      id: "granularity",
      label: "Granularity",
      score: 41,
      observation:
        "One optional toggle governs three unrelated purposes. No per-purpose state is recorded.",
      evidenceIds: ["evd_011"],
    },
    {
      id: "withdrawal",
      label: "Withdrawal accessibility",
      score: 29,
      observation:
        "No in-product withdrawal control found. The notice directs users to email support.",
      evidenceIds: ["evd_012"],
    },
    {
      id: "record",
      label: "Consent record quality",
      score: 72,
      observation:
        "A consent cookie is written with a timestamp and version, but does not store per-purpose decisions.",
      evidenceIds: ["evd_011", "evd_022"],
    },
  ],
};

export const demoSimulatedRequests: SimulatedRequest[] = [
  { id: "sr01", host: "www.anvayaretail.in", category: "essential", purpose: "Page delivery and session", firedIn: ["before_interaction", "reject_optional", "accept_selected", "accept_all"] },
  { id: "sr02", host: "cdn.anvayaretail.in", category: "essential", purpose: "Static assets", firedIn: ["before_interaction", "reject_optional", "accept_selected", "accept_all"] },
  { id: "sr03", host: "checkout.paynimbus-demo.in", category: "essential", purpose: "Payment session bootstrap", firedIn: ["before_interaction", "reject_optional", "accept_selected", "accept_all"] },
  { id: "sr04", host: "collect.metrikstack.io", category: "analytics", purpose: "Page and event measurement", firedIn: ["before_interaction", "accept_selected", "accept_all"] },
  { id: "sr05", host: "cdn.replaykit.co", category: "analytics", purpose: "Session replay", firedIn: ["before_interaction", "accept_all"] },
  { id: "sr06", host: "px.adloomnetwork.com", category: "marketing", purpose: "Conversion and audience pixel", firedIn: ["before_interaction", "accept_all"] },
  { id: "sr07", host: "sync.adloomnetwork.com", category: "marketing", purpose: "Identifier synchronisation", firedIn: ["accept_all"] },
  { id: "sr08", host: "widget.socialpulse-demo.net", category: "marketing", purpose: "Social share widget", firedIn: ["accept_all"] },
  { id: "sr09", host: "tag.unlabelled-cdn.net", category: "unknown", purpose: "Purpose could not be determined from the tag or the notice", firedIn: ["before_interaction", "accept_selected", "accept_all"] },
  { id: "sr10", host: "beacon.metrikstack.io", category: "analytics", purpose: "Unload beacon", firedIn: ["accept_selected", "accept_all"] },
  { id: "sr11", host: "fonts.anvayaretail.in", category: "essential", purpose: "Self-hosted typefaces", firedIn: ["before_interaction", "reject_optional", "accept_selected", "accept_all"] },
];

export const demoFairnessPatterns: FairnessPattern[] = [
  {
    id: "fp_preselected", name: "Pre-selected optional consent", detected: true, severity: "high",
    observation: "The marketing checkbox at checkout renders checked. The user's inaction is recorded as agreement.",
    evidenceIds: ["evd_013"],
    before: "☑ Send me offers and updates  (checked by default, no timestamp recorded)",
    after: "☐ Send me offers and updates  (unchecked; interaction timestamp stored with the preference)",
  },
  {
    id: "fp_asymmetry", name: "Choice asymmetry", detected: true, severity: "high",
    observation: "Accept is a filled button; reject is a low-contrast text link at 40% of the accept hit area.",
    evidenceIds: ["evd_003", "evd_004"],
    before: "[ Accept All ]  ·  reject (text link, 3.2:1 contrast)",
    after: "[ Accept All ]  [ Reject All ]  — identical size, contrast tier and reading-order position",
  },
  {
    id: "fp_hidden_reject", name: "Hidden rejection", detected: true, severity: "medium",
    observation: "Rejecting everything requires opening 'Manage preferences' and toggling a control; there is no direct reject on the first surface.",
    evidenceIds: ["evd_003"],
    before: "Surface 1: Accept All · Manage  →  Surface 2: toggle off  →  Save",
    after: "Surface 1: Accept All · Reject All · Manage — one action for either outcome",
  },
  {
    id: "fp_repeat", name: "Repeated prompts", detected: true, severity: "medium",
    observation: "The banner re-displayed on 4 of 4 navigations after a rejection was recorded in the same session.",
    evidenceIds: ["evd_022"],
    before: "Rejection persisted for the session only; banner re-shown on every route change",
    after: "Rejection persisted for the same duration as acceptance; no re-prompt within that window",
  },
  {
    id: "fp_language", name: "Confusing language", detected: true, severity: "low",
    observation: "'We use cookies to improve your experience' describes analytics, marketing and personalisation collectively.",
    evidenceIds: ["evd_011"],
    before: "\"We use cookies to improve your experience.\"",
    after: "\"We use cookies to measure how the site is used, and to show you ads on other sites. You can choose each separately.\"",
  },
  {
    id: "fp_bundling", name: "Forced bundling", detected: true, severity: "high",
    observation: "One optional toggle governs analytics, marketing and personalisation together.",
    evidenceIds: ["evd_011"],
    before: "Optional cookies  [ on / off ]",
    after: "Analytics [ on / off ]   Marketing [ on / off ]   Personalisation [ on / off ]",
  },
  {
    id: "fp_hierarchy", name: "Misleading hierarchy", detected: false, severity: "info",
    observation: "No evidence found of a decline control disguised as a secondary or unrelated action.",
    evidenceIds: [],
    before: "—",
    after: "—",
  },
];

export const demoNoticeVersions: NoticeVersion[] = [
  {
    id: "nv_003", label: "Checkout consent — draft 3", createdAt: "2026-07-26T16:10:00+05:30", status: "in_review",
    draft: {
      plainLanguage:
        "When you place an order we use your name, address and phone number to deliver it. If you tick the marketing box, we also send you offers by email. You can change your mind at any time from Privacy Preferences in the footer.",
      shortNotice:
        "We use your delivery details to fulfil your order. Marketing email is optional and off unless you turn it on. Manage or withdraw your choices anytime under Privacy Preferences.",
      detailedNotice:
        "Purpose: order fulfilment and delivery. Data used: name, delivery address, mobile number, email address. Recipients: our logistics partner for delivery, and our payment provider for the transaction. Retention: order records are kept for the period required for tax and warranty purposes; marketing preferences are kept until you withdraw them. Your choices: you can withdraw marketing consent at any time from Privacy Preferences, or write to privacy@anvayaretail.in. Grievances: grievance@anvayaretail.in.",
      mobileNotice:
        "We use your details to deliver your order. Marketing email is optional. Change your choices anytime in Privacy Preferences.",
      bannerCopy:
        "We use cookies for the site to work, to measure usage, and for advertising. Choose each separately — you can change this later.",
    },
  },
  {
    id: "nv_002", label: "Cookie banner — draft 2", createdAt: "2026-07-21T11:45:00+05:30", status: "draft",
    draft: {
      plainLanguage: "We use cookies for three separate things and you can decide about each one.",
      shortNotice: "Essential cookies keep the site working. Analytics and advertising cookies are optional.",
      detailedNotice:
        "Essential: session, cart and security — always on. Analytics: how pages are used, retained for six months. Advertising: shows you our products on other sites; this involves sharing an identifier with our advertising partner.",
      mobileNotice: "Essential cookies are always on. Analytics and ads are your choice.",
      bannerCopy: "Accept All · Reject All · Manage each purpose",
    },
  },
  {
    id: "nv_001", label: "Support desk notice — draft 1", createdAt: "2026-07-08T09:30:00+05:30", status: "approved",
    draft: {
      plainLanguage:
        "When you contact support we keep a record of the conversation so we can follow up and improve our answers.",
      shortNotice: "Support conversations are stored so we can follow up on your issue.",
      detailedNotice:
        "Purpose: resolving your query and quality review. Data used: your contact details, the conversation transcript and any attachments you send. Retention: kept for the period stated in our retention schedule, after which transcripts are deleted. Your choices: you may request correction or erasure at privacy@anvayaretail.in.",
      mobileNotice: "We keep your support conversation so we can follow up.",
      bannerCopy: "—",
    },
  },
];
