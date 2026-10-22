"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check } from "lucide-react";
import { NexusLogo } from "@/components/brand/NexusLogo";
import { Button } from "@/components/ui/Button";
import { Input, Select } from "@/components/ui/Field";
import { Notice } from "@/components/ui/Feedback";
import { routes } from "@/config/routes";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { completeOnboarding } from "@/services/authService";
import type { OnboardingProfile, OrganisationSize, PrimaryObjective, UserRole } from "@/types";
import { cn } from "@/lib/cn";

const ROLES: { value: UserRole; label: string; detail: string }[] = [
  { value: "privacy_professional", label: "Privacy Professional", detail: "Run assessments and own posture" },
  { value: "compliance_officer", label: "Compliance Officer", detail: "Track gaps and evidence" },
  { value: "developer", label: "Developer", detail: "Fix issues in the product" },
  { value: "legal_professional", label: "Legal Professional", detail: "Review judgement calls" },
  { value: "security_professional", label: "Security Professional", detail: "Safeguards and incidents" },
  { value: "auditor", label: "Auditor", detail: "Trace findings to evidence" },
  { value: "researcher", label: "Researcher", detail: "Study aggregate patterns" },
  { value: "citizen", label: "Citizen", detail: "Understand my own data" },
  { value: "regulatory_demo", label: "Government / Regulatory Demo", detail: "Prototype research view" },
];

const OBJECTIVES: { value: PrimaryObjective; label: string; detail: string }[] = [
  { value: "audit_organisation", label: "Audit my organisation", detail: "Whole-estate posture and remediation" },
  { value: "analyse_website", label: "Analyse a website", detail: "One site, end to end" },
  { value: "manage_consent", label: "Manage consent", detail: "Posture, fairness and notice drafting" },
  { value: "understand_dpdp", label: "Understand DPDP", detail: "Concepts, rights and obligations" },
  { value: "developer_testing", label: "Developer privacy testing", detail: "DOM scan and CI-oriented checks" },
  { value: "citizen_understanding", label: "Understand my own privacy", detail: "Plain-language citizen view" },
];

const SIZES: { value: OrganisationSize; label: string }[] = [
  { value: "1-20", label: "1–20 people" },
  { value: "21-100", label: "21–100 people" },
  { value: "101-500", label: "101–500 people" },
  { value: "501-2000", label: "501–2,000 people" },
  { value: "2000+", label: "More than 2,000 people" },
];

const STEPS = ["About you", "Your role", "What you need"] as const;

export function OnboardingWizard() {
  const router = useRouter();
  const reduced = useReducedMotionSafe();
  const [step, setStep] = useState(0);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [profile, setProfile] = useState<OnboardingProfile>({
    name: "",
    organisation: "",
    role: "privacy_professional",
    size: "101-500",
    objective: "audit_organisation",
  });

  const update = <K extends keyof OnboardingProfile>(key: K, value: OnboardingProfile[K]) =>
    setProfile((current) => ({ ...current, [key]: value }));

  const next = async () => {
    if (step === 0) {
      if (!profile.name.trim()) return setError("Please tell us your name.");
      if (!profile.organisation.trim()) return setError("Please enter an organisation name.");
    }
    setError(null);
    if (step < STEPS.length - 1) {
      setStep((value) => value + 1);
      return;
    }
    setBusy(true);
    await completeOnboarding(profile);
    setBusy(false);
    router.push(profile.role === "citizen" ? routes.citizen : routes.commandCentre);
  };

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-content items-center px-5 sm:px-7 lg:px-10">
          <NexusLogo />
        </div>
      </header>

      <main id="main" className="mx-auto max-w-2xl px-5 py-12 sm:px-7 lg:py-20">
        <nav aria-label="Progress" className="mb-10">
          <ol className="flex items-center gap-2">
            {STEPS.map((label, index) => (
              <li key={label} className="flex flex-1 items-center gap-2">
                <span
                  className={cn(
                    "grid h-7 w-7 shrink-0 place-items-center rounded-full text-xs font-semibold transition-colors",
                    index < step
                      ? "bg-risk-resolved text-white"
                      : index === step
                        ? "bg-surface-inverse text-ink-inverse"
                        : "bg-sunken text-ink-tertiary",
                  )}
                  aria-current={index === step ? "step" : undefined}
                >
                  {index < step ? <Check className="h-3.5 w-3.5" aria-hidden /> : index + 1}
                </span>
                <span
                  className={cn(
                    "hidden text-xs font-medium sm:block",
                    index === step ? "text-ink" : "text-ink-tertiary",
                  )}
                >
                  {label}
                </span>
                {index < STEPS.length - 1 ? (
                  <span aria-hidden className="h-px flex-1 bg-line" />
                ) : null}
              </li>
            ))}
          </ol>
        </nav>

        <AnimatePresence mode="wait">
          <motion.div
            key={step}
            initial={reduced ? false : { opacity: 0, x: 16 }}
            animate={{ opacity: 1, x: 0 }}
            exit={reduced ? undefined : { opacity: 0, x: -16 }}
            transition={{ duration: 0.28, ease: [0.16, 1, 0.3, 1] }}
          >
            {step === 0 ? (
              <section aria-labelledby="step-0">
                <h1 id="step-0" className="font-display text-3xl font-semibold tracking-tight text-ink">
                  Let&apos;s set up your workspace
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Nothing here is stored. It shapes which screens Nexus opens first.
                </p>
                <div className="mt-8 space-y-4">
                  <Input
                    label="Your name"
                    required
                    value={profile.name}
                    onChange={(event) => update("name", event.target.value)}
                    autoComplete="name"
                  />
                  <Input
                    label="Organisation"
                    required
                    value={profile.organisation}
                    onChange={(event) => update("organisation", event.target.value)}
                    autoComplete="organization"
                  />
                  <Select
                    label="Organisation size"
                    options={SIZES}
                    value={profile.size}
                    onChange={(event) => update("size", event.target.value as OrganisationSize)}
                  />
                </div>
              </section>
            ) : null}

            {step === 1 ? (
              <section aria-labelledby="step-1">
                <h1 id="step-1" className="font-display text-3xl font-semibold tracking-tight text-ink">
                  What is your role?
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Different roles need different things from the same assessment.
                </p>
                <div className="mt-8 grid gap-2 sm:grid-cols-2">
                  {ROLES.map((role) => (
                    <button
                      key={role.value}
                      type="button"
                      onClick={() => update("role", role.value)}
                      aria-pressed={profile.role === role.value}
                      className={cn(
                        "rounded-lg border p-4 text-left transition-all duration-base",
                        profile.role === role.value
                          ? "border-burnt bg-burnt/6 shadow-sm"
                          : "border-line bg-surface hover:border-line-strong",
                      )}
                    >
                      <span className="block text-sm font-medium text-ink">{role.label}</span>
                      <span className="mt-0.5 block text-xs text-ink-tertiary">{role.detail}</span>
                    </button>
                  ))}
                </div>
              </section>
            ) : null}

            {step === 2 ? (
              <section aria-labelledby="step-2">
                <h1 id="step-2" className="font-display text-3xl font-semibold tracking-tight text-ink">
                  What do you want to do first?
                </h1>
                <p className="mt-2 text-sm leading-relaxed text-ink-secondary">
                  Nexus will open the matching workspace when you finish.
                </p>
                <div className="mt-8 space-y-2">
                  {OBJECTIVES.map((objective) => (
                    <button
                      key={objective.value}
                      type="button"
                      onClick={() => update("objective", objective.value)}
                      aria-pressed={profile.objective === objective.value}
                      className={cn(
                        "flex w-full items-center gap-4 rounded-lg border p-4 text-left transition-all duration-base",
                        profile.objective === objective.value
                          ? "border-burnt bg-burnt/6 shadow-sm"
                          : "border-line bg-surface hover:border-line-strong",
                      )}
                    >
                      <span className="min-w-0 flex-1">
                        <span className="block text-sm font-medium text-ink">{objective.label}</span>
                        <span className="mt-0.5 block text-xs text-ink-tertiary">
                          {objective.detail}
                        </span>
                      </span>
                      <span
                        aria-hidden
                        className={cn(
                          "h-4 w-4 shrink-0 rounded-full border-2",
                          profile.objective === objective.value
                            ? "border-burnt bg-burnt"
                            : "border-line-strong",
                        )}
                      />
                    </button>
                  ))}
                </div>
              </section>
            ) : null}
          </motion.div>
        </AnimatePresence>

        {error ? (
          <Notice tone="critical" className="mt-6">
            {error}
          </Notice>
        ) : null}

        <div className="mt-10 flex items-center justify-between gap-3">
          <Button
            variant="ghost"
            onClick={() => setStep((value) => Math.max(0, value - 1))}
            disabled={step === 0}
            iconLeft={<ArrowLeft className="h-4 w-4" />}
          >
            Back
          </Button>
          <Button
            size="lg"
            onClick={() => void next()}
            loading={busy}
            iconRight={<ArrowRight className="h-4 w-4" />}
          >
            {step === STEPS.length - 1 ? "Enter Nexus" : "Continue"}
          </Button>
        </div>
      </main>
    </div>
  );
}
