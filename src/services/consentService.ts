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
  const data = input.dataCollected.trim() || "the information you provide";
  const purpose = input.purpose.trim() || "the purpose described on this page";
  const context = input.processingContext.trim() || "our service";
  const who = input.userCategory.trim() || "customers";
  const retention = input.retention.trim() || "only as long as it is needed for this purpose";
  const withdrawal = input.withdrawal.trim() || "Privacy Preferences in the footer";
  const contact = input.contact.trim() || "privacy@example.in";

  return demoResolve(
    {
      plainLanguage: `We collect ${data} so that we can ${purpose}. This happens when you use ${context}. We keep it ${retention}. If you change your mind, you can withdraw at ${withdrawal}, or write to ${contact}.`,
      shortNotice: `${data} — used to ${purpose}. Kept ${retention}. Withdraw anytime at ${withdrawal}.`,
      detailedNotice: [
        `Who this applies to: ${who}.`,
        `What we collect: ${data}.`,
        `Why we collect it: ${purpose}.`,
        `Where it is processed: ${context}.`,
        `How long we keep it: ${retention}.`,
        `How to withdraw: ${withdrawal}.`,
        `How to contact us or raise a grievance: ${contact}.`,
      ].join("\n\n"),
      mobileNotice: `${data} → ${purpose}. Kept ${retention}. Change your choice anytime at ${withdrawal}.`,
      bannerCopy: `We use ${data} to ${purpose}. Choose each purpose separately — you can change this later at ${withdrawal}.`,
    },
    900,
  );
}

/** Synchronous accessor for saved notice drafts. */
export function getNoticeVersionsSync(): NoticeVersion[] {
  return demoNoticeVersions;
}
