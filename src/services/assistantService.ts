import { endpoints } from "@/config/api";
import { routes } from "@/config/routes";
import { apiPost } from "@/services/http";
import type { AssistantMessage } from "@/types";

export const assistantSuggestions = [
  "What are the penalties under Section 33?",
  "Explain consent withdrawal under Section 6",
  "What are our top findings and score?",
  "Explain encryption and TLS 1.3",
  "How do I install the browser extension?",
  "Draft remediation for the consent gap",
];

interface Canned {
  match: RegExp;
  content: string;
  citations?: { label: string; href: string }[];
}

const RESPONSES: Canned[] = [
  {
    match: /penalt|fine|section 33|schedule|crore/i,
    content:
      "### Financial Penalties under DPDP Act 2023 (Section 33 & Schedule 1)\n\n" +
      "The Act mandates severe tier-based financial penalties adjudicated by the Data Protection Board of India:\n\n" +
      "- **Up to ₹250 Crore:** Failure to take reasonable security safeguards to prevent personal data breach (Section 8(5)).\n" +
      "- **Up to ₹200 Crore:** Failure to intimate breach to Board and affected Data Principals (Section 8(6)), or violating children's data safeguards (Section 9).\n" +
      "- **Up to ₹150 Crore:** Non-fulfillment of Significant Data Fiduciary obligations (Section 10).\n" +
      "- **Up to ₹50 Crore:** General penalty for other statutory non-compliances.\n" +
      "- **Up to ₹10,000:** Breach of duties by a Data Principal (Section 15).",
    citations: [
      { label: "Statutory Rules", href: routes.rules },
      { label: "Audit Reports", href: routes.reports },
    ],
  },
  {
    match: /consent score|consent decrease|consent drop|section 6|withdrawal/i,
    content:
      "### Consent Framework under Section 6 (DPDP Act 2023)\n\n" +
      "Consent must be free, specific, informed, unconditional, and unambiguous with clear affirmative action.\n\n" +
      "Key Statutory Rules:\n" +
      "1. **Clear Affirmative Action:** Pre-checked boxes and implied consent are unlawful.\n" +
      "2. **Ease of Withdrawal:** Withdrawing consent must be as simple as giving it (comparable technical effort).\n" +
      "3. **Unbundled Choice:** Basic service access cannot be conditioned on consenting to extraneous marketing.",
    citations: [
      { label: "Consent Intelligence", href: routes.consent },
      { label: "Audit Reports", href: routes.reports },
    ],
  },
  {
    match: /high[- ]risk|critical|severe|finding|top finding/i,
    content:
      "### Key Compliance Findings from Active Assessment\n\n" +
      "1. **Pre-Consent Script Execution (Critical):** Non-essential analytics and advertising scripts initialize on first paint before user interaction with the consent banner.\n" +
      "2. **Session Cookie Security (High):** Session authentication cookies lack the `Secure` and `SameSite` flags on secondary subdomains.\n" +
      "3. **Choice Architecture (Medium):** Consent interface displays asymmetric visual contrast between Accept and Reject controls.",
    citations: [
      { label: "All Findings", href: routes.findings },
      { label: "Evidence Vault", href: routes.evidence },
    ],
  },
  {
    match: /extension|chrome|edge|install/i,
    content:
      "### DPDP Nexus Browser Extension (Chrome & Edge MV3)\n\n" +
      "To install the browser extension without running manual scripts:\n\n" +
      "1. **Download:** Click Download Extension (.ZIP) on the Extension Page.\n" +
      "2. **Extract:** Extract the ZIP archive into a local folder.\n" +
      "3. **Open Extensions:** Go to `chrome://extensions` or `edge://extensions`.\n" +
      "4. **Developer Mode:** Enable the Developer Mode toggle in the top-right.\n" +
      "5. **Load Unpacked:** Click 'Load unpacked' and choose the extracted folder.\n" +
      "6. **Ready:** The extension links automatically to your local backend engine at `http://localhost:8000`.",
    citations: [
      { label: "Extension Guide", href: routes.extension },
      { label: "Download Page", href: "/download" },
    ],
  },
  {
    match: /encrypt|tls|ssl|aes|rsa/i,
    content:
      "### Encryption & Data Safeguards\n\n" +
      "- **Encryption in Transit:** Enforce TLS 1.3 across all endpoints to prevent eavesdropping and MitM attacks.\n" +
      "- **Encryption at Rest:** Use AES-256 for persistent database storage and backups.\n" +
      "- **Section 8(5) Requirement:** Maintaining robust cryptographic safeguards is mandatory to protect against personal data breaches.",
    citations: [
      { label: "Security Safeguards", href: routes.rules },
      { label: "Evidence Vault", href: routes.evidence },
    ],
  },
  {
    match: /draft|remediation|fix/i,
    content:
      "### Actionable Remediation Plan\n\n" +
      "1. **Gated Tag Execution:** Move advertising, session replay, and analytics tags into a consent-gated container. Block execution until affirmative opt-in is recorded.\n" +
      "2. **Choice Symmetry:** Render Accept All and Reject All with equal button dimensions, visual hierarchy, and contrast tier.\n" +
      "3. **Cookie Hardening:** Set `Secure; HttpOnly; SameSite=Lax` on all session identifiers.\n" +
      "4. **Privacy Notice Update:** Include the explicit identity and contact details of the resident Data Protection Officer.",
    citations: [{ label: "All Findings", href: routes.findings }, { label: "Audit Reports", href: routes.reports }],
  },
];

const FALLBACK_RESPONSE =
  "### DPDP Nexus Compliance & Technology Specialist\n\n" +
  "I analyze digital compliance against the statutory requirements of India's Digital Personal Data Protection Act, 2023.\n\n" +
  "You can ask me about:\n" +
  "- **DPDP Act Sections:** Section 5 (Notice), Section 6 (Consent), Section 9 (Children), Section 10 (SDF/DPO), and Section 33 (Penalties up to ₹250 Cr).\n" +
  "- **Technical Concepts:** Encryption (AES/RSA), TLS 1.3, hashing (SHA-256), Zero Trust, API security, and privacy-preserving AI.\n" +
  "- **Assessment Results:** Interpreting compliance scores, active findings, evidence verification, and browser extension setup.";

/** Dispatches question and conversation history to backend AI agent */
export async function ask(
  question: string,
  history: AssistantMessage[] = [],
): Promise<AssistantMessage> {
  try {
    const payload = {
      question,
      history: history.map((m) => ({ role: m.role, content: m.content })),
    };
    const res = await apiPost<AssistantMessage>(endpoints.assistant.ask, payload, false);
    if (res && res.content) {
      return {
        id: res.id || `msg_${Date.now()}`,
        role: "assistant",
        content: res.content,
        citations: res.citations || [{ label: "Compliance Dashboard", href: routes.commandCentre }],
        at: res.at || new Date().toISOString(),
      };
    }
  } catch (err) {
    // Backend offline / connection error -> local intelligent fallback
  }

  const hit = RESPONSES.find((entry) => entry.match.test(question));
  return {
    id: `msg_${Date.now()}`,
    role: "assistant",
    content: hit?.content ?? FALLBACK_RESPONSE,
    citations: hit?.citations || [{ label: "Compliance Dashboard", href: routes.commandCentre }],
    at: new Date().toISOString(),
  };
}
