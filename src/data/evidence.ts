import type { Evidence } from "@/types";
import { PRIMARY_ASSESSMENT_ID } from "@/data/assessments";

const A = PRIMARY_ASSESSMENT_ID;

interface Seed {
  id: string;
  type: Evidence["type"];
  title: string;
  url: string;
  agentId: Evidence["agentId"];
  findingIds: string[];
  confidence: number;
  minute: number;
  excerpt: string;
  reviewedBy?: string;
}

const seeds: Seed[] = [
  { id: "evd_001", type: "network_observation", title: "Analytics collector request on first load", url: "https://www.anvayaretail.in/", agentId: "third_party", findingIds: ["fnd_001"], confidence: 0.95, minute: 8, excerpt: "POST https://collect.metrikstack.io/v2/e — fired 340ms after navigationStart, before any consent interaction." },
  { id: "evd_002", type: "network_observation", title: "Advertising pixel request before consent", url: "https://shop.anvayaretail.in/", agentId: "third_party", findingIds: ["fnd_001"], confidence: 0.92, minute: 8, excerpt: "GET https://px.adloomnetwork.com/p?id=… — no consent cookie present in request context." },
  { id: "evd_003", type: "screenshot", title: "Consent banner as first displayed", url: "https://www.anvayaretail.in/", agentId: "ux", findingIds: ["fnd_002"], confidence: 0.9, minute: 10, excerpt: "Viewport capture 1440×900. Accept control 148×44px filled; Reject rendered as 92×28px text link." },
  { id: "evd_004", type: "agent_output", title: "Interface agent contrast and hit-area measurement", url: "https://www.anvayaretail.in/", agentId: "ux", findingIds: ["fnd_002"], confidence: 0.87, minute: 11, excerpt: "accept.area=6512px² reject.area=2576px² ratio=0.40 · accept.contrast=8.1:1 reject.contrast=3.2:1" },
  { id: "evd_005", type: "form", title: "Account creation form field inventory", url: "https://shop.anvayaretail.in/account/create", agentId: "crawler", findingIds: ["fnd_003"], confidence: 0.94, minute: 12, excerpt: "input[name=phone] type=tel required — label 'Mobile number'; no aria-describedby purpose text." },
  { id: "evd_006", type: "policy_excerpt", title: "Notice section — information we collect", url: "https://www.anvayaretail.in/privacy-policy", agentId: "notice", findingIds: ["fnd_003", "fnd_013"], confidence: 0.82, minute: 14, excerpt: "\"We collect your name, email address and delivery address in order to fulfil your order…\" — phone number is not referenced in this or any adjacent section." },
  { id: "evd_007", type: "page_snapshot", title: "Account area available actions", url: "https://shop.anvayaretail.in/account", agentId: "rights", findingIds: ["fnd_004"], confidence: 0.71, minute: 15, excerpt: "Actions present: edit address, change password, order history. No correction, access or erasure entry point detected." },
  { id: "evd_008", type: "network_observation", title: "Analytics cookie Set-Cookie header", url: "https://www.anvayaretail.in/", agentId: "retention", findingIds: ["fnd_005"], confidence: 0.96, minute: 16, excerpt: "Set-Cookie: _mk_id=…; Max-Age=63072000; Path=/; SameSite=Lax  (24 months)" },
  { id: "evd_009", type: "policy_excerpt", title: "Notice section — how long we keep data", url: "https://www.anvayaretail.in/privacy-policy", agentId: "retention", findingIds: ["fnd_005"], confidence: 0.85, minute: 16, excerpt: "\"Analytics information is retained for a period of six months from collection.\"" },
  { id: "evd_010", type: "network_observation", title: "Session cookie attributes on care subdomain", url: "https://care.anvayaretail.in/", agentId: "security", findingIds: ["fnd_006"], confidence: 0.97, minute: 18, excerpt: "Set-Cookie: care_sid=…; HttpOnly; Path=/  — Secure absent; SameSite absent." },
  { id: "evd_011", type: "consent_observation", title: "Consent preference panel structure", url: "https://www.anvayaretail.in/", agentId: "consent", findingIds: ["fnd_007"], confidence: 0.89, minute: 19, excerpt: "Categories exposed: Essential (locked), Optional (single toggle covering analytics, marketing, personalisation)." },
  { id: "evd_012", type: "policy_excerpt", title: "Notice section — withdrawing consent", url: "https://www.anvayaretail.in/privacy-policy", agentId: "consent", findingIds: ["fnd_008"], confidence: 0.8, minute: 19, excerpt: "\"To withdraw your consent, please write to support@anvayaretail.in.\"" },
  { id: "evd_013", type: "screenshot", title: "Checkout marketing checkbox default state", url: "https://shop.anvayaretail.in/checkout", agentId: "ux", findingIds: ["fnd_009"], confidence: 0.98, minute: 20, excerpt: "input[type=checkbox][name=marketing_optin] checked=true on initial render." },
  { id: "evd_014", type: "network_observation", title: "Session-replay script load before consent", url: "https://shop.anvayaretail.in/checkout", agentId: "third_party", findingIds: ["fnd_001"], confidence: 0.91, minute: 20, excerpt: "GET https://cdn.replaykit.co/rk.js — loaded in document head, no consent gate observed." },
  { id: "evd_015", type: "page_snapshot", title: "Geolocation prompt trigger on store locator", url: "https://www.anvayaretail.in/stores", agentId: "notice", findingIds: ["fnd_010"], confidence: 0.74, minute: 21, excerpt: "navigator.geolocation.getCurrentPosition invoked from DOMContentLoaded handler, not from a user gesture." },
  { id: "evd_016", type: "policy_excerpt", title: "Notice footer — grievance contact", url: "https://www.anvayaretail.in/privacy-policy", agentId: "grievance", findingIds: ["fnd_011"], confidence: 0.86, minute: 22, excerpt: "\"Grievances may be addressed to grievance@anvayaretail.in.\" — no acknowledgement or resolution window stated." },
  { id: "evd_017", type: "network_observation", title: "Advertising payload contents at checkout", url: "https://shop.anvayaretail.in/checkout", agentId: "third_party", findingIds: ["fnd_012"], confidence: 0.83, minute: 23, excerpt: "POST body includes em_h=<sha256>, items=[SKU-4471,SKU-2210], value=4899" },
  { id: "evd_018", type: "rule_evaluation", title: "Sharing rule evaluation result", url: "https://shop.anvayaretail.in/checkout", agentId: "third_party", findingIds: ["fnd_012"], confidence: 0.81, minute: 23, excerpt: "rule_sharing_disclosed → fail · recipient host not present in notice recipients list." },
  { id: "evd_019", type: "agent_output", title: "Notice readability measurement", url: "https://www.anvayaretail.in/privacy-policy", agentId: "notice", findingIds: ["fnd_013"], confidence: 0.68, minute: 24, excerpt: "sentences=214 avg_words_per_sentence=31.4 passive_ratio=0.29 estimated_grade=15.8" },
  { id: "evd_020", type: "screenshot", title: "Gaming category landing page", url: "https://shop.anvayaretail.in/c/gaming", agentId: "children", findingIds: ["fnd_014"], confidence: 0.55, minute: 25, excerpt: "Youth-oriented illustration style and copy; no age declaration, age gate or parental notice present." },
  { id: "evd_021", type: "agent_output", title: "Replay masking configuration probe", url: "https://shop.anvayaretail.in/checkout", agentId: "security", findingIds: ["fnd_015"], confidence: 0.85, minute: 26, excerpt: "rk.config.maskAllInputs=false · maskTextSelector=null · checkout route not in blocklist." },
  { id: "evd_022", type: "consent_observation", title: "Banner re-display after rejection", url: "https://www.anvayaretail.in/", agentId: "ux", findingIds: ["fnd_016"], confidence: 0.84, minute: 27, excerpt: "Reject recorded at t0. Banner re-rendered on 4 of 4 subsequent navigations in the same session." },
  { id: "evd_023", type: "network_observation", title: "Logistics partner endpoint at order confirmation", url: "https://shop.anvayaretail.in/order/confirm", agentId: "third_party", findingIds: ["fnd_017"], confidence: 0.78, minute: 28, excerpt: "POST https://api.gatiexpress-demo.in/v1/shipments — body includes address_line1, city, pincode, phone." , reviewedBy: "Divya Prasad" },
  { id: "evd_024", type: "form", title: "Newsletter form fields", url: "https://www.anvayaretail.in/newsletter", agentId: "notice", findingIds: ["fnd_018"], confidence: 0.88, minute: 29, excerpt: "input[name=email] required · input[name=dob] type=date required · no purpose text adjacent to dob.", reviewedBy: "Meera Raghavan" },
  { id: "evd_025", type: "policy_excerpt", title: "Notice last-updated stamp", url: "https://www.anvayaretail.in/privacy-policy", agentId: "notice", findingIds: ["fnd_019"], confidence: 0.93, minute: 30, excerpt: "\"Last updated: 12 May 2025\" — 3 vendors observed in this assessment were introduced after that date." },
  { id: "evd_026", type: "page_snapshot", title: "Support centre data statements", url: "https://care.anvayaretail.in/", agentId: "retention", findingIds: ["fnd_020"], confidence: 0.62, minute: 31, excerpt: "No retention statement located for ticket transcripts or attachments on the support domain." },
];

function hashFor(id: string): string {
  let h = 0x811c9dc5;
  for (let i = 0; i < id.length; i += 1) {
    h ^= id.charCodeAt(i);
    h = Math.imul(h, 0x01000193) >>> 0;
  }
  return `sha256:${h.toString(16).padStart(8, "0")}${(h * 2654435761 >>> 0).toString(16).padStart(8, "0")}`;
}

export const demoEvidence: Evidence[] = seeds.map((seed) => ({
  id: seed.id,
  type: seed.type,
  title: seed.title,
  url: seed.url,
  capturedAt: `2026-07-27T18:${String(seed.minute).padStart(2, "0")}:00+05:30`,
  assessmentId: A,
  agentId: seed.agentId,
  findingIds: seed.findingIds,
  confidence: seed.confidence,
  hash: hashFor(seed.id),
  excerpt: seed.excerpt,
  reviewedBy: seed.reviewedBy,
}));

export const evidenceById = new Map(demoEvidence.map((item) => [item.id, item]));
