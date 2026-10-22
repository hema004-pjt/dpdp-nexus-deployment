import { endpoints } from "@/config/api";
import { route } from "@/services/mode";
import { apiGet, apiPatch } from "@/services/http";
import { demoFindings } from "@/data/findings";
import { demoResolve } from "@/lib/async";
import type { Finding, FindingStatus } from "@/types";

/** STAGE 2 → GET endpoints.finding.list */
export async function listFindings(): Promise<Finding[]> {
  return route(
    () => demoResolve(demoFindings, 220),
    () => apiGet<Finding[]>(endpoints.finding.list),
    true,
  );
}

/** STAGE 2 → GET endpoints.finding.detail(id) */
export async function getFinding(id: string): Promise<Finding | undefined> {
  return route(
    () => demoResolve(demoFindings.find((f) => f.id === id), 160),
    () => apiGet<Finding>(endpoints.finding.detail(id)),
    true,
  );
}

/** STAGE 2 → PATCH endpoints.finding.status(id) */
export async function updateFindingStatus(id: string, status: FindingStatus): Promise<Finding> {
  return route(
    () => {
      const found = demoFindings.find((f) => f.id === id);
      if (!found) throw new Error(`Unknown finding ${id}`);
      return demoResolve({ ...found, status }, 260);
    },
    () => apiPatch<Finding>(endpoints.finding.status(id), { status }),
    true,
  );
}

export interface SuggestedFix {
  kind: "notice_wording" | "consent_ux" | "purpose_clarification" | "retention" | "rights_guidance" | "developer_note";
  title: string;
  body: string;
}

/**
 * STAGE 2 → POST endpoints.finding.suggestFix(id) against the model service.
 * Stage 1 returns a deterministic, clearly labelled demonstration suggestion.
 */
export async function generateSuggestedFix(finding: Finding): Promise<SuggestedFix[]> {
  const base: SuggestedFix[] = [
    {
      kind: "developer_note",
      title: "Developer note",
      body: `${finding.suggestedRemediation} Re-run the ${finding.category} rule set after the change and confirm the evidence items ${finding.evidenceIds.join(", ") || "linked to this finding"} no longer reproduce.`,
    },
  ];

  if (finding.category === "consent" || finding.category === "interface_fairness") {
    base.unshift({
      kind: "consent_ux",
      title: "Consent interface recommendation",
      body: "Present accept and decline as the same component at the same hierarchy level: identical height, identical contrast tier, identical position in the reading order. Record each purpose decision separately with a timestamp and the interface version.",
    });
  }
  if (finding.category === "transparency") {
    base.unshift({
      kind: "notice_wording",
      title: "Suggested notice wording",
      body: "\"We ask for your mobile number so our delivery partner can contact you about your order. We do not use it for marketing unless you choose that separately.\" Place this next to the field, not only in the notice.",
    });
    base.push({
      kind: "purpose_clarification",
      title: "Purpose clarification",
      body: "State one purpose per data category in the notice, in the same words used on the form. Where a category has no purpose you can write plainly, that is a signal the field should be removed.",
    });
  }
  if (finding.category === "retention") {
    base.unshift({
      kind: "retention",
      title: "Retention recommendation",
      body: "Set the storage lifetime to the shortest period that still serves the stated purpose, publish that period, and implement a scheduled deletion job with an audit trail so the claim is evidenced rather than asserted.",
    });
  }
  if (finding.category === "rights" || finding.category === "grievance") {
    base.unshift({
      kind: "rights_guidance",
      title: "Rights mechanism guidance",
      body: "Expose the request path from both the account area and the privacy notice. Acknowledge on submission, state the response window, and keep an internal record linking the request to the systems searched.",
    });
  }
  return demoResolve(base, 700);
}
