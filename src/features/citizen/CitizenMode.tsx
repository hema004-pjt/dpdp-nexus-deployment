"use client";

import { useState } from "react";
import Link from "next/link";
import { motion } from "framer-motion";
import {
  ArrowRight,
  Cookie,
  Eye,
  HeartHandshake,
  Mail,
  MapPin,
  Phone,
  ShieldAlert,
  Smartphone,
  User,
} from "lucide-react";
import type { LucideIcon } from "lucide-react";
import { NexusLogo } from "@/components/brand/NexusLogo";
import { DemoBadge } from "@/components/common/DemoBadge";
import { ThemeToggle } from "@/components/common/ThemeToggle";
import { Button } from "@/components/ui/Button";
import { Notice } from "@/components/ui/Feedback";
import { routes } from "@/config/routes";
import { useReducedMotionSafe } from "@/hooks/useReducedMotionSafe";
import { cn } from "@/lib/cn";

const COLLECTED: { icon: LucideIcon; label: string; why: string; concern?: string }[] = [
  { icon: User, label: "Your name", why: "To put your name on the order and your account." },
  { icon: Mail, label: "Your email address", why: "To send order updates, and marketing if you agreed to it.", concern: "A scrambled version of your email is also sent to an advertising company along with what is in your basket." },
  { icon: Phone, label: "Your phone number", why: "It is asked for, but the website never says why.", concern: "It is passed to the delivery company, and that is not mentioned in the privacy notice." },
  { icon: MapPin, label: "Where you are", why: "The store finder asks for your location the moment the page opens, before you ask it to.", concern: "No reason for this is given anywhere." },
  { icon: Smartphone, label: "Your device and browser", why: "To make the site work and to measure how it is used." },
  { icon: Cookie, label: "Cookies on your device", why: "Some keep the site working. Others follow what you look at.", concern: "One of them stays on your device for two years, although the website says six months." },
];

const RECEIVERS = [
  { name: "An analytics company", what: "How you move around the site, your device and your IP address.", before: true },
  { name: "An advertising company", what: "A scrambled version of your email and what is in your basket.", before: true },
  { name: "A session-recording company", what: "What you type into the checkout form.", before: true },
  { name: "A payment company", what: "The amount and a reference for your order.", before: false },
  { name: "A delivery company", what: "Your address and phone number.", before: false },
];

const RIGHTS = [
  { title: "Ask what they hold about you", detail: "You can ask for a summary of the personal data being processed about you and who it has been shared with." },
  { title: "Ask them to correct it", detail: "If something is wrong or out of date you can ask for it to be corrected or completed." },
  { title: "Ask them to delete it", detail: "You can ask for data to be erased where it is no longer needed for the purpose it was given for." },
  { title: "Raise a complaint", detail: "There is a grievance email address published. It does not say how long they will take to reply." },
  { title: "Name someone to act for you", detail: "You can nominate another person to exercise your rights in certain circumstances." },
];

export function CitizenMode() {
  const reduced = useReducedMotionSafe();
  const [expanded, setExpanded] = useState<string | null>(null);

  return (
    <div className="min-h-dvh bg-canvas">
      <header className="border-b border-line">
        <div className="mx-auto flex h-16 max-w-content items-center gap-4 px-5 sm:px-7 lg:px-10">
          <NexusLogo />
          <div className="ml-auto flex items-center gap-2">
            <ThemeToggle />
            <Link href={routes.commandCentre}>
              <Button size="sm" variant="ghost">
                Professional view
              </Button>
            </Link>
          </div>
        </div>
      </header>

      <main id="main" className="mx-auto max-w-content px-5 py-12 sm:px-7 lg:px-10 lg:py-16">
        <div className="max-w-2xl">
          <DemoBadge label="Example website" />
          <h1 className="mt-4 font-display text-4xl font-semibold leading-[1.05] tracking-tight text-ink sm:text-5xl">
            What this website appears to do with your information
          </h1>
          <p className="mt-4 text-lg leading-relaxed text-ink-secondary">
            This is a plain-language summary of an automated check of an online shop. It describes
            what the website seems to collect and share. It is not a judgement about whether the
            company has broken any rules.
          </p>
        </div>

        {/* what is collected */}
        <section aria-labelledby="collected" className="mt-14">
          <h2 id="collected" className="font-display text-2xl font-semibold tracking-tight text-ink">
            What it seems to collect
          </h2>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {COLLECTED.map((item, index) => (
              <motion.li
                key={item.label}
                initial={reduced ? false : { opacity: 0, y: 10 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, margin: "-40px" }}
                transition={{ duration: 0.35, delay: index * 0.04 }}
              >
                <button
                  type="button"
                  onClick={() => setExpanded(expanded === item.label ? null : item.label)}
                  aria-expanded={expanded === item.label}
                  className={cn(
                    "w-full rounded-lg border bg-surface p-5 text-left transition-all duration-base hover:border-line-strong",
                    item.concern ? "border-risk-medium/40" : "border-line",
                  )}
                >
                  <div className="flex items-start gap-3">
                    <item.icon
                      className={cn("mt-0.5 h-5 w-5 shrink-0", item.concern ? "text-risk-high" : "text-emerald")}
                      aria-hidden
                    />
                    <div className="min-w-0">
                      <p className="text-base font-medium text-ink">{item.label}</p>
                      <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{item.why}</p>
                      {item.concern ? (
                        <p
                          className={cn(
                            "mt-2 text-sm leading-relaxed text-risk-high",
                            expanded === item.label ? "" : "line-clamp-2",
                          )}
                        >
                          {item.concern}
                        </p>
                      ) : null}
                    </div>
                  </div>
                </button>
              </motion.li>
            ))}
          </ul>
        </section>

        {/* who receives it */}
        <section aria-labelledby="receivers" className="mt-14">
          <h2 id="receivers" className="font-display text-2xl font-semibold tracking-tight text-ink">
            Who else appears to receive it
          </h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-ink-secondary">
            These are outside companies the website contacted while the check was running. Three of
            them were contacted before any cookie choice was made.
          </p>
          <ul className="mt-6 space-y-2">
            {RECEIVERS.map((receiver) => (
              <li
                key={receiver.name}
                className="flex flex-wrap items-start justify-between gap-3 rounded-lg border border-line bg-surface p-4"
              >
                <div className="min-w-0">
                  <p className="text-base font-medium text-ink">{receiver.name}</p>
                  <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{receiver.what}</p>
                </div>
                {receiver.before ? (
                  <span className="shrink-0 rounded-full border border-risk-high/30 bg-risk-high/10 px-3 py-1 text-xs font-medium text-risk-high">
                    Contacted before you chose
                  </span>
                ) : (
                  <span className="shrink-0 rounded-full border border-line bg-subtle px-3 py-1 text-xs text-ink-tertiary">
                    Needed for your order
                  </span>
                )}
              </li>
            ))}
          </ul>
        </section>

        {/* consent controls */}
        <section aria-labelledby="controls" className="mt-14">
          <h2 id="controls" className="font-display text-2xl font-semibold tracking-tight text-ink">
            The choices you are given
          </h2>
          <div className="mt-6 grid gap-4 md:grid-cols-2">
            <div className="rounded-lg border border-line bg-surface p-5">
              <Eye className="h-5 w-5 text-burnt" aria-hidden />
              <p className="mt-3 text-base font-medium text-ink">Accepting is easy</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                &ldquo;Accept All&rdquo; is a large button. Saying no is a small grey link that opens
                another screen first.
              </p>
            </div>
            <div className="rounded-lg border border-line bg-surface p-5">
              <ShieldAlert className="h-5 w-5 text-risk-high" aria-hidden />
              <p className="mt-3 text-base font-medium text-ink">Changing your mind is harder</p>
              <p className="mt-1.5 text-sm leading-relaxed text-ink-secondary">
                There is no button on the site to withdraw permission. The privacy notice asks you to
                send an email instead.
              </p>
            </div>
          </div>
        </section>

        {/* rights */}
        <section aria-labelledby="rights" className="mt-14">
          <h2 id="rights" className="font-display text-2xl font-semibold tracking-tight text-ink">
            What you can ask for
          </h2>
          <ul className="mt-6 space-y-2">
            {RIGHTS.map((right) => (
              <li key={right.title} className="rounded-lg border border-line bg-surface p-5">
                <div className="flex items-start gap-3">
                  <HeartHandshake className="mt-0.5 h-5 w-5 shrink-0 text-emerald" aria-hidden />
                  <div>
                    <p className="text-base font-medium text-ink">{right.title}</p>
                    <p className="mt-1 text-sm leading-relaxed text-ink-secondary">{right.detail}</p>
                  </div>
                </div>
              </li>
            ))}
          </ul>
          <div className="mt-5 rounded-lg border border-line bg-subtle p-5">
            <p className="text-sm font-medium text-ink">Where to write</p>
            <p className="mt-1 text-sm text-ink-secondary">
              Privacy contact: privacy@anvayaretail.in · Grievances: grievance@anvayaretail.in
            </p>
            <p className="mt-2 text-xs text-ink-tertiary">
              These are example addresses for a fictional company used in this demonstration.
            </p>
          </div>
        </section>

        <Notice tone="warning" className="mt-12">
          This summary describes what an automated check observed on an example website. It is not
          legal advice, and it does not say whether any company has followed or broken the law. If
          something here worries you, the privacy and grievance contacts above are the place to
          start.
        </Notice>

        <div className="mt-10 flex flex-wrap gap-3">
          <Link href={routes.publicExplorer}>
            <Button iconRight={<ArrowRight className="h-4 w-4" />}>
              Learn what these words mean
            </Button>
          </Link>
          <Link href={routes.home}>
            <Button variant="outline">Back to the main site</Button>
          </Link>
        </div>
      </main>
    </div>
  );
}
