import { endpoints } from "@/config/api";
import {
  demoConsentPosture,
  demoFairnessPatterns,
  demoNoticeVersions,
  demoSimulatedRequests,
} from "@/data/consent";
import { demoResolve } from "@/lib/async";
import type {
  ConsentMode,
  ConsentNoticeDraft,
  ConsentPosture,
  ConsentStudioInput,
  FairnessPattern,
  NoticeVersion,
  SimulatedRequest,
} from "@/types";

/** STAGE 2 → GET endpoints.consent.posture */
export async function getConsentPosture(): Promise<ConsentPosture> {
  void endpoints.consent.posture;
  return demoResolve(demoConsentPosture, 200);
}

/** STAGE 2 → POST endpoints.consent.simulate */
export async function simulateConsent(mode: ConsentMode): Promise<SimulatedRequest[]> {
  return demoResolve(
    demoSimulatedRequests.filter((request) => request.firedIn.includes(mode)),
    180,
  );
}

export function allSimulatedRequests(): SimulatedRequest[] {
  return demoSimulatedRequests;
}

/** STAGE 2 → GET endpoints.consent.fairness */
export async function getFairnessPatterns(): Promise<FairnessPattern[]> {
  return demoResolve(demoFairnessPatterns, 200);
}

/** STAGE 2 → GET endpoints.consent.drafts */
export async function listNoticeVersions(): Promise<NoticeVersion[]> {
  return demoResolve(demoNoticeVersions, 180);
}

/**
 * STAGE 2 → POST endpoints.consent.generate against the model service.
 * Stage 1 composes the draft deterministically from the form input so
 * the interaction is real without claiming a model produced it.
 */
export async function generateNotice(input: ConsentStudioInput): Promise<ConsentNoticeDraft> {
  const data = input.dataCollected.trim() || "the personal data you provide";
  const purpose = input.purpose.trim() || "the specific purpose stated on this page";
  const context = input.processingContext.trim() || "our digital service";
  const who = input.userCategory.trim() || "users of this service";
  const retention = input.retention.trim() || "only for as long as necessary to fulfil this purpose or comply with applicable law";
  const withdrawal = input.withdrawal.trim() || "Privacy Preferences in the footer";
  const contact = input.contact.trim() || "privacy@example.in";

  return demoResolve(
    {
      plainLanguage: [
        `When you use ${context}, we collect ${data} solely to ${purpose}.`,
        `We retain this information ${retention}, after which it is securely erased or anonymised.`,
        `Your consent is voluntary and may be withdrawn at any time — with the same ease as giving it — via ${withdrawal}.`,
        `To access, correct, or erase your data, or to submit a grievance, contact our privacy team at ${contact}.`,
      ].join(" "),
      shortNotice: `Data: ${data}. Purpose: to ${purpose}. Retention: ${retention}. Withdraw anytime via ${withdrawal} or contact ${contact}.`,
      detailedNotice: [
        `PRIVACY & CONSENT NOTICE (Draft aligned with the DPDP Act, 2023 — Sections 5 & 6)`,
        `1. Scope & Data Principals\nThis notice applies to ${who} interacting with ${context}.`,
        `2. Personal Data Collected\nWe collect and process: ${data}.`,
        `3. Specific Purpose of Processing\nYour personal data is processed strictly to ${purpose}. We will request fresh consent before using it for any unrelated purpose.`,
        `4. Retention & Erasure\nWe retain your data ${retention}. Once the stated purpose is served and no statutory retention obligation applies, the data will be deleted or irreversibly anonymised.`,
        `5. Your Consent & Ease of Withdrawal (Section 6(4))\nProviding consent is optional and unconditional. You may withdraw your consent at any time via ${withdrawal} without undue friction. Withdrawal does not affect lawful processing carried out before withdrawal.`,
        `6. Your Statutory Rights (Sections 11–13)\nYou have the right to request a summary of your personal data, seek correction or completion of inaccurate records, request erasure where applicable, and nominate an individual to exercise these rights on your behalf.`,
        `7. Grievance Redressal & Contact\nFor questions, rights requests, or complaints, contact: ${contact}. If your grievance remains unresolved, you may escalate to the Data Protection Board of India.`,
        `Note: This is an automated draft intended as a starting point and requires legal review prior to publication.`,
      ].join("\n\n"),
      mobileNotice: [
        `We collect ${data} to ${purpose}.`,
        `Kept ${retention}.`,
        `Withdraw anytime at ${withdrawal} · Rights/help: ${contact}.`,
      ].join(" "),
      bannerCopy: `We process ${data} to ${purpose} on ${context}. You can grant or decline optional purposes separately and change your choice anytime under ${withdrawal}.`,
    },
    650,
  );
}

/** Synchronous accessor for saved notice drafts. */
export function getNoticeVersionsSync(): NoticeVersion[] {
  return demoNoticeVersions;
}
