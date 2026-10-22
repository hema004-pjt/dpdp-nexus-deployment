import { routes } from "@/config/routes";
import { demoResolve } from "@/lib/async";
import type { AssistantMessage } from "@/types";

export const assistantSuggestions = [
  "Why did the consent score decrease?",
  "Show high-risk findings.",
  "Which pages collect phone numbers?",
  "What changed since the last assessment?",
  "Explain this requirement.",
  "Draft remediation for the consent gap.",
];

interface Canned {
  match: RegExp;
  content: string;
  citations?: { label: string; href: string }[];
}

const RESPONSES: Canned[] = [
  {
    match: /consent score|consent decrease|consent drop/i,
    content:
      "Consent posture sits at 61. The two dimensions pulling it down are withdrawal accessibility (29) and choice symmetry (38).\n\nWithdrawal scores low because no in-product control was found — the notice directs people to email support, so withdrawing costs far more effort than accepting.\n\nSymmetry scores low because the accept control is 148×44px at 8.1:1 contrast while reject is a 92×28px text link at 3.2:1.\n\nBoth are evidenced observations rather than judgements, and both are addressable in the interface.",
    citations: [
      { label: "Consent Intelligence", href: routes.consent },
      { label: "Finding fnd_002", href: routes.finding("fnd_002") },
      { label: "Finding fnd_008", href: routes.finding("fnd_008") },
    ],
  },
  {
    match: /high[- ]risk|critical|severe/i,
    content:
      "Three findings are marked critical in this assessment:\n\n1. Non-essential services load before any consent interaction — analytics, advertising and session replay all fire on first paint.\n2. Session-replay script captures form fields without masking on the checkout route.\n3. Session cookie on care.anvayaretail.in is missing the Secure attribute.\n\nAll three have supporting network evidence and none require human review to confirm the observation itself.",
    citations: [
      { label: "Findings", href: routes.findings },
      { label: "Finding fnd_001", href: routes.finding("fnd_001") },
      { label: "Finding fnd_015", href: routes.finding("fnd_015") },
    ],
  },
  {
    match: /phone|mobile number/i,
    content:
      "A mobile number field was observed on two pages: /account/create and /checkout. It is required on both.\n\nThe published privacy notice describes purposes for email and delivery address but does not state a purpose for phone numbers. The value is also forwarded to a logistics endpoint at order confirmation, and that recipient is not named in the notice.\n\nThis produces two linked findings — a transparency gap and an undisclosed recipient.",
    citations: [
      { label: "Privacy X-Ray", href: routes.xray },
      { label: "Finding fnd_003", href: routes.finding("fnd_003") },
    ],
  },
  {
    match: /what changed|since the last|difference/i,
    content:
      "Since the previous assessment the posture score moved from 74 to 78.\n\nResolved: the checkout marketing checkbox now ships unchecked, and the newsletter date-of-birth field was removed.\n\nNew: a social share widget (widget.socialpulse-demo.net) appeared on four pages, and an unattributed tag was seen on eleven pages that could not be matched to any documented vendor.\n\nUnchanged: the notice recipients section was edited on 24 July but the logistics partner is still absent from it.",
    citations: [{ label: "Monitoring", href: routes.monitoring }],
  },
  {
    match: /requirement|rule|explain/i,
    content:
      "Rules in Nexus hang off requirements, and requirements hang off a framework. Each rule declares its tests, the method each test uses (DOM, text, network, heuristic or model), and what it expects to see.\n\nA rule result is one of pass, requires review, potential gap, not applicable, or insufficient evidence. 'Insufficient evidence' is deliberately distinct from 'fail' — it means the assessment could not observe enough to say either way.\n\nThe requirement summaries in the explorer are plain-language paraphrases for demonstration, not legal text.",
    citations: [{ label: "Rule Explorer", href: routes.rules }],
  },
  {
    match: /draft|remediation|fix/i,
    content:
      "Suggested remediation for the consent gap:\n\n1. Move analytics, advertising and replay tags into a consent-gated container. Load nothing non-essential until a decision exists.\n2. Split the single optional toggle into per-purpose controls and store each decision separately.\n3. Render Accept All and Reject All as the same component — same size, same contrast tier, same reading-order position.\n4. Add a persistent Privacy Preferences control in the footer that reopens the interface.\n\nThis is an AI-assisted draft. Human and legal review is recommended before publishing anything derived from it.",
    citations: [{ label: "Remediation Centre", href: routes.remediation }],
  },
];

import { endpoints } from "@/config/api";
import { apiPost } from "@/services/http";

const FALLBACK =
  "DPDP Nexus AI Agent evaluates compliance directly against the active assessment evidence and statutory requirements of the Digital Personal Data Protection Act, 2023. Try asking about compliance score, high-risk findings, consent withdrawal, or DPO requirements.";

/** STAGE 2 → POST endpoints.assistant.ask */
export async function ask(question: string): Promise<AssistantMessage> {
  try {
    const res = await apiPost<AssistantMessage>(endpoints.assistant.ask, { question });
    if (res && res.content) {
      return {
        id: res.id || `msg_${Date.now()}`,
        role: "assistant",
        content: res.content,
        citations: res.citations || [{ label: "Latest Assessment", href: routes.dashboard }],
        at: res.at || new Date().toISOString(),
      };
    }
  } catch {
    // Fall back to grounded canned response
  }
  const hit = RESPONSES.find((entry) => entry.match.test(question));
  return demoResolve(
    {
      id: `msg_${Date.now()}`,
      role: "assistant" as const,
      content: hit?.content ?? FALLBACK,
      citations: hit?.citations,
      at: new Date().toISOString(),
    },
    700,
  );
}
