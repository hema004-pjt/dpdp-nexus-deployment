import type { ReactNode } from "react";
import Link from "next/link";
import { NexusLogo } from "@/components/brand/NexusLogo";
import { NexusMark } from "@/components/brand/NexusMark";
import { routes } from "@/config/routes";
import { site } from "@/config/site";

export function AuthShell({
  title,
  description,
  children,
  footer,
}: {
  title: string;
  description: string;
  children: ReactNode;
  footer?: ReactNode;
}) {
  return (
    <div className="grid min-h-dvh lg:grid-cols-[1fr_minmax(0,520px)]">
      {/* narrative panel */}
      <aside className="relative hidden overflow-hidden bg-surface-inverse px-12 py-14 text-ink-inverse lg:flex lg:flex-col lg:justify-between">
        <div className="grain absolute inset-0" aria-hidden />
        <div className="relative">
          <NexusLogo href={routes.home} className="[&_span]:text-ink-inverse" markSize={32} />
        </div>

        <div className="relative">
          <NexusMark size={120} animated className="mb-10 text-ink-inverse opacity-90" />
          <h2 className="max-w-md font-display text-4xl font-semibold leading-[1.1] tracking-tight">
            Evidence first. Conclusions second.
          </h2>
          <p className="mt-5 max-w-md text-sm leading-relaxed opacity-70">
            Every number in Nexus traces back to a captured artefact — a screenshot, a network
            observation, a policy excerpt. Nothing is asserted without something to point at.
          </p>
        </div>

        <p className="relative max-w-md text-xs leading-relaxed opacity-50">{site.legalDisclaimer}</p>
      </aside>

      {/* form panel */}
      <main id="main" className="flex flex-col justify-center bg-canvas px-6 py-12 sm:px-12">
        <div className="mx-auto w-full max-w-sm">
          <div className="lg:hidden">
            <NexusLogo href={routes.home} />
          </div>
          <h1 className="mt-8 font-display text-3xl font-semibold tracking-tight text-ink lg:mt-0">
            {title}
          </h1>
          <p className="mt-2 text-sm leading-relaxed text-ink-secondary">{description}</p>
          <div className="mt-8">{children}</div>
          {footer ? <div className="mt-6 text-sm text-ink-secondary">{footer}</div> : null}
          <p className="mt-10 text-xs leading-relaxed text-ink-tertiary">
            {site.stage}. Authentication is interface-only in this build — no credentials are
            transmitted or stored.{" "}
            <Link href={routes.home} className="underline underline-offset-2 hover:text-ink">
              Back to site
            </Link>
          </p>
        </div>
      </main>
    </div>
  );
}
