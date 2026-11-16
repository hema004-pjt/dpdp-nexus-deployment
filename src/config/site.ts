export const site = {
  name: "DPDP Nexus",
  tagline: "Digital Privacy Intelligence",
  description:
    "DPDP Nexus is an AI-assisted privacy intelligence and compliance assessment platform for India's Digital Personal Data Protection ecosystem. It surfaces evidence-based findings, potential compliance gaps and suggested remediation — it does not provide legal certification.",
  legalDisclaimer:
    "DPDP Nexus produces automated, evidence-based assessments. Outputs are risk indicators and potential compliance gaps that require human review. Nexus does not provide legal advice or certification.",
  demoDisclaimer:
    "Live Assessment — outputs are bounded by real-time evidence gathered during public domain scans.",
  stage: "Production — Live Privacy Intelligence Platform",
} as const;

/** Approved outward-facing vocabulary (never claim certification). */
export const vocabulary = {
  gap: "Potential Compliance Gap",
  indicator: "Risk Indicator",
  assessment: "Automated Assessment",
  review: "Requires Review",
  evidence: "Evidence-Based Finding",
  remediation: "Suggested Remediation",
} as const;
