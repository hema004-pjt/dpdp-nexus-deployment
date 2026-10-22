import type { ReactNode } from "react";
import Link from "next/link";
import type { LucideIcon } from "lucide-react";
import { ArrowRight } from "lucide-react";
import { Reveal } from "@/components/common/Reveal";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/cn";

export function MarketingHero({
  eyebrow,
  title,
  body,
  primary,
  secondary,
  aside,
}: {
  eyebrow: string;
  title: string;
  body: string;
  primary?: { label: string; href: string };
  secondary?: { label: string; href: string };
  aside?: ReactNode;
}) {
  return (
    <section className="relative overflow-hidden border-b border-line">
      <div
        aria-hidden
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            "radial-gradient(900px 400px at 82% -10%, rgb(var(--accent-saffron) / 0.12), transparent 62%)",
        }}
      />
      <div className="relative mx-auto grid max-w-content gap-12 px-5 py-20 sm:px-7 lg:grid-cols-[1.1fr_1fr] lg:px-10 lg:py-28">
        <div>
          <Reveal>
            <p className="text-eyebrow">{eyebrow}</p>
            <h1 className="mt-3 font-display text-4xl font-semibold leading-[1.04] tracking-tight text-ink sm:text-5xl">
              {title}
            </h1>
            <p className="mt-5 max-w-xl text-lg leading-relaxed text-ink-secondary">{body}</p>
            {primary || secondary ? (
              <div className="mt-8 flex flex-wrap gap-3">
                {primary ? (
                  <Link href={primary.href}>
                    <Button size="lg" iconRight={<ArrowRight className="h-4 w-4" />}>
                      {primary.label}
                    </Button>
                  </Link>
                ) : null}
                {secondary ? (
                  <Link href={secondary.href}>
                    <Button size="lg" variant="outline">
                      {secondary.label}
                    </Button>
                  </Link>
                ) : null}
              </div>
            ) : null}
          </Reveal>
        </div>
        {aside ? <Reveal delay={0.08}>{aside}</Reveal> : null}
      </div>
    </section>
  );
}

export function FeatureGrid({
  eyebrow,
  title,
  items,
  columns = 3,
  className,
}: {
  eyebrow?: string;
  title?: string;
  items: { icon?: LucideIcon; title: string; body: string; href?: string }[];
  columns?: 2 | 3;
  className?: string;
}) {
  return (
    <section className={cn("mx-auto max-w-content px-5 py-20 sm:px-7 lg:px-10", className)}>
      {eyebrow || title ? (
        <Reveal>
          {eyebrow ? <p className="text-eyebrow">{eyebrow}</p> : null}
          {title ? (
            <h2 className="mt-3 max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight text-ink sm:text-4xl">
              {title}
            </h2>
          ) : null}
        </Reveal>
      ) : null}

      <div
        className={cn(
          "mt-10 grid gap-4",
          columns === 2 ? "sm:grid-cols-2" : "sm:grid-cols-2 lg:grid-cols-3",
        )}
      >
        {items.map((item, index) => {
          const content = (
            <>
              {item.icon ? <item.icon className="h-5 w-5 text-burnt" aria-hidden /> : null}
              <h3 className="mt-4 text-base font-semibold tracking-tight text-ink">{item.title}</h3>
              <p className="mt-2 flex-1 text-sm leading-relaxed text-ink-secondary">{item.body}</p>
              {item.href ? (
                <span className="mt-4 inline-flex items-center gap-1.5 text-xs font-medium text-burnt">
                  Open
                  <ArrowRight className="h-3.5 w-3.5" aria-hidden />
                </span>
              ) : null}
            </>
          );
          return (
            <Reveal key={item.title} delay={index * 0.04}>
              {item.href ? (
                <Link
                  href={item.href}
                  className="flex h-full flex-col rounded-lg border border-line bg-surface p-6 transition-all duration-base hover:-translate-y-0.5 hover:border-line-strong hover:shadow-md"
                >
                  {content}
                </Link>
              ) : (
                <div className="flex h-full flex-col rounded-lg border border-line bg-surface p-6">
                  {content}
                </div>
              )}
            </Reveal>
          );
        })}
      </div>
    </section>
  );
}

export function SplitFeature({
  eyebrow,
  title,
  body,
  points,
  visual,
  reverse,
}: {
  eyebrow: string;
  title: string;
  body: string;
  points: string[];
  visual: ReactNode;
  reverse?: boolean;
}) {
  return (
    <section className="border-t border-line bg-subtle">
      <div className="mx-auto grid max-w-content items-center gap-12 px-5 py-20 sm:px-7 lg:grid-cols-2 lg:px-10">
        <Reveal className={cn(reverse && "lg:order-2")}>
          <p className="text-eyebrow">{eyebrow}</p>
          <h2 className="mt-3 font-display text-3xl font-semibold leading-tight tracking-tight text-ink">
            {title}
          </h2>
          <p className="mt-4 text-base leading-relaxed text-ink-secondary">{body}</p>
          <ul className="mt-6 space-y-2.5">
            {points.map((point) => (
              <li key={point} className="flex gap-3 text-sm leading-relaxed text-ink-secondary">
                <span aria-hidden className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-burnt" />
                {point}
              </li>
            ))}
          </ul>
        </Reveal>
        <Reveal delay={0.06} className={cn(reverse && "lg:order-1")}>
          {visual}
        </Reveal>
      </div>
    </section>
  );
}

export function CtaBand({
  title,
  body,
  primary,
  secondary,
}: {
  title: string;
  body: string;
  primary: { label: string; href: string };
  secondary?: { label: string; href: string };
}) {
  return (
    <section className="border-t border-line bg-surface-inverse text-ink-inverse">
      <div className="relative mx-auto max-w-content overflow-hidden px-5 py-20 text-center sm:px-7 lg:px-10">
        <div className="grain absolute inset-0" aria-hidden />
        <Reveal>
          <h2 className="mx-auto max-w-2xl font-display text-3xl font-semibold leading-tight tracking-tight sm:text-4xl">
            {title}
          </h2>
          <p className="mx-auto mt-4 max-w-xl text-sm leading-relaxed opacity-70">{body}</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link href={primary.href}>
              <Button size="lg" variant="accent" iconRight={<ArrowRight className="h-4 w-4" />}>
                {primary.label}
              </Button>
            </Link>
            {secondary ? (
              <Link href={secondary.href}>
                <Button
                  size="lg"
                  variant="outline"
                  className="border-white/25 text-ink-inverse hover:bg-white/10"
                >
                  {secondary.label}
                </Button>
              </Link>
            ) : null}
          </div>
        </Reveal>
      </div>
    </section>
  );
}
